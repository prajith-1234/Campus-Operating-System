import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, getSession } from "./lib/auth/session";

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api/auth (auth routes should be public)
     */
    "/((?!_next/static|_next/image|favicon.ico|api/auth).*)",
  ],
};

const PUBLIC_PATHS = new Set(["/", "/api/webhook"]);

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  
  // Allow public paths
  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  // Allow login/register explicitly just in case
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // Check for session cookie
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    // Redirect to login page for UI
    return NextResponse.redirect(new URL("/", req.url));
  }

  // Decode session token
  const session = await getSession(token);
  if (!session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Invalid or expired session" }, { status: 401 });
    }
    const res = NextResponse.redirect(new URL("/", req.url));
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }

  const { role } = session;

  // Basic RBAC for specific paths
  if (pathname.startsWith("/api/admin") && role !== "ADMINISTRATOR" && role !== "PRINCIPAL") {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  // We pass the userId and role in the headers so API routes don't have to re-verify if they don't want to
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-user-id", session.userId);
  requestHeaders.set("x-user-role", session.role);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}
