"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EventMode } from "@/types";

interface CreateEventFormProps {
    defaultOrganizerName: string;
    defaultContactEmail: string;
}

export default function CreateEventForm({
    defaultOrganizerName,
    defaultContactEmail,
}: CreateEventFormProps) {
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("Tech & Hackathon");
    const [date, setDate] = useState("");
    const [startTime, setStartTime] = useState("10:00");
    const [endTime, setEndTime] = useState("17:00");
    const [mode, setMode] = useState<EventMode>("offline");
    const [venueOrLink, setVenueOrLink] = useState("");
    const [organizerName, setOrganizerName] = useState(defaultOrganizerName);
    const [contactEmail, setContactEmail] = useState(defaultContactEmail);
    const [contactPhone, setContactPhone] = useState("");
    const [bannerUrl, setBannerUrl] = useState("");
    const [logoUrl, setLogoUrl] = useState("");
    const [maxCapacity, setMaxCapacity] = useState(100);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/events", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title,
                    description,
                    category,
                    date,
                    startTime,
                    endTime,
                    mode,
                    venueOrLink,
                    organizerName,
                    contactEmail,
                    contactPhone,
                    bannerUrl,
                    logoUrl,
                    maxCapacity: Number(maxCapacity),
                }),
            });

            const data = await res.json();
            if (!res.ok || !data.success) {
                setError(data.error || "Failed to create event");
                setLoading(false);
                return;
            }

            router.push(`/dashboard/events/${data.data.event._id}`);
            router.refresh();
        } catch {
            setError("Network error. Please try again.");
            setLoading(false);
        }
    }

    return (
        <div className="max-w-3xl mx-auto">
            <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-[#009db0] mb-6"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Dashboard
            </Link>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-8 shadow-2xl">
                <div className="mb-6">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                        Step 01 &bull; Event Setup
                    </p>
                    <h1 className="text-2xl font-bold tracking-tight text-white mt-1">
                        Create a new event
                    </h1>
                    <p className="text-sm text-zinc-400 mt-1">
                        Fill in the core event details. Next, you&apos;ll customize the landing page, form fields, and ticket tiers.
                    </p>
                </div>

                {error && (
                    <div className="mb-5 rounded-xl bg-red-950/70 border border-red-700 px-4 py-3 text-sm text-red-200">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <h2 className="text-xs font-semibold uppercase tracking-widest text-[#009db0] border-b border-zinc-800 pb-2">
                            01 / Basic Information
                        </h2>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Event Name *
                            </label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g., TechFest 2027"
                                className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Category *
                                </label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                >
                                    <option value="Tech & Hackathon">Tech &amp; Hackathon</option>
                                    <option value="Workshop & Bootcamp">Workshop &amp; Bootcamp</option>
                                    <option value="Conference & Summit">Conference &amp; Summit</option>
                                    <option value="Cultural & Fest">Cultural &amp; Fest</option>
                                    <option value="Business & Networking">Business &amp; Networking</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Maximum Registration Capacity *
                                </label>
                                <input
                                    type="number"
                                    required
                                    min={1}
                                    value={maxCapacity}
                                    onChange={(e) => setMaxCapacity(Number(e.target.value))}
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Description *
                            </label>
                            <textarea
                                rows={4}
                                required
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe what attendees will learn, build, or experience..."
                                className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-xs font-semibold uppercase tracking-widest text-[#009db0] border-b border-zinc-800 pb-2">
                            02 / Schedule &amp; Venue
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Event Date *
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Start Time *
                                </label>
                                <input
                                    type="time"
                                    required
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    End Time *
                                </label>
                                <input
                                    type="time"
                                    required
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Event Mode *
                                </label>
                                <select
                                    value={mode}
                                    onChange={(e) => setMode(e.target.value as EventMode)}
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                >
                                    <option value="offline">Offline (In-Person)</option>
                                    <option value="online">Online (Virtual)</option>
                                    <option value="hybrid">Hybrid</option>
                                </select>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    {mode === "online" ? "Meeting / Stream Link *" : "Venue Location *"}
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={venueOrLink}
                                    onChange={(e) => setVenueOrLink(e.target.value)}
                                    placeholder={
                                        mode === "online"
                                            ? "https://meet.google.com/..."
                                            : "Convention Center, Sector 62, Noida"
                                    }
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-xs font-semibold uppercase tracking-widest text-[#009db0] border-b border-zinc-800 pb-2">
                            03 / Organizer Contact &amp; Media
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Organizer Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={organizerName}
                                    onChange={(e) => setOrganizerName(e.target.value)}
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Contact Email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={contactEmail}
                                    onChange={(e) => setContactEmail(e.target.value)}
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Contact Phone
                                </label>
                                <input
                                    type="tel"
                                    value={contactPhone}
                                    onChange={(e) => setContactPhone(e.target.value)}
                                    placeholder="+91 9876543210"
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Event Banner URL (Optional)
                                </label>
                                <input
                                    type="url"
                                    value={bannerUrl}
                                    onChange={(e) => setBannerUrl(e.target.value)}
                                    placeholder="https://images.unsplash.com/..."
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Event Logo URL (Optional)
                                </label>
                                <input
                                    type="url"
                                    value={logoUrl}
                                    onChange={(e) => setLogoUrl(e.target.value)}
                                    placeholder="https://example.com/event-logo.png"
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-3">
                        <Link
                            href="/dashboard"
                            className="rounded-full border border-zinc-700 bg-black hover:border-white px-5 py-2.5 text-sm font-medium text-white transition"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-full bg-[#009db0] hover:bg-[#00b4ca] disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-black shadow-[0_0_20px_rgba(0,157,176,0.35)] transition cursor-pointer"
                        >
                            {loading ? "Creating Event..." : "Create & Configure Event"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}