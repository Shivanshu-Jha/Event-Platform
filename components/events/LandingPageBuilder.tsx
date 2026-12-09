"use client";

import { useState } from "react";
import {
    ArrowUp,
    ArrowDown,
    Trash2,
    Plus,
    Eye,
    Sliders,
    Calendar,
    Clock,
    MapPin,
    CheckCircle2,
} from "lucide-react";
import { ILandingPageConfig, ILandingSection, LandingFontFamily, SectionType } from "@/types";

interface LandingPageBuilderProps {
    eventMeta: {
        title: string;
        category: string;
        date: string;
        startTime: string;
        endTime: string;
        mode: string;
        venueOrLink: string;
        organizerName: string;
    };
    bannerUrl: string;
    onBannerUrlChange: (url: string) => void;
    config: ILandingPageConfig;
    onChange: (updated: ILandingPageConfig) => void;
}

const SECTION_OPTIONS: { type: SectionType; defaultTitle: string; placeholder: string }[] = [
    { type: "about", defaultTitle: "About the Event", placeholder: "Share an overview of the event..." },
    { type: "schedule", defaultTitle: "Event Schedule", placeholder: "10:00 AM - Keynote\n11:30 AM - Workshop..." },
    { type: "speakers", defaultTitle: "Speakers & Guests", placeholder: "List featured speakers, roles, and topics..." },
    { type: "sponsors", defaultTitle: "Sponsors & Partners", placeholder: "Highlight event sponsors and community partners..." },
    { type: "venue", defaultTitle: "Venue Details", placeholder: "Directions, parking, or online access notes..." },
    { type: "faqs", defaultTitle: "Frequently Asked Questions", placeholder: "Q: Who can attend?\nA: Open to all students and professionals." },
    { type: "contact", defaultTitle: "Contact Information", placeholder: "Reach out to the organizing team at..." },
];

const FONT_CLASS_MAP: Record<LandingFontFamily, string> = {
    sans: "font-sans",
    serif: "font-serif",
    mono: "font-mono",
};

export default function LandingPageBuilder({
    eventMeta,
    bannerUrl,
    onBannerUrlChange,
    config,
    onChange,
}: LandingPageBuilderProps) {
    const [previewMode, setPreviewMode] = useState(false);
    const [newSectionType, setNewSectionType] = useState<SectionType>("schedule");
    const [highlightInput, setHighlightInput] = useState("");

    function updateField<K extends keyof ILandingPageConfig>(key: K, value: ILandingPageConfig[K]) {
        onChange({ ...config, [key]: value });
    }

    function addHighlight() {
        const trimmed = highlightInput.trim();
        if (!trimmed) return;
        updateField("highlights", [...(config.highlights || []), trimmed]);
        setHighlightInput("");
    }

    function removeHighlight(idx: number) {
        updateField(
            "highlights",
            config.highlights.filter((_, i) => i !== idx)
        );
    }

    function addSection() {
        const preset = SECTION_OPTIONS.find((s) => s.type === newSectionType) || SECTION_OPTIONS[0];
        const nextSection: ILandingSection = {
            id: crypto.randomUUID(),
            type: preset.type,
            title: preset.defaultTitle,
            content: "",
            order: config.sections.length,
            visible: true,
        };
        updateField("sections", [...config.sections, nextSection]);
    }

    function updateSection(id: string, patch: Partial<ILandingSection>) {
        const next = config.sections.map((s) => (s.id === id ? { ...s, ...patch } : s));
        updateField("sections", next);
    }

    function removeSection(id: string) {
        const next = config.sections
            .filter((s) => s.id !== id)
            .map((s, index) => ({ ...s, order: index }));
        updateField("sections", next);
    }

    function moveSection(index: number, direction: -1 | 1) {
        const target = index + direction;
        if (target < 0 || target >= config.sections.length) return;
        const copy = [...config.sections];
        const temp = copy[index];
        copy[index] = copy[target];
        copy[target] = temp;
        updateField(
            "sections",
            copy.map((s, idx) => ({ ...s, order: idx }))
        );
    }

    const accent = config.primaryColor || "#009db0";

    return (
        <div className="space-y-6">
            {/* Builder / Preview Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                        No-Code Page Studio
                    </p>
                    <p className="text-sm text-zinc-400">
                        Customize sections, branding, and layout, then preview before publishing.
                    </p>
                </div>

                <div className="inline-flex rounded-full border border-zinc-800 bg-black p-1 self-start">
                    <button
                        type="button"
                        onClick={() => setPreviewMode(false)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${!previewMode ? "bg-[#009db0] text-black" : "text-white hover:text-[#009db0]"
                            }`}
                    >
                        <Sliders className="w-3.5 h-3.5" />
                        Builder
                    </button>
                    <button
                        type="button"
                        onClick={() => setPreviewMode(true)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${previewMode ? "bg-[#009db0] text-black" : "text-white hover:text-[#009db0]"
                            }`}
                    >
                        <Eye className="w-3.5 h-3.5" />
                        Live Preview
                    </button>
                </div>
            </div>

            {previewMode ? (
                /* LIVE PREVIEW */
                <div
                    className={`rounded-2xl border border-zinc-800 bg-black overflow-hidden ${FONT_CLASS_MAP[config.fontFamily || "sans"]
                        }`}
                >
                    {bannerUrl && (
                        <div className="w-full h-56 sm:h-72 bg-zinc-900 overflow-hidden border-b border-zinc-800">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={bannerUrl}
                                alt={config.heroTitle || eventMeta.title}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}

                    <div className="p-6 sm:p-10 space-y-8">
                        <div className="space-y-4 border-b border-zinc-800 pb-8">
                            <span
                                className="inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-widest text-black"
                                style={{ backgroundColor: accent }}
                            >
                                {eventMeta.category}
                            </span>

                            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
                                {config.heroTitle || eventMeta.title}
                            </h1>

                            {config.heroSubtitle && (
                                <p className="text-base sm:text-lg text-zinc-300 max-w-3xl">
                                    {config.heroSubtitle}
                                </p>
                            )}

                            <div className="flex flex-wrap gap-4 pt-2 text-xs sm:text-sm text-zinc-300">
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4" style={{ color: accent }} />
                                    {eventMeta.date}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Clock className="w-4 h-4" style={{ color: accent }} />
                                    {eventMeta.startTime} – {eventMeta.endTime}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4" style={{ color: accent }} />
                                    {eventMeta.mode.toUpperCase()} &bull; {eventMeta.venueOrLink}
                                </span>
                            </div>

                            {config.highlights?.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-3">
                                    {config.highlights.map((item, i) => (
                                        <span
                                            key={i}
                                            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-white"
                                        >
                                            <CheckCircle2 className="w-3.5 h-3.5" style={{ color: accent }} />
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="space-y-6">
                            {config.sections
                                .filter((s) => s.visible)
                                .map((sec, idx) => (
                                    <div
                                        key={sec.id}
                                        className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-2"
                                    >
                                        <p
                                            className="text-[11px] font-semibold uppercase tracking-widest"
                                            style={{ color: accent }}
                                        >
                                            0{idx + 1} / {sec.type}
                                        </p>
                                        <h2 className="text-xl font-bold text-white">{sec.title}</h2>
                                        <p className="text-sm text-zinc-300 whitespace-pre-line leading-relaxed">
                                            {sec.content || "Section content will appear here."}
                                        </p>
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>
            ) : (
                /* BUILDER EDITOR */
                <div className="space-y-6">
                    {/* Hero & Appearance */}
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-[#009db0] border-b border-zinc-800 pb-2">
                            01 / Hero Content &amp; Appearance
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Page Headline *
                                </label>
                                <input
                                    type="text"
                                    value={config.heroTitle}
                                    onChange={(e) => updateField("heroTitle", e.target.value)}
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Custom Banner Image URL
                                </label>
                                <input
                                    type="url"
                                    value={bannerUrl}
                                    onChange={(e) => onBannerUrlChange(e.target.value)}
                                    placeholder="https://images.unsplash.com/..."
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Hero Subtitle / Tagline
                            </label>
                            <textarea
                                rows={2}
                                value={config.heroSubtitle}
                                onChange={(e) => updateField("heroSubtitle", e.target.value)}
                                className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Brand Accent Color
                                </label>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="color"
                                        value={config.primaryColor || "#009db0"}
                                        onChange={(e) => updateField("primaryColor", e.target.value)}
                                        className="h-10 w-14 rounded-lg border border-zinc-800 bg-black cursor-pointer"
                                    />
                                    <input
                                        type="text"
                                        value={config.primaryColor || "#009db0"}
                                        onChange={(e) => updateField("primaryColor", e.target.value)}
                                        className="flex-1 rounded-xl border border-zinc-800 bg-black px-3.5 py-2 text-sm font-mono text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                    Typography Style
                                </label>
                                <select
                                    value={config.fontFamily || "sans"}
                                    onChange={(e) => updateField("fontFamily", e.target.value as LandingFontFamily)}
                                    className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                                >
                                    <option value="sans">Modern Geometric Sans</option>
                                    <option value="serif">Editorial Serif</option>
                                    <option value="mono">Technical Monospace</option>
                                </select>
                            </div>
                        </div>

                        {/* Event Highlights */}
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                                Event Highlights
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={highlightInput}
                                    onChange={(e) => setHighlightInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            addHighlight();
                                        }
                                    }}
                                    placeholder="e.g., Hands-on AI Workshops"
                                    className="flex-1 rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={addHighlight}
                                    className="rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-4 py-2 text-xs font-semibold text-black transition cursor-pointer"
                                >
                                    Add
                                </button>
                            </div>

                            {config.highlights?.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {config.highlights.map((item, idx) => (
                                        <span
                                            key={idx}
                                            className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-black px-3 py-1 text-xs text-white"
                                        >
                                            {item}
                                            <button
                                                type="button"
                                                onClick={() => removeHighlight(idx)}
                                                className="text-zinc-400 hover:text-red-400 cursor-pointer"
                                            >
                                                &times;
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Page Sections */}
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
                            <div>
                                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                                    02 / Page Sections (Add, Remove &amp; Reorder)
                                </h3>
                            </div>

                            <div className="flex items-center gap-2">
                                <select
                                    value={newSectionType}
                                    onChange={(e) => setNewSectionType(e.target.value as SectionType)}
                                    className="rounded-full border border-zinc-700 bg-black px-3.5 py-1.5 text-xs text-white focus:outline-none"
                                >
                                    {SECTION_OPTIONS.map((opt) => (
                                        <option key={opt.type} value={opt.type}>
                                            {opt.defaultTitle}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={addSection}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-3.5 py-1.5 text-xs font-semibold text-black transition cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    Add Section
                                </button>
                            </div>
                        </div>

                        {config.sections.length === 0 ? (
                            <p className="text-sm text-zinc-400 text-center py-6">
                                No sections added yet. Choose a section type above to start building.
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {config.sections.map((section, index) => {
                                    const preset = SECTION_OPTIONS.find((s) => s.type === section.type);
                                    return (
                                        <div
                                            key={section.id}
                                            className="rounded-xl border border-zinc-800 bg-black p-4 space-y-3"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#009db0]">
                                                    0{index + 1} &bull; {section.type}
                                                </span>

                                                <div className="flex items-center gap-1.5">
                                                    <label className="inline-flex items-center gap-1.5 text-xs text-zinc-400 mr-2 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={section.visible}
                                                            onChange={(e) =>
                                                                updateSection(section.id, { visible: e.target.checked })
                                                            }
                                                            className="accent-[#009db0]"
                                                        />
                                                        Visible
                                                    </label>
                                                    <button
                                                        type="button"
                                                        disabled={index === 0}
                                                        onClick={() => moveSection(index, -1)}
                                                        title="Move up"
                                                        className="p-1.5 rounded-lg border border-zinc-800 text-white hover:border-[#009db0] disabled:opacity-30 cursor-pointer"
                                                    >
                                                        <ArrowUp className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={index === config.sections.length - 1}
                                                        onClick={() => moveSection(index, 1)}
                                                        title="Move down"
                                                        className="p-1.5 rounded-lg border border-zinc-800 text-white hover:border-[#009db0] disabled:opacity-30 cursor-pointer"
                                                    >
                                                        <ArrowDown className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSection(section.id)}
                                                        title="Remove section"
                                                        className="p-1.5 rounded-lg border border-zinc-800 text-red-400 hover:border-red-500 cursor-pointer"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>

                                            <input
                                                type="text"
                                                value={section.title}
                                                onChange={(e) => updateSection(section.id, { title: e.target.value })}
                                                placeholder="Section heading"
                                                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 focus:border-[#009db0] px-3 py-2 text-sm font-semibold text-white focus:outline-none"
                                            />

                                            <textarea
                                                rows={3}
                                                value={section.content}
                                                onChange={(e) => updateSection(section.id, { content: e.target.value })}
                                                placeholder={preset?.placeholder || "Enter section details..."}
                                                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 focus:border-[#009db0] px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}