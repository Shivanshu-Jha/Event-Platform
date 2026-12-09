"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BrandLogo from "@/components/layout/BrandLogo";

export default function RegisterForm() {
    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [logoUrl, setLogoUrl] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, phone, password, logoUrl, description }),
            });

            const data = await res.json();
            if (!res.ok || !data.success) {
                setError(data.error || "Registration failed");
                setLoading(false);
                return;
            }

            router.push("/dashboard");
            router.refresh();
        } catch {
            setError("Network error. Please try again.");
            setLoading(false);
        }
    }

    return (
        <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
            <div className="mb-6">
                <BrandLogo size="md" href="/" subtitle="Organization Onboarding" />
                <h1 className="text-2xl font-bold tracking-tight text-white mt-4">
                    Register your organization
                </h1>
                <p className="text-sm text-zinc-400 mt-1">
                    Create an organizer workspace to launch event pages, configure tickets, and track attendees.
                </p>
            </div>

            {error && (
                <div className="mb-4 rounded-xl bg-red-950/70 border border-red-700 px-4 py-3 text-sm text-red-200">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                        Organization Name *
                    </label>
                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., TechFest Foundation"
                        className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Official Email *
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="team@org.com"
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                            Phone Number *
                        </label>
                        <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 9876543210"
                            className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                        Password *
                    </label>
                    <input
                        type="password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                        Logo URL (Optional)
                    </label>
                    <input
                        type="url"
                        value={logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                        placeholder="https://example.com/logo.png"
                        className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                        Description (Optional)
                    </label>
                    <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Tell attendees about your organization and the events you host..."
                        className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full bg-[#009db0] hover:bg-[#00b4ca] disabled:opacity-60 text-black font-semibold py-3 text-sm shadow-[0_0_20px_rgba(0,157,176,0.35)] transition cursor-pointer"
                >
                    {loading ? "Creating account..." : "Create Organization Account"}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-zinc-400">
                Already have an account?{" "}
                <Link href="/login" className="text-[#009db0] hover:underline font-medium">
                    Sign in
                </Link>
            </p>
        </div>
    );
}