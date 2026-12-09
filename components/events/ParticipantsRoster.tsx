"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Download, RefreshCw } from "lucide-react";
import { ITicketCategory } from "@/types";

interface ParticipantRow {
    _id: string;
    registrationCode: string;
    participantName: string;
    participantEmail: string;
    participantPhone: string;
    ticketCategoryName: string;
    status: string;
    responses: Record<string, unknown>;
    createdAt: string;
}

interface ParticipantsRosterProps {
    eventId: string;
    eventSlug: string;
    ticketCategories: ITicketCategory[];
}

export default function ParticipantsRoster({
    eventId,
    ticketCategories,
}: ParticipantsRosterProps) {
    const [registrations, setRegistrations] = useState<ParticipantRow[]>([]);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [loading, setLoading] = useState(true);

    const fetchRoster = useCallback(async () => {
        setLoading(true);
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (categoryFilter !== "all") params.set("ticketCategory", categoryFilter);

        const res = await fetch(`/api/events/${eventId}/registrations?${params.toString()}`);
        const data = await res.json();
        if (res.ok && data.success) {
            setRegistrations(data.data.registrations || []);
        }
        setLoading(false);
    }, [eventId, search, categoryFilter]);

    useEffect(() => {
        fetchRoster();
    }, [fetchRoster]);

    function handleExportCsv() {
        const params = new URLSearchParams({ format: "csv" });
        if (search.trim()) params.set("search", search.trim());
        if (categoryFilter !== "all") params.set("ticketCategory", categoryFilter);
        window.location.href = `/api/events/${eventId}/registrations?${params.toString()}`;
    }

    return (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                        Attendee Management
                    </p>
                    <h2 className="text-xl font-bold text-white mt-0.5">
                        Registered Participants ({registrations.length})
                    </h2>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={fetchRoster}
                        className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-black hover:border-[#009db0] px-3.5 py-2 text-xs font-medium text-white transition cursor-pointer"
                    >
                        <RefreshCw className="w-3.5 h-3.5 text-[#009db0]" />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={handleExportCsv}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-4 py-2 text-xs font-semibold text-black shadow-[0_0_16px_rgba(0,157,176,0.3)] transition cursor-pointer"
                    >
                        <Download className="w-3.5 h-3.5" />
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Search & Filter Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 relative">
                    <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name, email, phone, or Reg ID..."
                        className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] pl-10 pr-3.5 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                    />
                </div>

                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2 text-sm text-white focus:outline-none"
                >
                    <option value="all">All Ticket Categories</option>
                    {ticketCategories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                            {cat.name}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <p className="text-sm text-zinc-400 text-center py-8">Loading participants...</p>
            ) : registrations.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-800 bg-black p-8 text-center">
                    <p className="text-sm text-zinc-400">
                        No matching registrations found for this event.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                <th className="py-2.5 pr-4">Reg ID</th>
                                <th className="py-2.5 pr-4">Participant</th>
                                <th className="py-2.5 pr-4">Ticket Tier</th>
                                <th className="py-2.5 pr-4">Custom Answers</th>
                                <th className="py-2.5">Registered</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/80 text-sm">
                            {registrations.map((reg) => {
                                const extraEntries = Object.entries(reg.responses || {}).filter(
                                    ([k]) =>
                                        !["full_name", "name", "email", "phone"].includes(k.toLowerCase())
                                );

                                return (
                                    <tr key={reg._id} className="hover:bg-zinc-900/50 align-top">
                                        <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-[#009db0]">
                                            {reg.registrationCode}
                                        </td>
                                        <td className="py-3.5 pr-4">
                                            <div className="font-semibold text-white">{reg.participantName}</div>
                                            <div className="text-xs text-zinc-400">{reg.participantEmail}</div>
                                            {reg.participantPhone && (
                                                <div className="text-xs text-zinc-500">{reg.participantPhone}</div>
                                            )}
                                        </td>
                                        <td className="py-3.5 pr-4">
                                            <span className="rounded-full bg-black border border-zinc-800 px-2.5 py-0.5 text-xs font-medium text-white">
                                                {reg.ticketCategoryName}
                                            </span>
                                        </td>
                                        <td className="py-3.5 pr-4 text-xs text-zinc-300 space-y-1">
                                            {extraEntries.length === 0 ? (
                                                <span className="text-zinc-500">—</span>
                                            ) : (
                                                extraEntries.map(([k, v]) => (
                                                    <div key={k}>
                                                        <span className="text-zinc-400">{k}:</span>{" "}
                                                        <span className="text-white">
                                                            {Array.isArray(v) ? v.join(", ") : String(v)}
                                                        </span>
                                                    </div>
                                                ))
                                            )}
                                        </td>
                                        <td className="py-3.5 text-xs text-zinc-400 whitespace-nowrap">
                                            {new Date(reg.createdAt).toLocaleString()}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}