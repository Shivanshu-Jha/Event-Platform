import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Event from "@/models/Events";
import Registration from "@/models/Registration";
import { getSessionOrganization, isEventOwner } from "@/lib/auth";
import { updateEventConfigSchema } from "@/lib/validators";
import { publicEventCacheTag } from "@/lib/public-event-cache";

interface RouteContext {
    params: Promise<{ eventId: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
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

        return NextResponse.json({ success: true, data: { event } });
    } catch (error) {
        console.error("GET /api/events/[eventId] error:", error);
        return NextResponse.json({ success: false, error: "Failed to load event" }, { status: 500 });
    }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
    try {
        const session = await getSessionOrganization();
        if (!session) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const { eventId } = await context.params;
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return NextResponse.json({ success: false, error: "Invalid event ID" }, { status: 400 });
        }

        const body = await req.json();
        const parsed = updateEventConfigSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    error: parsed.error.issues[0]?.message || "Invalid event configuration",
                },
                { status: 400 }
            );
        }

        await connectDB();
        const existing = await Event.findById(eventId);

        if (!existing) {
            return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
        }

        if (!isEventOwner(existing.organizationId, session.organizationId)) {
            return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
        }

        const updates: Record<string, unknown> = { ...parsed.data };

        if ("registrationStart" in parsed.data) {
            updates.registrationStart = parsed.data.registrationStart
                ? new Date(parsed.data.registrationStart)
                : undefined;
        }
        if ("registrationEnd" in parsed.data) {
            updates.registrationEnd = parsed.data.registrationEnd
                ? new Date(parsed.data.registrationEnd)
                : undefined;
        }

        // Preserve existing soldCount per ticket category so organizers cannot accidentally reset sold counts
        if (parsed.data.ticketCategories) {
            const existingSoldMap = new Map(
                existing.ticketCategories.map((t) => [t.id, t.soldCount])
            );
            for (const tier of parsed.data.ticketCategories) {
                const currentSold = existingSoldMap.get(tier.id) ?? 0;
                if (tier.quantity < currentSold) {
                    return NextResponse.json(
                        {
                            success: false,
                            error: `Ticket "${tier.name}" quantity (${tier.quantity}) cannot be less than already registered seats (${currentSold})`,
                        },
                        { status: 400 }
                    );
                }
                tier.soldCount = currentSold;
            }
            updates.ticketCategories = parsed.data.ticketCategories;
        }

        // Validate before publishing
        if (parsed.data.status === "published") {
            const tiers = parsed.data.ticketCategories ?? existing.ticketCategories;
            const fields = parsed.data.formFields ?? existing.formFields;
            if (!tiers.length) {
                return NextResponse.json(
                    { success: false, error: "Add at least one ticket category before publishing" },
                    { status: 400 }
                );
            }
            if (!fields.length) {
                return NextResponse.json(
                    { success: false, error: "Add at least one registration form field before publishing" },
                    { status: 400 }
                );
            }
        }

        const updated = await Event.findByIdAndUpdate(
            eventId,
            { $set: updates },
            { new: true }
        ).lean();

        revalidateTag(publicEventCacheTag(existing.slug), { expire: 0 });

        return NextResponse.json({
            success: true,
            message: "Event updated successfully",
            data: { event: updated },
        });
    } catch (error) {
        console.error("PATCH /api/events/[eventId] error:", error);
        return NextResponse.json({ success: false, error: "Failed to update event" }, { status: 500 });
    }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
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
        const existing = await Event.findById(eventId);

        if (!existing) {
            return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
        }

        if (!isEventOwner(existing.organizationId, session.organizationId)) {
            return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
        }

        await Promise.all([
            Event.findByIdAndDelete(eventId),
            Registration.deleteMany({ eventId }),
        ]);

        revalidateTag(publicEventCacheTag(existing.slug), { expire: 0 });

        return NextResponse.json({
            success: true,
            message: "Event deleted successfully",
        });
    } catch (error) {
        console.error("DELETE /api/events/[eventId] error:", error);
        return NextResponse.json({ success: false, error: "Failed to delete event" }, { status: 500 });
    }
}