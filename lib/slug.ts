import Event from "@/models/Events";

export function slugifyTitle(title: string): string {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
}

export async function generateUniqueEventSlug(title: string): Promise<string> {
    const base = slugifyTitle(title) || "event";
    const existing = await Event.findOne({ slug: base }).select("_id").lean();
    if (!existing) return base;

    const suffix = Math.random().toString(36).substring(2, 6);
    return `${base}-${suffix}`;
}