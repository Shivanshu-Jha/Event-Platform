import { cookies } from "next/headers";
import { cacheLife, io } from "next/cache";
import { NextResponse } from "next/server";
import { SignJWT, compactVerify } from "jose";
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

async function getVerifiedTokenPayload(token: string): Promise<string | null> {
    "use cache";
    cacheLife("max");

    try {
        const { payload } = await compactVerify(token, getJwtSecret(), {
            algorithms: ["HS256"],
        });
        return new TextDecoder().decode(payload);
    } catch {
        return null;
    }
}

export async function verifyAuthToken(token: string): Promise<JWTPayloadData | null> {
    try {
        const payload: unknown = JSON.parse((await getVerifiedTokenPayload(token)) ?? "null");
        if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
            return null;
        }

        const claims = payload as Record<string, unknown>;
        await io();
        const now = Math.floor(Date.now() / 1000);
        if (
            typeof claims.exp !== "number" ||
            !Number.isFinite(claims.exp) ||
            now >= claims.exp ||
            (claims.nbf !== undefined &&
                (typeof claims.nbf !== "number" || !Number.isFinite(claims.nbf) || now < claims.nbf))
        ) {
            return null;
        }

        if (
            typeof claims.organizationId === "string" &&
            typeof claims.email === "string" &&
            typeof claims.name === "string"
        ) {
            return {
                organizationId: claims.organizationId,
                email: claims.email,
                name: claims.name,
            };
        }
        return null;
    } catch {
        return null;
    }
}

export async function getSessionOrganization(): Promise<JWTPayloadData | null> {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
        if (!token) return null;
        return verifyAuthToken(token);
    } catch {
        return null;
    }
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