import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Event from "@/models/Events";
import Registration from "@/models/Registration";
import { getSessionOrganization } from "@/lib/auth";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DashboardStats from "@/components/dashboard/DashboardStats";
import EventListSection, { DashboardEventItem } from "@/components/dashboard/EventListSection";
import RecentRegistrations, {
    RecentRegistrationItem,
} from "@/components/dashboard/RecentRegistrations";

export const dynamic = "force-dynamic";

function DashboardFallback() {
    return (
        <div className="min-h-screen bg-black text-white flex flex-col">
            <Navbar session={null} />

            <main
                aria-busy="true"
                aria-label="Loading dashboard"
                className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8"
            >
                <section className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                                Organization Workspace
                            </p>
                            <div className="h-8 w-48 rounded bg-zinc-800 animate-pulse" />
                        </div>
                        <div className="h-10 w-44 rounded-full bg-zinc-800 animate-pulse" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="h-28 rounded-2xl border border-zinc-800 bg-zinc-950 animate-pulse" />
                        <div className="h-28 rounded-2xl border border-zinc-800 bg-zinc-950 animate-pulse" />
                        <div className="h-28 rounded-2xl border border-zinc-800 bg-zinc-950 animate-pulse" />
                    </div>
                </section>

                <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
                    <div className="space-y-2">
                        <div className="h-3 w-36 rounded bg-zinc-800 animate-pulse" />
                        <div className="h-6 w-40 rounded bg-zinc-800 animate-pulse" />
                    </div>
                    <div className="h-16 rounded-xl bg-black animate-pulse" />
                </section>

                <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
                    <div className="space-y-2">
                        <div className="h-3 w-24 rounded bg-zinc-800 animate-pulse" />
                        <div className="h-6 w-32 rounded bg-zinc-800 animate-pulse" />
                    </div>
                    <div className="h-16 rounded-xl bg-black animate-pulse" />
                </section>

                <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
                    <div className="space-y-2">
                        <div className="h-3 w-24 rounded bg-zinc-800 animate-pulse" />
                        <div className="h-6 w-48 rounded bg-zinc-800 animate-pulse" />
                    </div>
                    <div className="h-32 rounded-xl bg-black animate-pulse" />
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default function DashboardPage() {
    return (
        <Suspense fallback={<DashboardFallback />}>
            <DashboardContent />
        </Suspense>
    );
}

async function DashboardContent() {
    const session = await getSessionOrganization();
    if (!session) {
        redirect("/login");
    }

    await connectDB();

    const [events, registrations] = await Promise.all([
        Event.find({ organizationId: session.organizationId }).sort({ date: 1 }).lean(),
        Registration.find({ organizationId: session.organizationId })
            .sort({ createdAt: -1 })
            .limit(10)
            .lean(),
    ]);

    const totalEvents = events.length;
    const activeEvents = events.filter((e) => e.status === "published").length;
    const totalRegistrations = await Registration.countDocuments({
        organizationId: session.organizationId,
    });

    const eventTitleMap = new Map<string, string>();
    const todayStr = new Date().toISOString().split("T")[0];

    const mappedEvents: DashboardEventItem[] = events.map((ev) => {
        const idStr = ev._id.toString();
        eventTitleMap.set(idStr, ev.title);
        const registeredCount = (ev.ticketCategories || []).reduce(
            (sum, t) => sum + (t.soldCount || 0),
            0
        );

        return {
            _id: idStr,
            slug: ev.slug,
            title: ev.title,
            category: ev.category,
            date: ev.date,
            startTime: ev.startTime,
            mode: ev.mode,
            venueOrLink: ev.venueOrLink,
            status: ev.status,
            maxCapacity: ev.maxCapacity,
            registeredCount,
        };
    });

    const upcomingEvents = mappedEvents.filter((e) => e.date >= todayStr);
    const pastEvents = mappedEvents.filter((e) => e.date < todayStr).reverse();

    const recentRegs: RecentRegistrationItem[] = registrations.map((r) => ({
        _id: r._id.toString(),
        registrationCode: r.registrationCode,
        participantName: r.participantName,
        participantEmail: r.participantEmail,
        ticketCategoryName: r.ticketCategoryName,
        eventTitle: eventTitleMap.get(r.eventId.toString()) || "Event",
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    }));

    return (
        <div className="min-h-screen bg-black text-white flex flex-col">
            <Navbar session={session} />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
                <DashboardStats
                    orgName={session.name}
                    totalEvents={totalEvents}
                    activeEvents={activeEvents}
                    totalRegistrations={totalRegistrations}
                />

                <EventListSection
                    subtitle="01 / Active Schedule"
                    title="Upcoming Events"
                    events={upcomingEvents}
                    emptyMessage="No upcoming events scheduled yet. Click 'Create New Event' to launch your first one."
                />

                <EventListSection
                    subtitle="02 / Archive"
                    title="Past Events"
                    events={pastEvents}
                    emptyMessage="No past events yet."
                />

                <RecentRegistrations registrations={recentRegs} />
            </main>

            <Footer />
        </div>
    );
}