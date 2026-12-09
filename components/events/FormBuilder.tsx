"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { FieldType, IFormField } from "@/types";

interface FormBuilderProps {
    fields: IFormField[];
    onChange: (fields: IFormField[]) => void;
}

const FIELD_TYPES: { value: FieldType; label: string }[] = [
    { value: "short_text", label: "Short Text" },
    { value: "long_text", label: "Long Text" },
    { value: "email", label: "Email" },
    { value: "phone", label: "Phone" },
    { value: "number", label: "Number" },
    { value: "dropdown", label: "Dropdown" },
    { value: "radio", label: "Radio Choice" },
    { value: "checkbox", label: "Checkbox Group" },
    { value: "date", label: "Date" },
];

const QUICK_PRESETS: { label: string; type: FieldType; options?: string[] }[] = [
    { label: "College / University", type: "short_text" },
    { label: "Course / Branch", type: "short_text" },
    { label: "Year of Study", type: "dropdown", options: ["1st Year", "2nd Year", "3rd Year", "4th Year", "Graduated"] },
    { label: "Company", type: "short_text" },
    { label: "Designation", type: "short_text" },
    { label: "Age", type: "number" },
    { label: "Gender", type: "radio", options: ["Male", "Female", "Non-binary", "Prefer not to say"] },
    { label: "Address", type: "long_text" },
];

function toFieldName(label: string): string {
    return (
        label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_|_$/g, "") || `field_${Date.now()}`
    );
}

export default function FormBuilder({ fields, onChange }: FormBuilderProps) {
    const [label, setLabel] = useState("");
    const [type, setType] = useState<FieldType>("short_text");
    const [required, setRequired] = useState(false);
    const [placeholder, setPlaceholder] = useState("");
    const [optionsText, setOptionsText] = useState("");

    const needsOptions = type === "dropdown" || type === "radio" || type === "checkbox";

    function handleAddField() {
        const trimmedLabel = label.trim();
        if (!trimmedLabel) return;

        const parsedOptions = needsOptions
            ? optionsText
                .split(",")
                .map((o) => o.trim())
                .filter(Boolean)
            : [];

        if (needsOptions && parsedOptions.length === 0) return;

        const newField: IFormField = {
            id: crypto.randomUUID(),
            label: trimmedLabel,
            name: `${toFieldName(trimmedLabel)}_${Math.random().toString(36).slice(2, 5)}`,
            type,
            required,
            placeholder: placeholder.trim(),
            options: parsedOptions,
        };

        onChange([...fields, newField]);
        setLabel("");
        setPlaceholder("");
        setOptionsText("");
        setRequired(false);
    }

    function addPreset(preset: (typeof QUICK_PRESETS)[number]) {
        onChange([
            ...fields,
            {
                id: crypto.randomUUID(),
                label: preset.label,
                name: `${toFieldName(preset.label)}_${Math.random().toString(36).slice(2, 5)}`,
                type: preset.type,
                required: false,
                placeholder: `Enter ${preset.label.toLowerCase()}`,
                options: preset.options || [],
            },
        ]);
    }

    function removeField(id: string) {
        onChange(fields.filter((f) => f.id !== id));
    }

    function toggleRequired(id: string) {
        onChange(fields.map((f) => (f.id === id ? { ...f, required: !f.required } : f)));
    }

    return (
        <div className="space-y-6">
            {/* Quick Presets */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#009db0]">
                    Quick Add Common Fields
                </p>
                <div className="flex flex-wrap gap-2">
                    {QUICK_PRESETS.map((preset) => (
                        <button
                            key={preset.label}
                            type="button"
                            onClick={() => addPreset(preset)}
                            className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-black hover:border-[#009db0] px-3 py-1.5 text-xs font-medium text-white transition cursor-pointer"
                        >
                            <Plus className="w-3 h-3 text-[#009db0]" />
                            {preset.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Add Custom Field */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#009db0] border-b border-zinc-800 pb-2">
                    Add Custom Registration Field
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Field Label *
                        </label>
                        <input
                            type="text"
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            placeholder="e.g., GitHub Profile URL"
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Field Type *
                        </label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value as FieldType)}
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2 text-sm text-white focus:outline-none"
                        >
                            {FIELD_TYPES.map((ft) => (
                                <option key={ft.value} value={ft.value}>
                                    {ft.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Placeholder (Optional)
                        </label>
                        <input
                            type="text"
                            value={placeholder}
                            onChange={(e) => setPlaceholder(e.target.value)}
                            placeholder="Hint text for participant"
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                        />
                    </div>
                </div>

                {needsOptions && (
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Options (Comma-separated) *
                        </label>
                        <input
                            type="text"
                            value={optionsText}
                            onChange={(e) => setOptionsText(e.target.value)}
                            placeholder="Option 1, Option 2, Option 3"
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                        />
                    </div>
                )}

                <div className="flex items-center justify-between pt-1">
                    <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer">
                        <input
                            type="checkbox"
                            checked={required}
                            onChange={(e) => setRequired(e.target.checked)}
                            className="accent-[#009db0] w-4 h-4"
                        />
                        Mandatory field
                    </label>

                    <button
                        type="button"
                        onClick={handleAddField}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-5 py-2 text-xs font-semibold text-black transition cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add Field to Form
                    </button>
                </div>
            </div>

            {/* Active Form Fields List */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#009db0] border-b border-zinc-800 pb-2">
                    Active Registration Form ({fields.length} fields)
                </h3>

                {fields.length === 0 ? (
                    <p className="text-sm text-zinc-400 text-center py-6">
                        No fields configured. Add at least one field so participants can register.
                    </p>
                ) : (
                    <div className="divide-y divide-zinc-800">
                        {fields.map((field, index) => (
                            <div
                                key={field.id}
                                className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-mono text-[#009db0]">0{index + 1}</span>
                                        <span className="text-sm font-semibold text-white">{field.label}</span>
                                        <span className="rounded-full bg-black border border-zinc-800 px-2.5 py-0.5 text-[11px] text-zinc-300">
                                            {field.type}
                                        </span>
                                        {field.required && (
                                            <span className="rounded-full bg-[#009db0]/15 border border-[#009db0]/40 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#009db0]">
                                                Required
                                            </span>
                                        )}
                                    </div>
                                    {field.options && field.options.length > 0 && (
                                        <p className="text-xs text-zinc-400 mt-1">
                                            Options: {field.options.join(" • ")}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => toggleRequired(field.id)}
                                        className="rounded-full border border-zinc-700 bg-black hover:border-[#009db0] px-3 py-1 text-xs text-white transition cursor-pointer"
                                    >
                                        {field.required ? "Make Optional" : "Make Mandatory"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => removeField(field.id)}
                                        className="p-1.5 rounded-lg border border-zinc-800 text-red-400 hover:border-red-500 cursor-pointer"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}