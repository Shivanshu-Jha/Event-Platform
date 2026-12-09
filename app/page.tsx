import Link from "next/link";
import { Suspense } from "react";
import { Layout, FileText, Ticket, ArrowRight, CheckCircle2 } from "lucide-react";
import { getSessionOrganization } from "@/lib/auth";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

type SessionOrganization = Awaited<ReturnType<typeof getSessionOrganization>>;

async function SessionNavbar() {
  const session = await getSessionOrganization();
  return <Navbar session={session} />;
}

function HomePageActions({ session }: { session: SessionOrganization }) {
  return session ? (
    <Link
      href="/dashboard"
      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition"
    >
      Open Organization Dashboard
      <ArrowRight className="w-4 h-4" />
    </Link>
  ) : (
    <>
      <Link
        href="/register"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition"
      >
        Register Your Organization
        <ArrowRight className="w-4 h-4" />
      </Link>
      <Link
        href="/login"
        className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-6 py-3 text-sm font-semibold text-slate-800 transition"
      >
        Sign In to Dashboard
      </Link>
    </>
  );
}

async function SessionHomePageActions() {
  const session = await getSessionOrganization();
  return <HomePageActions session={session} />;
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black/95   flex flex-col">
      <Suspense fallback={<Navbar session={null} />}>
        <SessionNavbar />
      </Suspense>

      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-14 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#009db0] border border-blue-200 px-3 py-1 text-xs font-medium text-blue-200 mb-6">
            <CheckCircle2 className="w-3.5 h-3.5" />
            End-to-End Event Management &amp; Registration
          </span>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#009db0] leading-tight">
            Launch Event Landing Pages &amp; Collect Registrations in Minutes
          </h1>

          <p className="mt-5 max-w-2xl mx-auto text-base sm:text-lg text-slate-400">
            Create custom event pages without writing code, build tailored registration forms,
            manage ticket capacities, and export attendee data—all from one organizer dashboard.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Suspense fallback={<HomePageActions session={null} />}>
              <SessionHomePageActions />
            </Suspense>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-400 p-6 shadow-sm">
              <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Layout className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">No-Code Page Builder</h2>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                Customize themes, banners, schedules, speakers, sponsors, and FAQs, then preview
                your event landing page before publishing.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-400 p-6 shadow-sm">
              <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Dynamic Form Builder</h2>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                Add text, dropdown, radio, checkbox, and date fields with mandatory rules that
                automatically render and validate on your public link.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-400 p-6 shadow-sm">
              <div className="h-10 w-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <Ticket className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Tickets &amp; Live Tracking</h2>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                Configure free ticket tiers, track live seat availability, search attendees, and
                export participant rosters to CSV anytime.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}