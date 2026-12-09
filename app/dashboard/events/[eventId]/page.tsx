import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Event from "@/models/Events";
import { getSessionOrganization, isEventOwner } from "@/lib/auth";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import EventWorkspace, { SerializedEvent } from "@/components/events/EventWorkspace";
import { EventStatus } from "@/types";
import ParticipantsRoster from "@/components/events/ParticipantsRoster";

interface PageProps {
    params: Promise<{ eventId: string }>;
}

function toDatetimeLocal(val?: Date | string): string {
    if (!val) return "";
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return "";
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
}

async function EventManageContent({ params }: PageProps) {
    const session = await getSessionOrganization();
    if (!session) {
        redirect("/login");
    }

    const { eventId } = await params;
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
        notFound();
    }

    await connectDB();
    const event = await Event.findById(eventId).lean();

    if (!event) {
        notFound();
    }

    if (!isEventOwner(event.organizationId, session.organizationId)) {
        redirect("/dashboard");
    }

    const serialized: SerializedEvent = {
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
        status: (event.status ?? "draft") as EventStatus,
        registrationStart: toDatetimeLocal(event.registrationStart),
        registrationEnd: toDatetimeLocal(event.registrationEnd),
        maxCapacity: event.maxCapacity,
        landingPage: {
            heroTitle: event.landingPage?.heroTitle || event.title,
            heroSubtitle: event.landingPage?.heroSubtitle || "",
            highlights: event.landingPage?.highlights || [],
            primaryColor: event.landingPage?.primaryColor || "#009db0",
            fontFamily: event.landingPage?.fontFamily || "sans",
            sections: (event.landingPage?.sections || []).map((s) => ({
                id: s.id,
                type: s.type,
                title: s.title,
                content: s.content,
                order: s.order,
                visible: s.visible,
            })),
        },
        formFields: (event.formFields || []).map((f) => ({
            id: f.id,
            label: f.label,
            name: f.name,
            type: f.type,
            required: f.required,
            placeholder: f.placeholder || "",
            options: f.options || [],
        })),
        ticketCategories: (event.ticketCategories || []).map((t) => ({
            id: t.id,
            name: t.name,
            description: t.description || "",
            quantity: t.quantity,
            soldCount: t.soldCount || 0,
        })),
    };

    return (
        <div className="min-h-screen bg-black text-white flex flex-col">
            <Navbar session={session} />
            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
                <EventWorkspace initialEvent={serialized}>
                    <ParticipantsRoster
                        eventId={serialized._id}
                        eventSlug={serialized.slug}
                        ticketCategories={serialized.ticketCategories}
                    />
                </EventWorkspace>
            </main>
            <Footer />
        </div>
    );
}

export default function EventManagePage({ params }: PageProps) {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-black text-white flex items-center justify-center text-sm text-zinc-400">
                    Loading event workspace...
                </div>
            }
        >
            <EventManageContent params={params} />
        </Suspense>
    );
}