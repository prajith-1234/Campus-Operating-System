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

  // Find student record
  let student = await db.student.findUnique({
    where: { userId: user.id },
    include: { department: true },
  });

  // For demo: if a faculty/admin/etc. is logged in, fall back to the first student for visualization
  if (!student) {
    student = await db.student.findFirst({ include: { department: true } });
  }
  if (!student) return NextResponse.json({ error: "No student data" }, { status: 404 });

  const attendance = await db.attendance.findMany({
    where: { studentId: student.id },
    orderBy: { date: "asc" },
  });

  // Group by subject + compute per-subject stats
  const subjectMap = new Map<string, { total: number; present: number; absent: number; late: number }>();
  for (const a of attendance) {
    const s = subjectMap.get(a.subjectCode) ?? { total: 0, present: 0, absent: 0, late: 0 };
    s.total += 1;
    if (a.status === "PRESENT") s.present += 1;
    if (a.status === "ABSENT") s.absent += 1;
    if (a.status === "LATE") s.late += 1;
    subjectMap.set(a.subjectCode, s);
  }
  const perSubject = Array.from(subjectMap.entries()).map(([code, v]) => ({
    subject: code,
    total: v.total,
    present: v.present,
    absent: v.absent,
    late: v.late,
    rate: v.total > 0 ? Math.round((v.present / v.total) * 1000) / 10 : 0,
    atRisk: v.total > 0 && v.present / v.total < 0.75,
  }));

  // Last 8 weeks trend
  const weekly: { week: string; rate: number }[] = [];
  const now = new Date();
  for (let w = 7; w >= 0; w--) {
    const end = new Date(now);
    end.setDate(end.getDate() - w * 7);
    const start = new Date(end);
    start.setDate(start.getDate() - 7);
    const slice = attendance.filter((a) => a.date >= start && a.date < end);
    const present = slice.filter((a) => a.status === "PRESENT").length;
    weekly.push({
      week: `W-${w}`,
      rate: slice.length > 0 ? Math.round((present / slice.length) * 1000) / 10 : 0,
    });
  }

  const totalClasses = attendance.length;
  const present = attendance.filter((a) => a.status === "PRESENT").length;
  const overallRate = totalClasses > 0 ? Math.round((present / totalClasses) * 1000) / 10 : 0;

  return NextResponse.json({
    student: {
      rollNumber: student.rollNumber,
      name: user.name,
      department: student.department?.name,
      semester: student.semester,
      cgpa: student.cgpa,
    },
    overall: {
      totalClasses,
      present,
      absent: attendance.filter((a) => a.status === "ABSENT").length,
      late: attendance.filter((a) => a.status === "LATE").length,
      rate: overallRate,
      eligible: overallRate >= 75,
    },
    perSubject,
    weekly,
  });
}
