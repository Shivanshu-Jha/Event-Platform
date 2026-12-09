"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BrandLogo from "@/components/layout/BrandLogo";

export default function LoginForm() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();
            if (!res.ok || !data.success) {
                setError(data.error || "Invalid credentials");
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
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
            <div className="mb-6">
                <BrandLogo size="md" href="/" subtitle="Organizer Portal" />
                <h1 className="text-2xl font-bold tracking-tight text-white mt-4">
                    Welcome back
                </h1>
                <p className="text-sm text-zinc-400 mt-1">
                    Sign in to manage your events, landing pages, and registrations.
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
                        Email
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
                        Password
                    </label>
                    <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-zinc-800 bg-black focus:border-[#009db0] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#009db0]/30"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full bg-[#009db0] hover:bg-[#00b4ca] disabled:opacity-60 text-black font-semibold py-3 text-sm shadow-[0_0_20px_rgba(0,157,176,0.35)] transition cursor-pointer"
                >
                    {loading ? "Signing in..." : "Sign In"}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-zinc-400">
                New organization?{" "}
                <Link href="/register" className="text-[#009db0] hover:underline font-medium">
                    Create an account
                </Link>
            </p>
        </div>
    );
}