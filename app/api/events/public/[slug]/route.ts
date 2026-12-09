import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Event from "@/models/Events";

interface RouteContext {
    params: Promise<{ slug: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
    try {
        const { slug } = await context.params;
        await connectDB();

        const event = await Event.findOne({ slug }).lean();
        if (!event) {
            return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
        }

        if (event.status !== "published") {
            return NextResponse.json(
                {
                    success: false,
                    error:
                        event.status === "closed"
                            ? "Registrations for this event are closed."
                            : "This event page is not currently published.",
                    status: event.status,
                },
                { status: 403 }
            );
        }

        const totalSold = (event.ticketCategories || []).reduce(
            (sum, t) => sum + (t.soldCount || 0),
            0
        );

        return NextResponse.json({
            success: true,
            data: {
                event: {
                    _id: event._id.toString(),
                    slug: event.slug,
                    title: event.title,
                    description: event.description,
                    category: event.category,
                    date: event.date,
                    startTime: event.startTime,
                    endTime: event.endTime,
                    mode: event.mode,
                    venueOrLink: event.venueOrLink,
                    organizerName: event.organizerName,
                    contactEmail: event.contactEmail,
                    contactPhone: event.contactPhone || "",
                    bannerUrl: event.bannerUrl || "",
                    logoUrl: event.logoUrl || "",
                    status: event.status,
                    registrationStart: event.registrationStart
                        ? new Date(event.registrationStart).toISOString()
                        : null,
                    registrationEnd: event.registrationEnd
                        ? new Date(event.registrationEnd).toISOString()
                        : null,
                    maxCapacity: event.maxCapacity,
                    registeredCount: totalSold,
                    landingPage: event.landingPage,
                    formFields: event.formFields,
                    ticketCategories: event.ticketCategories,
                },
            },
        });
    } catch (error) {
        console.error("GET /api/events/public/[slug] error:", error);
        return NextResponse.json({ success: false, error: "Failed to load event" }, { status: 500 });
    }
}