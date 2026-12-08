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

export const loginSchema = z.object({
    email: z.string().trim().email("Please enter a valid email"),
    password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;