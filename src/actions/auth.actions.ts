"use server";

import { headers } from "next/headers";

import { verifyAdminCredentials } from "@/lib/auth/admin";
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  recordFailedLogin,
} from "@/lib/auth/rate-limit";
import { createSession, destroySession } from "@/lib/auth/session";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { zodFieldErrors } from "@/lib/validations/errors";
import type { ActionResult } from "@/types/action";

/**
 * Sign in as the admin.
 * Credentials are verified server-side against the bcrypt hash in the
 * environment; on success an httpOnly session cookie is issued.
 */
export async function loginAction(
  input: LoginInput,
): Promise<ActionResult<{ email: string }>> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Please enter a valid email and password.",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password;

  // Best-effort rate limiting keyed by client IP + email.
  let ip = "unknown";
  try {
    const requestHeaders = await headers();
    ip =
      requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      requestHeaders.get("x-real-ip") ||
      "local";
  } catch {
    // headers() is unavailable outside a request scope; keep the fallback key.
  }

  const rateLimitKey = `${ip}:${email}`;
  const rateLimit = checkLoginRateLimit(rateLimitKey);

  if (!rateLimit.allowed) {
    const minutes = Math.max(1, Math.ceil(rateLimit.retryAfterSeconds / 60));
    return {
      success: false,
      message: `Too many failed attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
    };
  }

  try {
    const admin = await verifyAdminCredentials(email, password);

    if (!admin) {
      recordFailedLogin(rateLimitKey);
      return { success: false, message: "Invalid email or password." };
    }

    clearLoginAttempts(rateLimitKey);
    await createSession(admin);

    return {
      success: true,
      message: "Welcome back!",
      data: { email: admin.email },
    };
  } catch (error) {
    console.error("[auth] loginAction failed:", error);
    return {
      success: false,
      message: "Sign in is temporarily unavailable. Please try again later.",
    };
  }
}

/** Clear the session cookie. Safe to call even when already signed out. */
export async function logoutAction(): Promise<ActionResult> {
  try {
    await destroySession();
    return { success: true, message: "You have been signed out.", data: undefined };
  } catch (error) {
    console.error("[auth] logoutAction failed:", error);
    return { success: false, message: "Could not sign out. Please try again." };
  }
}
