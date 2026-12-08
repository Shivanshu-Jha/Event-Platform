import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Organization from "@/models/Organization";
import { getSessionOrganization } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSessionOrganization();
        if (!session) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();
        const org = await Organization.findById(session.organizationId)
            .select("-passwordHash")
            .lean();

        if (!org) {
            return NextResponse.json(
                { success: false, error: "Organization not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: { organization: org },
        });
    } catch (error) {
        console.error("GET /api/auth/me error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to fetch session" },
            { status: 500 }
        );
    }
}