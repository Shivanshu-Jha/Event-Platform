"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    Save,
    Globe,
    ExternalLink,
    Copy,
    Check,
    Trash2,
} from "lucide-react";
import {
    EventMode,
    EventStatus,
    IFormField,
    ILandingPageConfig,
    ITicketCategory,
} from "@/types";
import LandingPageBuilder from "@/components/events/LandingPageBuilder";
import FormBuilder from "@/components/events/FormBuilder";
import TicketBuilder from "@/components/events/TicketBuilder";

export interface SerializedEvent {
    _id: string;
    slug: string;
    title: string;
    description: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    mode: EventMode;
    venueOrLink: string;
    organizerName: string;
    contactEmail: string;
    contactPhone: string;
    bannerUrl: string;
    logoUrl: string;
    status: EventStatus;
    registrationStart: string;
    registrationEnd: string;
    maxCapacity: number;
    landingPage: ILandingPageConfig;
    formFields: IFormField[];
    ticketCategories: ITicketCategory[];
}

interface EventWorkspaceProps {
    initialEvent: SerializedEvent;
    children?: React.ReactNode; // Slot for Part 5 Participants Roster tab
}

type TabKey = "landing" | "form" | "tickets" | "settings" | "participants";

export default function EventWorkspace({ initialEvent, children }: EventWorkspaceProps) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TabKey>("landing");

    const [title, setTitle] = useState(initialEvent.title);
    const [description, setDescription] = useState(initialEvent.description);
    const [category, setCategory] = useState(initialEvent.category);
    const [date, setDate] = useState(initialEvent.date);
    const [startTime, setStartTime] = useState(initialEvent.startTime);
    const [endTime, setEndTime] = useState(initialEvent.endTime);
    const [mode, setMode] = useState<EventMode>(initialEvent.mode);
    const [venueOrLink, setVenueOrLink] = useState(initialEvent.venueOrLink);
    const [organizerName, setOrganizerName] = useState(initialEvent.organizerName);
    const [contactEmail, setContactEmail] = useState(initialEvent.contactEmail);
    const [contactPhone, setContactPhone] = useState(initialEvent.contactPhone);
    const [bannerUrl, setBannerUrl] = useState(initialEvent.bannerUrl);
    const [logoUrl, setLogoUrl] = useState(initialEvent.logoUrl);
    const [status, setStatus] = useState<EventStatus>(initialEvent.status);
    const [registrationStart, setRegistrationStart] = useState(initialEvent.registrationStart);
    const [registrationEnd, setRegistrationEnd] = useState(initialEvent.registrationEnd);
    const [maxCapacity, setMaxCapacity] = useState(initialEvent.maxCapacity);
    const [landingPage, setLandingPage] = useState<ILandingPageConfig>(initialEvent.landingPage);
    const [formFields, setFormFields] = useState<IFormField[]>(initialEvent.formFields);
    const [ticketCategories, setTicketCategories] = useState<ITicketCategory[]>(
        initialEvent.ticketCategories
    );

    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
    const [copied, setCopied] = useState(false);

    const publicPath = `/event/${initialEvent.slug}`;

    async function saveChanges(nextStatus?: EventStatus) {
        setSaving(true);
        setFeedback(null);

        const targetStatus = nextStatus ?? status;

        try {
            const res = await fetch(`/api/events/${initialEvent._id}`, {
                method: "PATCH",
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
                    status: targetStatus,
                    registrationStart: registrationStart || null,
                    registrationEnd: registrationEnd || null,
                    maxCapacity: Number(maxCapacity),
                    landingPage,
                    formFields,
                    ticketCategories,
                }),
            });

            const data = await res.json();
            if (!res.ok || !data.success) {
                setFeedback({ type: "err", text: data.error || "Failed to save changes" });
                setSaving(false);
                return;
            }

            setStatus(targetStatus);
            setFeedback({
                type: "ok",
                text: nextStatus
                    ? `Event status updated to ${nextStatus.toUpperCase()}.`
                    : "All changes saved.",
            });
            setSaving(false);
            router.refresh();
        } catch {
            setFeedback({ type: "err", text: "Network error while saving." });
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!confirm("Delete this event and all its registrations permanently?")) return;
        const res = await fetch(`/api/events/${initialEvent._id}`, { method: "DELETE" });
        if (res.ok) {
            router.push("/dashboard");
            router.refresh();
        }
    }

    function copyPublicUrl() {
        const fullUrl = `${window.location.origin}${publicPath}`;
        navigator.clipboard.writeText(fullUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    const tabs: { key: TabKey; label: string }[] = [
        { key: "landing", label: "01 / Landing Page" },
        { key: "form", label: "02 / Registration Form" },
        { key: "tickets", label: "03 / Tickets & Capacity" },
        { key: "settings", label: "04 / Event Details" },
        ...(children ? [{ key: "participants" as TabKey, label: "05 / Participants" }] : []),
    ];

    return (
        <div className="space-y-6">
            <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-[#009db0]"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Dashboard
            </Link>

            {/* Top Event Control Header */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
                            <span className="rounded-full border border-[#009db0]/50 bg-[#009db0]/15 px-3 py-0.5 text-xs font-semibold uppercase text-[#009db0]">
                                {status}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-zinc-400">
                            <Globe className="w-3.5 h-3.5 text-[#009db0]" />
                            <span className="font-mono text-zinc-300">{publicPath}</span>
                            <button
                                type="button"
                                onClick={copyPublicUrl}
                                className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-black hover:border-[#009db0] px-2.5 py-0.5 text-[11px] text-white cursor-pointer"
                            >
                                {copied ? <Check className="w-3 h-3 text-[#009db0]" /> : <Copy className="w-3 h-3" />}
                                {copied ? "Copied" : "Copy Link"}
                            </button>
                            {status === "published" && (
                                <Link
                                    href={publicPath}
                                    target="_blank"
                                    className="inline-flex items-center gap-1 text-[#009db0] hover:underline font-medium"
                                >
                                    Open Public Page
                                    <ExternalLink className="w-3 h-3" />
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {status !== "published" ? (
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => saveChanges("published")}
                                className="rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-4 py-2 text-xs font-semibold text-black shadow-[0_0_16px_rgba(0,157,176,0.35)] transition cursor-pointer"
                            >
                                Publish Event
                            </button>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => saveChanges("closed")}
                                    className="rounded-full border border-zinc-700 bg-black hover:border-amber-400 px-3.5 py-2 text-xs font-medium text-white transition cursor-pointer"
                                >
                                    Close Registrations
                                </button>
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => saveChanges("unpublished")}
                                    className="rounded-full border border-zinc-700 bg-black hover:border-white px-3.5 py-2 text-xs font-medium text-white transition cursor-pointer"
                                >
                                    Unpublish
                                </button>
                            </>
                        )}

                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => saveChanges()}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-zinc-200 px-4 py-2 text-xs font-semibold text-black transition cursor-pointer"
                        >
                            <Save className="w-3.5 h-3.5" />
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </div>

                {feedback && (
                    <div
                        className={`rounded-xl px-4 py-2.5 text-xs font-medium border ${feedback.type === "ok"
                                ? "bg-[#009db0]/15 border-[#009db0]/50 text-white"
                                : "bg-red-950/70 border-red-700 text-red-200"
                            }`}
                    >
                        {feedback.text}
                    </div>
                )}

                {/* Navigation Tabs */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${activeTab === tab.key
                                    ? "bg-[#009db0] text-black"
                                    : "border border-zinc-800 bg-black text-zinc-300 hover:border-[#009db0] hover:text-white"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Active Tab Content */}
            {activeTab === "landing" && (
                <LandingPageBuilder
                    eventMeta={{
                        title,
                        category,
                        date,
                        startTime,
                        endTime,
                        mode,
                        venueOrLink,
                        organizerName,
                    }}
                    bannerUrl={bannerUrl}
                    onBannerUrlChange={setBannerUrl}
                    config={landingPage}
                    onChange={setLandingPage}
                />
            )}

            {activeTab === "form" && (
                <FormBuilder fields={formFields} onChange={setFormFields} />
            )}

            {activeTab === "tickets" && (
                <TicketBuilder
                    maxCapacity={maxCapacity}
                    onMaxCapacityChange={setMaxCapacity}
                    registrationStart={registrationStart}
                    onRegistrationStartChange={setRegistrationStart}
                    registrationEnd={registrationEnd}
                    onRegistrationEndChange={setRegistrationEnd}
                    categories={ticketCategories}
                    onCategoriesChange={setTicketCategories}
                />
            )}

            {activeTab === "settings" && (
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-[#009db0] border-b border-zinc-800 pb-2">
                        Core Event Information
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Event Name *
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Category *
                            </label>
                            <input
                                type="text"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Description *
                        </label>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Date
                            </label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Start Time
                            </label>
                            <input
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                End Time
                            </label>
                            <input
                                type="time"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Mode
                            </label>
                            <select
                                value={mode}
                                onChange={(e) => setMode(e.target.value as EventMode)}
                                className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
                            >
                                <option value="offline">Offline</option>
                                <option value="online">Online</option>
                                <option value="hybrid">Hybrid</option>
                            </select>
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Venue / Stream Link
                            </label>
                            <input
                                type="text"
                                value={venueOrLink}
                                onChange={(e) => setVenueOrLink(e.target.value)}
                                className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Organizer Name
                            </label>
                            <input
                                type="text"
                                value={organizerName}
                                onChange={(e) => setOrganizerName(e.target.value)}
                                className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Contact Email
                            </label>
                            <input
                                type="email"
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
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
                                className="w-full rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm text-white"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={handleDelete}
                            className="inline-flex items-center gap-1.5 rounded-full border border-red-800 bg-red-950/50 hover:bg-red-900/60 px-4 py-2 text-xs font-semibold text-red-300 transition cursor-pointer"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Event Permanently
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => saveChanges()}
                            className="rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-5 py-2 text-xs font-semibold text-black transition cursor-pointer"
                        >
                            Save Details
                        </button>
                    </div>
                </div>
            )}

            {activeTab === "participants" && children}
        </div>
    );
}