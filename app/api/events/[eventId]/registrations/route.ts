import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Event from "@/models/Events";
import Registration from "@/models/Registration";
import { getSessionOrganization, isEventOwner } from "@/lib/auth";

interface RouteContext {
    params: Promise<{ eventId: string }>;
}

function escapeCsvCell(value: unknown): string {
    const str =
        value === undefined || value === null
            ? ""
            : Array.isArray(value)
                ? value.join("; ")
                : String(value);
    const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest, context: RouteContext) {
    try {
        const session = await getSessionOrganization();
        if (!session) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const { eventId } = await context.params;
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return NextResponse.json({ success: false, error: "Invalid event ID" }, { status: 400 });
        }

        await connectDB();
        const event = await Event.findById(eventId).lean();
        if (!event) {
            return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
        }

        if (!isEventOwner(event.organizationId, session.organizationId)) {
            return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const search = (searchParams.get("search") || "").trim().toLowerCase();
        const categoryFilter = (searchParams.get("ticketCategory") || "").trim();
        const format = (searchParams.get("format") || "json").toLowerCase();

        const query: Record<string, unknown> = { eventId };
        if (categoryFilter && categoryFilter !== "all") {
            query.ticketCategoryName = categoryFilter;
        }

        const rawRegs = await Registration.find(query).sort({ createdAt: -1 }).lean();

        const filtered = search
            ? rawRegs.filter((r) => {
                const codeMatch = r.registrationCode.toLowerCase().includes(search);
                const nameMatch = r.participantName.toLowerCase().includes(search);
                const emailMatch = r.participantEmail.toLowerCase().includes(search);
                const phoneMatch = (r.participantPhone || "").toLowerCase().includes(search);
                return codeMatch || nameMatch || emailMatch || phoneMatch;
            })
            : rawRegs;

        if (format === "csv") {
            const customFields = event.formFields || [];
            const headers = [
                "Registration ID",
                "Participant Name",
                "Email",
                "Phone",
                "Ticket Category",
                "Status",
                "Registered At",
                ...customFields.map((f) => f.label),
            ];

            const rows = filtered.map((r) => {
                const rec = r as unknown as Record<string, unknown>;
                const respMap =
                    r.responses instanceof Map
                        ? Object.fromEntries(r.responses.entries())
                        : (r.responses as Record<string, unknown>) || {};

                return [
                    r.registrationCode,
                    r.participantName,
                    r.participantEmail,
                    r.participantPhone || "",
                    r.ticketCategoryName,
                    String(rec.status ?? "confirmed"),
                    rec.createdAt ? new Date(String(rec.createdAt)).toISOString() : "",
                    ...customFields.map((f) => respMap[f.name] ?? ""),
                ]
                    .map(escapeCsvCell)
                    .join(",");
            });

            const csvContent = [headers.map(escapeCsvCell).join(","), ...rows].join("\n");

            return new NextResponse(csvContent, {
                status: 200,
                headers: {
                    "Content-Type": "text/csv; charset=utf-8",
                    "Content-Disposition": `attachment; filename="${event.slug}-registrations.csv"`,
                },
            });
        }

        const serialized = filtered.map((r) => {
            const rec = r as unknown as Record<string, unknown>;
            return {
                _id: r._id.toString(),
                registrationCode: r.registrationCode,
                participantName: r.participantName,
                participantEmail: r.participantEmail,
                participantPhone: r.participantPhone || "",
                ticketCategoryId: r.ticketCategoryId,
                ticketCategoryName: r.ticketCategoryName,
                status: String(rec.status ?? "confirmed"),
                responses:
                    r.responses instanceof Map
                        ? Object.fromEntries(r.responses.entries())
                        : (r.responses as Record<string, unknown>) || {},
                createdAt: rec.createdAt
                    ? new Date(String(rec.createdAt)).toISOString()
                    : new Date().toISOString(),
            };
        });

        return NextResponse.json({
            success: true,
            data: {
                registrations: serialized,
                total: serialized.length,
            },
        });
    } catch (error) {
        console.error("GET /api/events/[eventId]/registrations error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to fetch registrations" },
            { status: 500 }
        );
    }
}