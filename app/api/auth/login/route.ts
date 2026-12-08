import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import Organization from "@/models/Organization";
import { loginSchema } from "@/lib/validators";
import { attachAuthCookie, signAuthToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const parsed = loginSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    error: parsed.error.issues[0]?.message || "Email and password are required",
                },
                { status: 400 }
            );
        }

        await connectDB();

        const normalizedEmail = parsed.data.email.toLowerCase();
        const org = await Organization.findOne({ email: normalizedEmail });

        if (!org) {
            return NextResponse.json(
                { success: false, error: "Invalid email or password" },
                { status: 401 }
            );
        }

        if (!org.isActive) {
            return NextResponse.json(
                { success: false, error: "This organization account is deactivated" },
                { status: 403 }
            );
        }

        const passwordMatch = await bcrypt.compare(parsed.data.password, org.passwordHash);
        if (!passwordMatch) {
            return NextResponse.json(
                { success: false, error: "Invalid email or password" },
                { status: 401 }
            );
        }

        const token = await signAuthToken({
            organizationId: org._id.toString(),
            email: org.email,
            name: org.name,
        });

        const response = NextResponse.json({
            success: true,
            message: "Logged in successfully",
            data: {
                organization: {
                    _id: org._id.toString(),
                    name: org.name,
                    email: org.email,
                    phone: org.phone,
                    logoUrl: org.logoUrl,
                    description: org.description,
                    isActive: org.isActive,
                },
            },
        });

        return attachAuthCookie(response, token);
    } catch (error) {
        console.error("POST /api/auth/login error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to log in" },
            { status: 500 }
        );
    }
}