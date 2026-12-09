import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import mongoose from "mongoose";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import Event from "@/models/Events";
import Registration from "@/models/Registration";
import { sendRegistrationConfirmation } from "@/lib/email";
import { publicEventCacheTag } from "@/lib/public-event-cache";
import { IRegistration } from "@/types";

interface RouteContext {
    params: Promise<{ eventId: string }>;
}

function generateRegistrationCode(): string {
    const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
    return `REG-${randomPart}`;
}

export async function POST(req: NextRequest, context: RouteContext) {
    try {
        const { eventId } = await context.params;
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return NextResponse.json({ success: false, error: "Invalid event ID" }, { status: 400 });
        }

        const body = await req.json();
        const ticketCategoryId = typeof body.ticketCategoryId === "string" ? body.ticketCategoryId : "";
        const responses: Record<string, unknown> =
            body.responses && typeof body.responses === "object" ? body.responses : {};

        if (!ticketCategoryId) {
            return NextResponse.json(
                { success: false, error: "Please select a ticket category" },
                { status: 400 }
            );
        }

        await connectDB();

        const eventDoc = await Event.findById(eventId).lean();
        if (!eventDoc) {
            return NextResponse.json({ success: false, error: "Event not found" }, { status: 404 });
        }

        if (eventDoc.status !== "published") {
            return NextResponse.json(
                { success: false, error: "Registrations are not open for this event" },
                { status: 400 }
            );
        }

        const now = new Date();
        if (eventDoc.registrationStart && now < new Date(eventDoc.registrationStart)) {
            return NextResponse.json(
                { success: false, error: "Registration has not opened yet" },
                { status: 400 }
            );
        }
        if (eventDoc.registrationEnd && now > new Date(eventDoc.registrationEnd)) {
            return NextResponse.json(
                { success: false, error: "Registration window has closed" },
                { status: 400 }
            );
        }

        // Validate configured form fields
        for (const field of eventDoc.formFields || []) {
            const val = responses[field.name];
            const isEmpty =
                val === undefined ||
                val === null ||
                (typeof val === "string" && val.trim() === "") ||
                (Array.isArray(val) && val.length === 0) ||
                (field.type === "checkbox" &&
                    (!field.options || field.options.length === 0) &&
                    val !== true);

            if (field.required && isEmpty) {
                return NextResponse.json(
                    { success: false, error: `"${field.label}" is required` },
                    { status: 400 }
                );
            }
        }

        const selectedTier = (eventDoc.ticketCategories || []).find((t) => t.id === ticketCategoryId);
        if (!selectedTier) {
            return NextResponse.json(
                { success: false, error: "Selected ticket category does not exist" },
                { status: 400 }
            );
        }

        // Atomic capacity & tier-seat check using $expr
        const totalSoldNow = (eventDoc.ticketCategories || []).reduce(
            (sum, t) => sum + (t.soldCount || 0),
            0
        );
        if (totalSoldNow >= eventDoc.maxCapacity || selectedTier.soldCount >= selectedTier.quantity) {
            return NextResponse.json(
                { success: false, error: "Sorry, seats for this event or ticket tier are full" },
                { status: 409 }
            );
        }

        const updatedEvent = await Event.findOneAndUpdate(
            {
                _id: eventId,
                status: "published",
                ticketCategories: {
                    $elemMatch: {
                        id: ticketCategoryId,
                    },
                },
                $expr: {
                    $and: [
                        {
                            $lt: [
                                {
                                    $sum: {
                                        $map: {
                                            input: "$ticketCategories",
                                            as: "tc",
                                            in: "$$tc.soldCount",
                                        },
                                    },
                                },
                                "$maxCapacity",
                            ],
                        },
                        {
                            $lt: [
                                {
                                    $let: {
                                        vars: {
                                            matchedTier: {
                                                $arrayElemAt: [
                                                    {
                                                        $filter: {
                                                            input: "$ticketCategories",
                                                            as: "tc",
                                                            cond: { $eq: ["$$tc.id", ticketCategoryId] },
                                                        },
                                                    },
                                                    0,
                                                ],
                                            },
                                        },
                                        in: "$$matchedTier.soldCount",
                                    },
                                },
                                {
                                    $let: {
                                        vars: {
                                            matchedTier: {
                                                $arrayElemAt: [
                                                    {
                                                        $filter: {
                                                            input: "$ticketCategories",
                                                            as: "tc",
                                                            cond: { $eq: ["$$tc.id", ticketCategoryId] },
                                                        },
                                                    },
                                                    0,
                                                ],
                                            },
                                        },
                                        in: "$$matchedTier.quantity",
                                    },
                                },
                            ],
                        },
                    ],
                },
            },
            {
                $inc: { "ticketCategories.$.soldCount": 1 },
            },
            { new: true }
        );

        if (!updatedEvent) {
            return NextResponse.json(
                { success: false, error: "No seats remaining for this ticket category" },
                { status: 409 }
            );
        }

        // Extract standard participant identity if present in responses
        const normalizedResponses: Record<string, string | string[] | number | boolean> = {};
        let participantName = "";
        let participantEmail = "";
        let participantPhone = "";

        for (const [key, value] of Object.entries(responses)) {
            if (
                typeof value === "string" ||
                typeof value === "number" ||
                typeof value === "boolean" ||
                Array.isArray(value)
            ) {
                normalizedResponses[key] = value;
            }
            const lowerKey = key.toLowerCase();
            if (!participantName && (lowerKey.includes("name") || lowerKey.includes("full_name"))) {
                participantName = String(value || "").trim();
            }
            if (!participantEmail && (lowerKey.includes("email") || String(value || "").includes("@"))) {
                participantEmail = String(value || "").trim();
            }
            if (!participantPhone && lowerKey.includes("phone")) {
                participantPhone = String(value || "").trim();
            }
        }

        // Fallback to first matching field type if key names were custom
        if (!participantName || !participantEmail) {
            for (const field of eventDoc.formFields || []) {
                const val = responses[field.name];
                if (!participantName && field.type === "short_text" && typeof val === "string" && val.trim()) {
                    participantName = val.trim();
                }
                if (!participantEmail && field.type === "email" && typeof val === "string" && val.trim()) {
                    participantEmail = val.trim();
                }
                if (!participantPhone && field.type === "phone" && typeof val === "string" && val.trim()) {
                    participantPhone = val.trim();
                }
            }
        }

        const registrationCode = generateRegistrationCode();

        let registration: IRegistration | null = null;
        try {
            const created = new Registration({
                eventId: eventDoc._id,
                organizationId: eventDoc.organizationId,
                registrationCode,
                participantName: participantName || "Participant",
                participantEmail: participantEmail || "no-email@provided.local",
                participantPhone: participantPhone || undefined,
                ticketCategoryId: selectedTier.id,
                ticketCategoryName: selectedTier.name,
                responses: normalizedResponses,
                status: "confirmed",
            });
            await created.save();
            registration = created.toObject() as unknown as IRegistration;
        } catch (createErr) {
            await Event.updateOne(
                { _id: eventId, "ticketCategories.id": ticketCategoryId },
                { $inc: { "ticketCategories.$.soldCount": -1 } }
            );
            throw createErr;
        }

        if (!registration) {
            return NextResponse.json(
                { success: false, error: "Could not create registration" },
                { status: 500 }
            );
        }

        revalidateTag(publicEventCacheTag(eventDoc.slug), { expire: 0 });

        let emailDelivery: { sent: boolean; mode: "smtp" | "logged" } = {
            sent: false,
            mode: "logged",
        };

        if (registration.participantEmail && registration.participantEmail !== "no-email@provided.local") {
            try {
                emailDelivery = await sendRegistrationConfirmation({
                    to: registration.participantEmail,
                    participantName: registration.participantName,
                    registrationCode: registration.registrationCode,
                    eventTitle: eventDoc.title,
                    eventDate: eventDoc.date,
                    startTime: eventDoc.startTime,
                    endTime: eventDoc.endTime,
                    mode: eventDoc.mode,
                    venueOrLink: eventDoc.venueOrLink,
                    ticketCategoryName: selectedTier.name,
                    organizerName: eventDoc.organizerName,
                    contactEmail: eventDoc.contactEmail,
                });
            } catch (mailErr) {
                console.error("Confirmation email failed:", mailErr);
            }
        }

        return NextResponse.json(
            {
                success: true,
                message: "Registration confirmed!",
                data: {
                    registration: {
                        id: String(registration._id),
                        registrationCode: registration.registrationCode,
                        participantName: registration.participantName,
                        participantEmail: registration.participantEmail,
                        ticketCategoryName: registration.ticketCategoryName,
                        createdAt: registration.createdAt,
                    },
                    emailDelivery,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/events/[eventId]/register error:", error);
        return NextResponse.json(
            { success: false, error: "Could not complete registration" },
            { status: 500 }
        );
    }
}