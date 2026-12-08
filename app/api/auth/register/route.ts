import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import Organization from "@/models/Organization";
import { registerSchema } from "@/lib/validators";
import { attachAuthCookie, signAuthToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const parsed = registerSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    success: false,
                    error: parsed.error.issues[0]?.message || "Invalid registration details",
                },
                { status: 400 }
            );
        }

        await connectDB();

        const normalizedEmail = parsed.data.email.toLowerCase();
        const existingOrg = await Organization.findOne({ email: normalizedEmail }).lean();

        if (existingOrg) {
            return NextResponse.json(
                { success: false, error: "An organization with this email already exists" },
                { status: 409 }
            );
        }

        const passwordHash = await bcrypt.hash(parsed.data.password, 12);

        const org = await Organization.create({
            name: parsed.data.name,
            email: normalizedEmail,
            phone: parsed.data.phone,
            passwordHash,
            logoUrl: parsed.data.logoUrl || "",
            description: parsed.data.description || "",
            isActive: true,
        });

        const token = await signAuthToken({
            organizationId: org._id.toString(),
            email: org.email,
            name: org.name,
        });

        const response = NextResponse.json(
            {
                success: true,
                message: "Organization registered successfully",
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
            },
            { status: 201 }
        );

        return attachAuthCookie(response, token);
    } catch (error) {
        console.error("POST /api/auth/register error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to register organization" },
            { status: 500 }
        );
    }
}