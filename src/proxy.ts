import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/token";
import { sanitizeNextPath } from "@/lib/format";

/**
 * Proxy (formerly middleware) — the first line of defence for admin routes.
 *
 * It performs a cheap JWT signature check and redirects unauthenticated
 * visitors away from `/admin/*`. Authorization is ALWAYS enforced again on the
 * server (admin layout + every Server Action), never only here.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLoginPage = pathname === "/login";

  if (isAdminRoute && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);

    const response = NextResponse.redirect(loginUrl);
    // Remove an expired or tampered cookie so the browser stops sending it.
    if (token) response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }

  if (isLoginPage && session) {
    const nextPath = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
    return NextResponse.redirect(new URL(nextPath, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
