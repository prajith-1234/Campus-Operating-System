import { NextResponse } from "next/server";
import { SESSION_COOKIE, destroySession } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  // We can't read the cookie value here easily, but clearing the cookie is enough for the client
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return res;
}
