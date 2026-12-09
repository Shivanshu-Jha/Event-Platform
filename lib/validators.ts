import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(2, "Organization name must be at least 2 characters"),
    email: z.string().trim().email("Please enter a valid organization email"),
    phone: z
        .string()
        .trim()
        .min(7, "Please enter a valid phone number")
        .max(20, "Phone number is too long"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(128, "Password is too long"),
    logoUrl: z
        .string()
        .trim()
        .url("Logo must be a valid URL")
        .optional()
        .or(z.literal("")),
    description: z.string().trim().max(1000, "Description is too long").optional().or(z.literal("")),
});

export const formFieldSchema = z.object({
    id: z.string().min(1),
    label: z.string().trim().min(1, "Field label is required"),
    name: z.string().trim().min(1, "Field key is required"),
    type: z.enum([
        "short_text",
        "long_text",
        "email",
        "phone",
        "number",
        "dropdown",
        "radio",
        "checkbox",
        "date",
    ]),
    required: z.boolean(),
    placeholder: z.string().optional().default(""),
    options: z.array(z.string().trim()).optional().default([]),
});

export const landingSectionSchema = z.object({
    id: z.string().min(1),
    type: z.enum([
        "about",
        "schedule",
        "speakers",
        "sponsors",
        "venue",
        "faqs",
        "contact",
    ]),
    title: z.string().trim().min(1, "Section title is required"),
    content: z.string().default(""),
    order: z.number().int().min(0),
    visible: z.boolean(),
});

export const ticketCategorySchema = z.object({
    id: z.string().min(1),
    name: z.string().trim().min(1, "Ticket category name is required"),
    description: z.string().optional().default(""),
    quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
    soldCount: z.coerce.number().int().min(0).default(0),
});

export const updateEventConfigSchema = z.object({
    title: z.string().trim().min(3).optional(),
    description: z.string().trim().min(10).optional(),
    category: z.string().trim().min(2).optional(),
    date: z.string().min(1).optional(),
    startTime: z.string().min(1).optional(),
    endTime: z.string().min(1).optional(),
    mode: z.enum(["online", "offline", "hybrid"]).optional(),
    venueOrLink: z.string().trim().min(2).optional(),
    organizerName: z.string().trim().min(2).optional(),
    contactEmail: z.string().trim().email().optional(),
    contactPhone: z.string().trim().optional(),
    bannerUrl: z.string().trim().url().optional().or(z.literal("")),
    logoUrl: z.string().trim().url().optional().or(z.literal("")),
    status: z
        .enum(["draft", "published", "unpublished", "closed", "cancelled"])
        .optional(),
    registrationStart: z.string().optional().nullable(),
    registrationEnd: z.string().optional().nullable(),
    maxCapacity: z.coerce.number().int().min(1).optional(),
    landingPage: z
        .object({
            heroTitle: z.string().trim().min(1, "Hero title is required"),
            heroSubtitle: z.string().default(""),
            highlights: z.array(z.string().trim()).default([]),
            primaryColor: z.string().default("#009db0"),
            fontFamily: z.enum(["sans", "serif", "mono"]).default("sans"),
            sections: z.array(landingSectionSchema).default([]),
        })
        .optional(),
    formFields: z.array(formFieldSchema).optional(),
    ticketCategories: z.array(ticketCategorySchema).optional(),
});

export const createEventSchema = z.object({
    title: z.string().trim().min(3, "Event name must be at least 3 characters"),
    description: z.string().trim().min(10, "Description must be at least 10 characters"),
    category: z.string().trim().min(2, "Category is required"),
    date: z.string().min(1, "Event date is required"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    mode: z.enum(["online", "offline", "hybrid"]),
    venueOrLink: z.string().trim().min(2, "Venue address or meeting link is required"),
    organizerName: z.string().trim().min(2, "Organizer name is required"),
    contactEmail: z.string().trim().email("Valid contact email is required"),
    contactPhone: z.string().trim().optional().or(z.literal("")),
    bannerUrl: z.string().trim().url("Banner must be a valid URL").optional().or(z.literal("")),
    logoUrl: z.string().trim().url("Logo must be a valid URL").optional().or(z.literal("")),
    maxCapacity: z.coerce.number().int().min(1, "Capacity must be at least 1"),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const loginSchema = z.object({
    email: z.string().trim().email("Please enter a valid email"),
    password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;