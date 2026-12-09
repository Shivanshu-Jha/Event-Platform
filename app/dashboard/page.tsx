import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import Event from "@/models/Events";
import Registration from "@/models/Registration";
import { getSessionOrganization } from "@/lib/auth";
import { EventStatus } from "@/types";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DashboardStats from "@/components/dashboard/DashboardStats";
import EventListSection, { DashboardEventItem } from "@/components/dashboard/EventListSection";
import RecentRegistrations, {
    RecentRegistrationItem,
} from "@/components/dashboard/RecentRegistrations";

function DashboardFallback() {
    return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center text-sm text-zinc-400">
            Loading dashboard...
        </div>
    );
}

async function DashboardContent() {
    const session = await getSessionOrganization();
    if (!session) {
        redirect("/login");
    }

    await connectDB();

    const [events, registrations, totalRegistrations] = await Promise.all([
        Event.find({ organizationId: session.organizationId }).sort({ date: 1 }).lean(),
        Registration.find({ organizationId: session.organizationId })
            .sort({ createdAt: -1 })
            .limit(10)
            .lean(),
        Registration.countDocuments({
            organizationId: session.organizationId,
        }),
    ]);

    const totalEvents = events.length;
    const activeEvents = events.filter((e) => e.status === "published").length;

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
            status: (ev.status ?? "draft") as EventStatus,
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

export default function DashboardPage() {
    return (
        <Suspense fallback={<DashboardFallback />}>
            <DashboardContent />
        </Suspense>
    );
}