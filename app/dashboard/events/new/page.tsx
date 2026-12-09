import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionOrganization } from "@/lib/auth";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CreateEventForm from "@/components/events/CreateEventForm";

async function NewEventContent() {
    const session = await getSessionOrganization();
    if (!session) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-black text-white flex flex-col">
            <Navbar session={session} />
            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
                <CreateEventForm
                    defaultOrganizerName={session.name}
                    defaultContactEmail={session.email}
                />
            </main>
            <Footer />
        </div>
    );
}

export default function NewEventPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-black text-white flex items-center justify-center text-sm text-zinc-400">
                    Loading workspace...
                </div>
            }
        >
            <NewEventContent />
        </Suspense>
    );
}