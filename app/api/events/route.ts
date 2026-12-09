import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import Event from "@/models/Events";
import { getSessionOrganization } from "@/lib/auth";
import { createEventSchema } from "@/lib/validators";
import { generateUniqueEventSlug } from "@/lib/slug";
import { publicEventCacheTag } from "@/lib/public-event-cache";

export async function GET() {
    try {
        const session = await getSessionOrganization();
        if (!session) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        const events = await Event.find({ organizationId: session.organizationId })
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json({ success: true, data: { events } });
    } catch (error) {
        console.error("GET /api/events error:", error);
        return NextResponse.json({ success: false, error: "Failed to fetch events" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const session = await getSessionOrganization();
        if (!session) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const parsed = createEventSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    error: parsed.error.issues[0]?.message || "Invalid event details",
                },
                { status: 400 }
            );
        }

        await connectDB();

        const slug = await generateUniqueEventSlug(parsed.data.title);

        const newEvent = await Event.create({
            organizationId: session.organizationId,
            slug,
            ...parsed.data,
            status: "draft",
            landingPage: {
                heroTitle: parsed.data.title,
                heroSubtitle: parsed.data.description.slice(0, 140),
                highlights: ["Live Q&A & Networking", "Official Participation Certificate"],
                primaryColor: "#009db0",
                fontFamily: "sans",
                sections: [
                    {
                        id: crypto.randomUUID(),
                        type: "about",
                        title: "About the Event",
                        content: parsed.data.description,
                        order: 0,
                        visible: true,
                    },
                    {
                        id: crypto.randomUUID(),
                        type: "venue",
                        title: "Venue & Access Details",
                        content: `${parsed.data.mode.toUpperCase()} — ${parsed.data.venueOrLink}`,
                        order: 1,
                        visible: true,
                    },
                    {
                        id: crypto.randomUUID(),
                        type: "contact",
                        title: "Organizer Contact",
                        content: `${parsed.data.organizerName} (${parsed.data.contactEmail})`,
                        order: 2,
                        visible: true,
                    },
                ],
            },
            formFields: [
                {
                    id: crypto.randomUUID(),
                    label: "Full Name",
                    name: "full_name",
                    type: "short_text",
                    required: true,
                    placeholder: "Enter your full name",
                },
                {
                    id: crypto.randomUUID(),
                    label: "Email Address",
                    name: "email",
                    type: "email",
                    required: true,
                    placeholder: "you@example.com",
                },
                {
                    id: crypto.randomUUID(),
                    label: "Phone Number",
                    name: "phone",
                    type: "phone",
                    required: true,
                    placeholder: "+91 9876543210",
                },
            ],
            ticketCategories: [
                {
                    id: crypto.randomUUID(),
                    name: "General Pass",
                    description: "Standard free admission",
                    quantity: parsed.data.maxCapacity,
                    soldCount: 0,
                },
            ],
        });

        revalidateTag(publicEventCacheTag(slug), { expire: 0 });

        return NextResponse.json(
            {
                success: true,
                message: "Event created successfully",
                data: { event: newEvent },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/events error:", error);
        return NextResponse.json({ success: false, error: "Failed to create event" }, { status: 500 });
    }
}