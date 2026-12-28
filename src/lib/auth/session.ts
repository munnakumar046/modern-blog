import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/auth/token";

/**
 * Server-side session helpers. The session lives in an httpOnly cookie that
 * contains an HMAC-signed JWT — no session data is readable by client scripts.
 */

function shouldUseSecureCookies(): boolean {
  // Secure cookies require HTTPS. Deriving this from the configured public URL
  // keeps `next start` on http://localhost usable during local testing while
  // still setting `Secure` on real HTTPS deployments.
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://");
}

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
} as const;

/** Issue a session cookie after a successful login. */
export async function createSession(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    ...BASE_COOKIE_OPTIONS,
    secure: shouldUseSecureCookies(),
    maxAge: SESSION_DURATION_SECONDS,
  });
}

/** Clear the session cookie (logout). */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    ...BASE_COOKIE_OPTIONS,
    secure: shouldUseSecureCookies(),
    maxAge: 0,
  });
}

/**
 * Read and verify the current session.
 * Wrapped in React `cache` so multiple calls in one render/action only verify
 * the token once. Returns `null` when not signed in.
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  return verifySessionToken(token);
});
