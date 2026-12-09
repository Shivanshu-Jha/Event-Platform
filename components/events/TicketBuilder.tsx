"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ITicketCategory } from "@/types";

interface TicketBuilderProps {
    maxCapacity: number;
    onMaxCapacityChange: (cap: number) => void;
    registrationStart: string;
    onRegistrationStartChange: (val: string) => void;
    registrationEnd: string;
    onRegistrationEndChange: (val: string) => void;
    categories: ITicketCategory[];
    onCategoriesChange: (categories: ITicketCategory[]) => void;
}

export default function TicketBuilder({
    maxCapacity,
    onMaxCapacityChange,
    registrationStart,
    onRegistrationStartChange,
    registrationEnd,
    onRegistrationEndChange,
    categories,
    onCategoriesChange,
}: TicketBuilderProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [quantity, setQuantity] = useState(50);

    function handleAddCategory() {
        const trimmed = name.trim();
        if (!trimmed || quantity < 1) return;

        onCategoriesChange([
            ...categories,
            {
                id: crypto.randomUUID(),
                name: trimmed,
                description: description.trim(),
                quantity: Number(quantity),
                soldCount: 0,
            },
        ]);

        setName("");
        setDescription("");
        setQuantity(50);
    }

    function updateCategory(id: string, patch: Partial<ITicketCategory>) {
        onCategoriesChange(
            categories.map((cat) => (cat.id === id ? { ...cat, ...patch } : cat))
        );
    }

    function removeCategory(id: string) {
        onCategoriesChange(categories.filter((cat) => cat.id !== id));
    }

    const allocatedSeats = categories.reduce((sum, c) => sum + Number(c.quantity || 0), 0);

    return (
        <div className="space-y-6">
            {/* Event Capacity & Registration Window */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#009db0] border-b border-zinc-800 pb-2">
                    01 / Overall Capacity &amp; Registration Window
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Max Event Capacity *
                        </label>
                        <input
                            type="number"
                            min={1}
                            value={maxCapacity}
                            onChange={(e) => onMaxCapacityChange(Number(e.target.value))}
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Registration Opens (Optional)
                        </label>
                        <input
                            type="datetime-local"
                            value={registrationStart}
                            onChange={(e) => onRegistrationStartChange(e.target.value)}
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Registration Closes (Optional)
                        </label>
                        <input
                            type="datetime-local"
                            value={registrationEnd}
                            onChange={(e) => onRegistrationEndChange(e.target.value)}
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                        />
                    </div>
                </div>

                <p className="text-xs text-zinc-400">
                    Allocated across ticket tiers:{" "}
                    <span className="font-semibold text-white">{allocatedSeats}</span> /{" "}
                    <span className="font-semibold text-[#009db0]">{maxCapacity}</span> max event seats.
                </p>
            </div>

            {/* Add Ticket Category */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#009db0] border-b border-zinc-800 pb-2">
                    02 / Add Free Ticket Category
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Category Name *
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Student Pass, VIP"
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Seat Quantity *
                        </label>
                        <input
                            type="number"
                            min={1}
                            value={quantity}
                            onChange={(e) => setQuantity(Number(e.target.value))}
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2 text-sm text-white focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Description (Optional)
                        </label>
                        <input
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Who is this pass for?"
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                        />
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={handleAddCategory}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-5 py-2 text-xs font-semibold text-black transition cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add Ticket Tier
                    </button>
                </div>
            </div>

            {/* Existing Ticket Categories */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#009db0] border-b border-zinc-800 pb-2">
                    03 / Configured Ticket Categories ({categories.length})
                </h3>

                {categories.length === 0 ? (
                    <p className="text-sm text-zinc-400 text-center py-6">
                        No ticket categories yet. Add at least one free pass tier above.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {categories.map((cat) => (
                            <div
                                key={cat.id}
                                className="rounded-xl border border-zinc-800 bg-black p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-white">{cat.name}</span>
                                        <span className="rounded-full bg-[#009db0]/15 border border-[#009db0]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#009db0]">
                                            FREE
                                        </span>
                                    </div>
                                    {cat.description && (
                                        <p className="text-xs text-zinc-400">{cat.description}</p>
                                    )}
                                    <p className="text-xs text-zinc-300">
                                        Registered: <span className="font-semibold text-white">{cat.soldCount}</span> /{" "}
                                        {cat.quantity} seats ({Math.max(0, cat.quantity - cat.soldCount)} remaining)
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <label className="text-xs text-zinc-400">Seats:</label>
                                    <input
                                        type="number"
                                        min={Math.max(1, cat.soldCount)}
                                        value={cat.quantity}
                                        onChange={(e) =>
                                            updateCategory(cat.id, { quantity: Number(e.target.value) })
                                        }
                                        className="w-24 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-sm text-white"
                                    />
                                    {cat.soldCount === 0 && (
                                        <button
                                            type="button"
                                            onClick={() => removeCategory(cat.id)}
                                            className="p-2 rounded-lg border border-zinc-800 text-red-400 hover:border-red-500 cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}