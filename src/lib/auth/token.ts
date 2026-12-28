import { SignJWT, jwtVerify } from "jose";

/**
 * Session token helpers (no Next.js or Node-only imports).
 * Used by both the proxy (`src/proxy.ts`) and the server session helpers.
 */

export const SESSION_COOKIE_NAME = "modern_blog_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

const SESSION_ISSUER = "modern-blog";
const SESSION_AUDIENCE = "modern-blog-admin";
const SESSION_ALGORITHM = "HS256";

export interface SessionPayload {
  email: string;
  name: string;
  role: "admin";
}

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET must be set and at least 32 characters long (see .env.example).",
    );
  }

  return new TextEncoder().encode(secret);
}

/** Create a signed, short-lived admin session JWT. */
export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const now = Math.floor(Date.now() / 1000);

  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: SESSION_ALGORITHM, typ: "JWT" })
    .setSubject(payload.email)
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt(now)
    .setExpirationTime(now + SESSION_DURATION_SECONDS)
    .sign(getSecretKey());
}

/**
 * Verify signature, issuer, audience and expiry.
 * Returns `null` for anything that is not a valid admin session.
 */
export async function verifySessionToken(
  token: string | undefined | null,
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
      algorithms: [SESSION_ALGORITHM],
    });

    if (payload.role !== "admin" || typeof payload.email !== "string") {
      return null;
    }

    return {
      email: payload.email,
      name: typeof payload.name === "string" && payload.name ? payload.name : "Admin",
      role: "admin",
    };
  } catch {
    // Invalid signature, expired token, wrong issuer/audience, malformed JWT…
    return null;
  }
}
