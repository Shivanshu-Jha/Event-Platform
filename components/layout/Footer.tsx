import BrandLogo from "@/components/layout/BrandLogo";

export default function Footer() {
    return (
        <footer className="border-t border-zinc-800 bg-black py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
                <BrandLogo size="sm" href="/" />
                <p className="font-semibold tracking-wider text-[#009db0]">
                    ADAPT &bull; INNOVATE &bull; DELIVER
                </p>
                <p className="text-white">&copy; {new Date().getFullYear()} Addon Shareware Event Platform</p>
            </div>
        </footer>
    );
}