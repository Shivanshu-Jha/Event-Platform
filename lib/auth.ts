import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { JWTPayloadData } from "@/types";

export const AUTH_COOKIE_NAME = "event_org_token";

function getJwtSecret(): Uint8Array {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("Please define JWT_SECRET in your environment variables");
    }
    return new TextEncoder().encode(secret);
}

export async function signAuthToken(payload: JWTPayloadData): Promise<string> {
    return new SignJWT({ ...payload })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(getJwtSecret());
}

export async function verifyAuthToken(token: string): Promise<JWTPayloadData | null> {
    try {
        const { payload } = await jwtVerify(token, getJwtSecret());
        if (
            typeof payload.organizationId === "string" &&
            typeof payload.email === "string" &&
            typeof payload.name === "string"
        ) {
            return {
                organizationId: payload.organizationId,
                email: payload.email,
                name: payload.name,
            };
        }
        return null;
    } catch {
        return null;
    }
}

export async function getSessionOrganization(): Promise<JWTPayloadData | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyAuthToken(token);
}

export function attachAuthCookie(res: NextResponse, token: string): NextResponse {
    res.cookies.set(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return res;
}

export function clearAuthCookie(res: NextResponse): NextResponse {
    res.cookies.set(AUTH_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
    });
    return res;
}

/**
 * Server-side ownership check for event/registration routes.
 * Ensures an organization can only read/update/delete its own events.
 */
export function isEventOwner(
    eventOrganizationId: { toString(): string } | string,
    sessionOrganizationId: string
): boolean {
    return eventOrganizationId.toString() === sessionOrganizationId;
}