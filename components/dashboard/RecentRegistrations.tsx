export interface RecentRegistrationItem {
    _id: string;
    registrationCode: string;
    participantName: string;
    participantEmail: string;
    ticketCategoryName: string;
    eventTitle: string;
    createdAt: string;
}

interface RecentRegistrationsProps {
    registrations: RecentRegistrationItem[];
}

export default function RecentRegistrations({ registrations }: RecentRegistrationsProps) {
    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                    Live Activity
                </p>
                <h2 className="text-lg font-bold text-white mt-0.5">Recent Registrations</h2>
            </div>

            {registrations.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-800 bg-black p-8 text-center">
                    <p className="text-sm text-zinc-400">
                        No registrations yet. Publish an event and share its public link to start collecting sign-ups.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                <th className="py-2.5 pr-4">Reg ID</th>
                                <th className="py-2.5 pr-4">Participant</th>
                                <th className="py-2.5 pr-4">Event</th>
                                <th className="py-2.5 pr-4">Ticket Tier</th>
                                <th className="py-2.5">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/80 text-sm">
                            {registrations.map((reg) => (
                                <tr key={reg._id} className="hover:bg-zinc-900/60">
                                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#009db0]">
                                        {reg.registrationCode}
                                    </td>
                                    <td className="py-3 pr-4">
                                        <div className="font-medium text-white">{reg.participantName}</div>
                                        <div className="text-xs text-zinc-400">{reg.participantEmail}</div>
                                    </td>
                                    <td className="py-3 pr-4 text-white">{reg.eventTitle}</td>
                                    <td className="py-3 pr-4">
                                        <span className="rounded-full bg-black border border-zinc-800 px-2.5 py-0.5 text-xs font-medium text-white">
                                            {reg.ticketCategoryName}
                                        </span>
                                    </td>
                                    <td className="py-3 text-xs text-zinc-400">
                                        {new Date(reg.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}