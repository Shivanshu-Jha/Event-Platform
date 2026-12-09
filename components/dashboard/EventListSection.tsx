import Link from "next/link";
import { Calendar, Clock, MapPin, ArrowUpRight, ExternalLink } from "lucide-react";

export interface DashboardEventItem {
    _id: string;
    slug: string;
    title: string;
    category: string;
    date: string;
    startTime: string;
    mode: string;
    venueOrLink: string;
    status: string;
    maxCapacity: number;
    registeredCount: number;
}

interface EventListSectionProps {
    title: string;
    subtitle: string;
    events: DashboardEventItem[];
    emptyMessage: string;
}

const STATUS_STYLES: Record<string, string> = {
    published: "bg-[#009db0]/15 text-[#009db0] border-[#009db0]/50",
    draft: "bg-zinc-900 text-white border-zinc-700",
    unpublished: "bg-amber-950/70 text-amber-300 border-amber-700",
    closed: "bg-rose-950/70 text-rose-300 border-rose-700",
    cancelled: "bg-red-950/70 text-red-300 border-red-700",
};

export default function EventListSection({
    title,
    subtitle,
    events,
    emptyMessage,
}: EventListSectionProps) {
    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                    {subtitle}
                </p>
                <h2 className="text-lg font-bold text-white mt-0.5">{title}</h2>
            </div>

            {events.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-800 bg-black p-8 text-center">
                    <p className="text-sm text-zinc-400">{emptyMessage}</p>
                </div>
            ) : (
                <div className="divide-y divide-zinc-800">
                    {events.map((ev) => (
                        <div
                            key={ev._id}
                            className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-base font-bold text-white">{ev.title}</span>
                                    <span
                                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${STATUS_STYLES[ev.status] || STATUS_STYLES.draft
                                            }`}
                                    >
                                        {ev.status}
                                    </span>
                                    <span className="rounded-full bg-black border border-zinc-800 px-2.5 py-0.5 text-[11px] font-medium text-white">
                                        {ev.category}
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                                    <span className="inline-flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5 text-[#009db0]" />
                                        {ev.date}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5 text-[#009db0]" />
                                        {ev.startTime}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <MapPin className="w-3.5 h-3.5 text-[#009db0]" />
                                        {ev.mode} &bull; {ev.venueOrLink}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <span className="text-xs font-semibold text-white bg-black border border-zinc-800 rounded-full px-3 py-1">
                                    {ev.registeredCount} / {ev.maxCapacity} seats
                                </span>

                                {ev.status === "published" && (
                                    <Link
                                        href={`/event/${ev.slug}`}
                                        target="_blank"
                                        className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-black hover:border-[#009db0] px-3 py-1.5 text-xs font-semibold text-white transition"
                                    >
                                        Public Page
                                        <ExternalLink className="w-3 h-3 text-[#009db0]" />
                                    </Link>
                                )}

                                <Link
                                    href={`/dashboard/events/${ev._id}`}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-3.5 py-1.5 text-xs font-semibold text-black transition"
                                >
                                    Manage
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}