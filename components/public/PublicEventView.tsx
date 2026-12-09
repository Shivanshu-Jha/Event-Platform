"use client";

import { useState, FormEvent } from "react";
import {
    Calendar,
    Clock,
    MapPin,
    CheckCircle2,
    Ticket,
    Mail,
    User,
    Sparkles,
} from "lucide-react";
import { IFormField, ILandingPageConfig, ITicketCategory } from "@/types";
import BrandLogo from "@/components/layout/BrandLogo";

export interface PublicEventData {
    _id: string;
    slug: string;
    title: string;
    description: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    mode: string;
    venueOrLink: string;
    organizerName: string;
    contactEmail: string;
    contactPhone: string;
    bannerUrl: string;
    logoUrl: string;
    status: string;
    registrationStart: string | null;
    registrationEnd: string | null;
    maxCapacity: number;
    registeredCount: number;
    landingPage: ILandingPageConfig;
    formFields: IFormField[];
    ticketCategories: ITicketCategory[];
}

interface ConfirmationResult {
    registrationCode: string;
    participantName: string;
    participantEmail: string;
    ticketCategoryName: string;
    emailSent: boolean;
}

export default function PublicEventView({ event }: { event: PublicEventData }) {
    const availableTiers = (event.ticketCategories || []).filter(
        (t) => t.quantity - (t.soldCount || 0) > 0
    );

    const [selectedTierId, setSelectedTierId] = useState<string>(
        availableTiers[0]?.id || event.ticketCategories[0]?.id || ""
    );
    const [responses, setResponses] = useState<Record<string, unknown>>({});
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);

    const now = new Date();
    const beforeWindow = event.registrationStart ? now < new Date(event.registrationStart) : false;
    const afterWindow = event.registrationEnd ? now > new Date(event.registrationEnd) : false;
    const remainingSeats = Math.max(0, event.maxCapacity - event.registeredCount);
    const registrationClosed =
        event.status !== "published" || beforeWindow || afterWindow || remainingSeats === 0;

    function setFieldValue(name: string, val: unknown) {
        setResponses((prev) => ({ ...prev, [name]: val }));
    }

    function toggleCheckboxOption(fieldName: string, option: string) {
        const current = Array.isArray(responses[fieldName]) ? (responses[fieldName] as string[]) : [];
        const exists = current.includes(option);
        const next = exists ? current.filter((item) => item !== option) : [...current, option];
        setFieldValue(fieldName, next);
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const res = await fetch(`/api/events/${event._id}/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ticketCategoryId: selectedTierId,
                    responses,
                }),
            });

            const data = await res.json();
            if (!res.ok || !data.success) {
                setError(data.error || "Could not complete registration");
                setSubmitting(false);
                return;
            }

            setConfirmation({
                registrationCode: data.data.registration.registrationCode,
                participantName: data.data.registration.participantName,
                participantEmail: data.data.registration.participantEmail,
                ticketCategoryName: data.data.registration.ticketCategoryName,
                emailSent: Boolean(data.data.emailDelivery?.sent),
            });
            setSubmitting(false);
        } catch {
            setError("Network error. Please try again.");
            setSubmitting(false);
        }
    }

    const accent = event.landingPage?.primaryColor || "#009db0";
    const visibleSections = [...(event.landingPage?.sections || [])]
        .filter((s) => s.visible)
        .sort((a, b) => a.order - b.order);

    return (
        <div className="min-h-screen bg-black text-white">
            {/* Top Bar */}
            <header className="border-b border-zinc-800 bg-black/95 sticky top-0 z-20 backdrop-blur-md">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                    <BrandLogo size="md" href="/" subtitle="Official Event Pass" />
                    <span
                        className="rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-black"
                        style={{ backgroundColor: accent }}
                    >
                        {event.category}
                    </span>
                </div>
            </header>

            {/* Banner */}
            {event.bannerUrl && (
                <div className="w-full h-56 sm:h-80 border-b border-zinc-800 bg-zinc-950 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={event.bannerUrl}
                        alt={event.title}
                        className="w-full h-full object-cover"
                    />
                </div>
            )}

            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column: Landing Page Content */}
                <div className="lg:col-span-7 space-y-8">
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-8 space-y-4">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Hosted by {event.organizerName}</span>
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
                            {event.landingPage?.heroTitle || event.title}
                        </h1>

                        <p className="text-base text-zinc-300 leading-relaxed">
                            {event.landingPage?.heroSubtitle || event.description}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-zinc-800 text-xs text-zinc-300">
                            <div className="rounded-xl border border-zinc-800 bg-black p-3">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#009db0]">
                                    <Calendar className="w-3.5 h-3.5" />
                                    Date
                                </span>
                                <p className="text-white font-medium mt-1">{event.date}</p>
                            </div>

                            <div className="rounded-xl border border-zinc-800 bg-black p-3">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#009db0]">
                                    <Clock className="w-3.5 h-3.5" />
                                    Time
                                </span>
                                <p className="text-white font-medium mt-1">
                                    {event.startTime} – {event.endTime}
                                </p>
                            </div>

                            <div className="rounded-xl border border-zinc-800 bg-black p-3">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#009db0]">
                                    <MapPin className="w-3.5 h-3.5" />
                                    {event.mode.toUpperCase()}
                                </span>
                                <p className="text-white font-medium mt-1 break-words">{event.venueOrLink}</p>
                            </div>
                        </div>

                        {(event.landingPage?.highlights || []).length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-2">
                                {event.landingPage.highlights.map((hl, i) => (
                                    <span
                                        key={i}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-black px-3 py-1 text-xs text-white"
                                    >
                                        <CheckCircle2 className="w-3.5 h-3.5 text-[#009db0]" />
                                        {hl}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Dynamic Landing Page Sections */}
                    {visibleSections.map((sec, idx) => (
                        <section
                            key={sec.id}
                            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-2"
                        >
                            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#009db0]">
                                0{idx + 1} / {sec.type}
                            </p>
                            <h2 className="text-xl font-bold text-white">{sec.title}</h2>
                            <p className="text-sm text-zinc-300 whitespace-pre-line leading-relaxed">
                                {sec.content}
                            </p>
                        </section>
                    ))}
                </div>

                {/* Right Column: Ticket & Registration Card */}
                <div className="lg:col-span-5">
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-7 sticky top-24 space-y-6">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                                Free Event Registration
                            </p>
                            <h2 className="text-2xl font-bold text-white mt-1">Reserve Your Spot</h2>
                            <p className="text-xs text-zinc-400 mt-1">
                                {remainingSeats} of {event.maxCapacity} total seats available
                            </p>
                        </div>

                        {confirmation ? (
                            <div className="rounded-2xl border border-[#009db0]/60 bg-black p-6 space-y-4">
                                <div className="flex items-center gap-2 text-[#009db0]">
                                    <CheckCircle2 className="w-6 h-6" />
                                    <span className="font-bold text-lg text-white">Registration Confirmed</span>
                                </div>

                                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-zinc-400">Registration ID</span>
                                        <span className="font-mono font-bold text-[#009db0]">
                                            {confirmation.registrationCode}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-zinc-400">Attendee</span>
                                        <span className="font-medium text-white">{confirmation.participantName}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-zinc-400">Ticket Tier</span>
                                        <span className="font-medium text-white">
                                            {confirmation.ticketCategoryName} (Free)
                                        </span>
                                    </div>
                                </div>

                                <p className="text-xs text-zinc-400">
                                    {confirmation.emailSent
                                        ? `A confirmation pass was sent to ${confirmation.participantEmail}.`
                                        : `Save your Registration ID (${confirmation.registrationCode}) for event check-in.`}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setConfirmation(null);
                                        setResponses({});
                                    }}
                                    className="w-full rounded-full border border-zinc-700 bg-zinc-950 hover:border-[#009db0] py-2.5 text-xs font-semibold text-white transition cursor-pointer"
                                >
                                    Register Another Attendee
                                </button>
                            </div>
                        ) : registrationClosed ? (
                            <div className="rounded-xl border border-zinc-800 bg-black p-6 text-center space-y-2">
                                <p className="text-sm font-semibold text-white">
                                    {remainingSeats === 0
                                        ? "Event Capacity Reached"
                                        : beforeWindow
                                            ? "Registration Opens Soon"
                                            : "Registration Closed"}
                                </p>
                                <p className="text-xs text-zinc-400">
                                    Contact {event.organizerName} at {event.contactEmail} for assistance.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {error && (
                                    <div className="rounded-xl bg-red-950/70 border border-red-700 px-4 py-3 text-xs text-red-200">
                                        {error}
                                    </div>
                                )}

                                {/* Ticket Category Selector */}
                                <div className="space-y-2">
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                        Select Ticket Category *
                                    </label>
                                    <div className="space-y-2">
                                        {event.ticketCategories.map((tier) => {
                                            const left = Math.max(0, tier.quantity - (tier.soldCount || 0));
                                            const soldOut = left === 0;
                                            const active = selectedTierId === tier.id;

                                            return (
                                                <button
                                                    key={tier.id}
                                                    type="button"
                                                    disabled={soldOut}
                                                    onClick={() => setSelectedTierId(tier.id)}
                                                    className={`w-full text-left rounded-xl border p-3.5 transition flex items-center justify-between gap-3 ${soldOut
                                                        ? "border-zinc-900 bg-black opacity-45 cursor-not-allowed"
                                                        : active
                                                            ? "border-[#009db0] bg-[#009db0]/10 cursor-pointer"
                                                            : "border-zinc-800 bg-black hover:border-zinc-700 cursor-pointer"
                                                        }`}
                                                >
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <Ticket className="w-4 h-4 text-[#009db0]" />
                                                            <span className="text-sm font-bold text-white">{tier.name}</span>
                                                            <span className="rounded-full bg-zinc-900 border border-zinc-700 px-2 py-0.5 text-[10px] font-semibold text-[#009db0]">
                                                                FREE
                                                            </span>
                                                        </div>
                                                        {tier.description && (
                                                            <p className="text-xs text-zinc-400 mt-1">{tier.description}</p>
                                                        )}
                                                    </div>

                                                    <span className="text-xs font-semibold text-white shrink-0">
                                                        {soldOut ? "Sold Out" : `${left} left`}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Dynamic Custom Form Fields */}
                                <div className="space-y-4 pt-2 border-t border-zinc-800">
                                    {event.formFields.map((field) => {
                                        const val = responses[field.name];
                                        const inputClass =
                                            "w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30";

                                        return (
                                            <div key={field.id}>
                                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                                    {field.label} {field.required ? "*" : ""}
                                                </label>

                                                {field.type === "long_text" && (
                                                    <textarea
                                                        rows={3}
                                                        required={field.required}
                                                        value={typeof val === "string" ? val : ""}
                                                        onChange={(e) => setFieldValue(field.name, e.target.value)}
                                                        placeholder={field.placeholder}
                                                        className={inputClass}
                                                    />
                                                )}

                                                {field.type === "dropdown" && (
                                                    <select
                                                        required={field.required}
                                                        value={typeof val === "string" ? val : ""}
                                                        onChange={(e) => setFieldValue(field.name, e.target.value)}
                                                        className={inputClass}
                                                    >
                                                        <option value="">Select an option...</option>
                                                        {(field.options || []).map((opt) => (
                                                            <option key={opt} value={opt}>
                                                                {opt}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}

                                                {field.type === "radio" && (
                                                    <div className="space-y-2">
                                                        {(field.options || []).map((opt) => (
                                                            <label
                                                                key={opt}
                                                                className="flex items-center gap-2.5 text-sm text-white cursor-pointer"
                                                            >
                                                                <input
                                                                    type="radio"
                                                                    name={field.name}
                                                                    required={field.required}
                                                                    checked={val === opt}
                                                                    onChange={() => setFieldValue(field.name, opt)}
                                                                    className="accent-[#009db0]"
                                                                />
                                                                {opt}
                                                            </label>
                                                        ))}
                                                    </div>
                                                )}

                                                {field.type === "checkbox" &&
                                                    (field.options && field.options.length > 0 ? (
                                                        <div className="space-y-2">
                                                            {field.options.map((opt) => {
                                                                const checkedList = Array.isArray(val) ? (val as string[]) : [];
                                                                return (
                                                                    <label
                                                                        key={opt}
                                                                        className="flex items-center gap-2.5 text-sm text-white cursor-pointer"
                                                                    >
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={checkedList.includes(opt)}
                                                                            onChange={() => toggleCheckboxOption(field.name, opt)}
                                                                            className="accent-[#009db0]"
                                                                        />
                                                                        {opt}
                                                                    </label>
                                                                );
                                                            })}
                                                        </div>
                                                    ) : (
                                                        <label className="flex items-center gap-2.5 text-sm text-white cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                required={field.required}
                                                                checked={Boolean(val)}
                                                                onChange={(e) => setFieldValue(field.name, e.target.checked)}
                                                                className="accent-[#009db0]"
                                                            />
                                                            {field.placeholder || field.label}
                                                        </label>
                                                    ))}

                                                {field.type !== "long_text" &&
                                                    field.type !== "dropdown" &&
                                                    field.type !== "radio" &&
                                                    field.type !== "checkbox" && (
                                                        <input
                                                            type={
                                                                field.type === "email"
                                                                    ? "email"
                                                                    : field.type === "phone"
                                                                        ? "tel"
                                                                        : field.type === "number"
                                                                            ? "number"
                                                                            : field.type === "date"
                                                                                ? "date"
                                                                                : "text"
                                                            }
                                                            required={field.required}
                                                            value={
                                                                typeof val === "string" || typeof val === "number" ? String(val) : ""
                                                            }
                                                            onChange={(e) => setFieldValue(field.name, e.target.value)}
                                                            placeholder={field.placeholder}
                                                            className={inputClass}
                                                        />
                                                    )}
                                            </div>
                                        );
                                    })}
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full rounded-full bg-[#009db0] hover:bg-[#00b4ca] disabled:opacity-60 py-3 text-sm font-semibold text-black shadow-[0_0_20px_rgba(0,157,176,0.35)] transition cursor-pointer"
                                >
                                    {submitting ? "Confirming Registration..." : "Complete Free Registration"}
                                </button>
                            </form>
                        )}

                        <div className="pt-4 border-t border-zinc-800 text-xs text-zinc-400 space-y-1">
                            <p className="inline-flex items-center gap-1.5 text-zinc-300">
                                <User className="w-3.5 h-3.5 text-[#009db0]" />
                                Organizer: {event.organizerName}
                            </p>
                            <p className="inline-flex items-center gap-1.5 text-zinc-300 block">
                                <Mail className="w-3.5 h-3.5 text-[#009db0]" />
                                {event.contactEmail}
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}