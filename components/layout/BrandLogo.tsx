import Link from "next/link";

interface BrandLogoProps {
    size?: "sm" | "md" | "lg";
    href?: string;
    subtitle?: string;
}

export default function BrandLogo({
    size = "md",
    href = "/",
    subtitle,
}: BrandLogoProps) {
    const boxSize =
        size === "sm" ? "w-7 h-7" : size === "lg" ? "w-10 h-10" : "w-8 h-8";
    const titleClass =
        size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

    const inner = (
        <span className="inline-flex items-center gap-2.5 select-none">
            <svg
                viewBox="0 0 36 36"
                className={`${boxSize} shrink-0`}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <rect
                    width="36"
                    height="36"
                    rx="9"
                    fill="#09090B"
                    stroke="#009db0"
                    strokeOpacity="0.65"
                />
                <path
                    d="M18 7L27 12.2V23.8L18 29L9 23.8V12.2L18 7Z"
                    stroke="#009db0"
                    strokeWidth="2"
                />
                <path
                    d="M18 7V18M18 18L27 12.2M18 18L9 12.2"
                    stroke="#FFFFFF"
                    strokeOpacity="0.85"
                    strokeWidth="1.6"
                />
                <circle cx="18" cy="18" r="3" fill="#009db0" />
            </svg>
            <span className="flex flex-col leading-none">
                <span className={`${titleClass} font-bold tracking-tight text-white`}>
                    addon<span className="text-[#009db0]">events</span>
                </span>
                {subtitle && (
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400 mt-1">
                        {subtitle}
                    </span>
                )}
            </span>
        </span>
    );

    if (!href) return inner;
    return <Link href={href}>{inner}</Link>;
}