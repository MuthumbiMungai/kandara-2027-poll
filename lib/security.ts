import { createHash } from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

const SALT = process.env.VOTER_HASH_SALT || "kandara-2027-default-salt-change-me";

/**
 * Derives a non-reversible hash from IP + User-Agent so we never store raw
 * personal data, while still being able to prevent duplicate votes server-side.
 */
export function hashVoterIdentity(ip: string, userAgent: string): string {
  return createHash("sha256").update(`${ip}::${userAgent}::${SALT}`).digest("hex");
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(`${ip}::${SALT}`).digest("hex");
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

const ADMIN_COOKIE_NAME = "kandara_admin_session";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE_NAME);
  return session?.value === getAdminSessionToken();
}

function getAdminSessionToken(): string {
  // Derived from the admin password + salt so it's not stored in plaintext client-side,
  // and rotates automatically if the password env var changes.
  return createHash("sha256")
    .update(`${process.env.ADMIN_PASSWORD || ""}::${SALT}::session`)
    .digest("hex");
}

export function verifyAdminPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return timingSafeEqual(password, expected);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export const ADMIN_COOKIE = ADMIN_COOKIE_NAME;
export const ADMIN_SESSION_TOKEN = getAdminSessionToken;
