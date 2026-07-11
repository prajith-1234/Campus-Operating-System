import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession, parseCookies, SESSION_COOKIE } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const cookies = parseCookies(req.headers.get("cookie"));
  const token = cookies[SESSION_COOKIE];
  const session = token ? await getSession(token) : null;
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({ where: { id: session.userId } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let student: any = null;
  if (user.role === "STUDENT") {
    student = await db.student.findUnique({
      where: { userId: user.id },
      include: { department: true },
    });
  }

  return NextResponse.json({
    user,
    student: student
      ? {
          id: student.id,
          rollNumber: student.rollNumber,
          department: student.department?.name,
          departmentCode: student.department?.code,
          semester: student.semester,
          cgpa: student.cgpa,
          batchYear: student.batchYear,
          section: student.section,
        }
      : null,
  });
}
