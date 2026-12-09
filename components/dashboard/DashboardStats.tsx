import Link from "next/link";
import { Plus, CalendarCheck, Layers, Users } from "lucide-react";

interface DashboardStatsProps {
    orgName: string;
    totalEvents: number;
    activeEvents: number;
    totalRegistrations: number;
}

export default function DashboardStats({
    orgName,
    totalEvents,
    activeEvents,
    totalRegistrations,
}: DashboardStatsProps) {
    const stats = [
        {
            index: "01",
            label: "Total Events Created",
            value: totalEvents,
            icon: Layers,
        },
        {
            index: "02",
            label: "Active Published Events",
            value: activeEvents,
            icon: CalendarCheck,
        },
        {
            index: "03",
            label: "Total Registrations",
            value: totalRegistrations,
            icon: Users,
        },
    ];

    return (
        <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                        Organization Workspace
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
                        {orgName}
                    </h1>
                </div>

                <Link
                    href="/dashboard/events/new"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-5 py-2.5 text-sm font-semibold text-black shadow-[0_0_20px_rgba(0,157,176,0.35)] transition"
                >
                    <Plus className="w-4 h-4" />
                    Create New Event
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={stat.index}
                            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 flex items-start justify-between"
                        >
                            <div>
                                <span className="text-[11px] font-semibold tracking-wider text-[#009db0]">
                                    {stat.index}
                                </span>
                                <p className="text-3xl font-bold tracking-tight text-white mt-1">
                                    {stat.value}
                                </p>
                                <p className="text-xs font-medium text-zinc-400 mt-1">{stat.label}</p>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-black border border-[#009db0]/40 text-[#009db0] flex items-center justify-center">
                                <Icon className="w-5 h-5" />
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}