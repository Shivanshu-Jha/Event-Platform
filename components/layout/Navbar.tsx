"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LogOut, LayoutDashboard } from "lucide-react";
import { JWTPayloadData } from "@/types";
import BrandLogo from "@/components/layout/BrandLogo";

interface NavbarProps {
    session: JWTPayloadData | null;
}

export default function Navbar({ session }: NavbarProps) {
    const router = useRouter();

    async function handleLogout() {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
    }

    return (
        <header className="border-b border-zinc-800 bg-black/95 backdrop-blur-md sticky top-0 z-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                <BrandLogo size="md" href="/" />

                <nav className="flex items-center gap-2 sm:gap-3">
                    {session ? (
                        <>
                            <span className="hidden md:inline-block rounded-full bg-zinc-950 border border-zinc-800 px-3 py-1 text-xs font-medium text-white">
                                {session.name}
                            </span>
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-4 py-2 text-xs sm:text-sm font-semibold text-black shadow-[0_0_16px_rgba(0,157,176,0.35)] transition"
                            >
                                <LayoutDashboard className="w-4 h-4" />
                                Dashboard
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-950 hover:border-[#009db0] px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition cursor-pointer"
                            >
                                <LogOut className="w-4 h-4 text-[#009db0]" />
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="rounded-full border border-zinc-800 bg-zinc-950 hover:border-white px-4 py-2 text-xs sm:text-sm font-medium text-white transition"
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/register"
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#009db0] hover:bg-[#00b4ca] px-4 py-2 text-xs sm:text-sm font-semibold text-black shadow-[0_0_16px_rgba(0,157,176,0.35)] transition"
                            >
                                Register Org
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}