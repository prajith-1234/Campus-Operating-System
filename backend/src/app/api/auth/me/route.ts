import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession, parseCookies, SESSION_COOKIE } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const cookies = parseCookies(req.headers.get("cookie"));
  const token = cookies[SESSION_COOKIE];
  const session = token ? await getSession(token) : null;
  if (!session) return NextResponse.json({ user: null }, { status: 200 });

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, name: true, role: true, department: true, avatarUrl: true },
  });
  if (!user) return NextResponse.json({ user: null });

  // For students, include student profile
  let student: any = null;
  if (user.role === "STUDENT") {
    student = await db.student.findUnique({
      where: { userId: user.id },
      include: { department: true },
    });
  }
  return NextResponse.json({ user, student });
}
