import { Suspense } from "react";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import Event from "@/models/Events";
import PublicEventView, { PublicEventData } from "@/components/public/PublicEventView";
import { publicEventCacheTag } from "@/lib/public-event-cache";

interface PageProps {
    params: Promise<{ slug: string }>;
}

async function PublicEventContent({ params }: PageProps) {
    const { slug } = await params;
    const data = await getPublicEventData(slug);
    if (!data) {
        notFound();
    }

    return <PublicEventView event={data} />;
}

async function getPublicEventData(slug: string): Promise<PublicEventData | null> {
    "use cache";
    cacheLife("default");
    cacheTag(publicEventCacheTag(slug));

    await connectDB();

    const event = await Event.findOne({ slug }).lean();
    if (!event) {
        return null;
    }

    const totalSold = (event.ticketCategories || []).reduce(
        (sum, t) => sum + (t.soldCount || 0),
        0
    );

    const data: PublicEventData = {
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
        status: event.status ?? "draft",
        registrationStart: event.registrationStart
            ? new Date(event.registrationStart).toISOString()
            : null,
        registrationEnd: event.registrationEnd
            ? new Date(event.registrationEnd).toISOString()
            : null,
        maxCapacity: event.maxCapacity,
        registeredCount: totalSold,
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

    return data;
}

export default function PublicEventPage({ params }: PageProps) {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-black text-white flex items-center justify-center text-sm text-zinc-400">
                    Loading event...
                </div>
            }
        >
            <PublicEventContent params={params} />
        </Suspense>
    );
}