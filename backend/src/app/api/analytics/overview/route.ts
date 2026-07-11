import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/api-wrapper";

export const runtime = "nodejs";

export const GET = requireAuth(async ({ session }) => {
  const user = await db.user.findUnique({
    where: { id: session!.userId },
    select: { id: true, name: true, role: true, email: true, department: true }
  });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Find student
  let student = await db.student.findUnique({
    where: { userId: user.id },
    include: { department: true },
  });
  if (!student) {
    student = await db.student.findFirst({ include: { department: true } });
  }

  const today = new Date().toLocaleDateString("en-US", { weekday: "short" }).toUpperCase().slice(0, 3);
  const now = new Date();

  // Run independent queries concurrently
  const [
    attendance,
    applications,
    unreadNotifs,
    upcomingInterviews,
    activeBorrows,
    todayTimetable,
    conversationCount
  ] = await Promise.all([
    student ? db.attendance.findMany({ where: { studentId: student.id }, select: { status: true } }) : Promise.resolve([]),
    student ? db.placementApplication.findMany({ where: { studentId: student.id }, select: { id: true, status: true, appliedAt: true, company: { select: { name: true } } } }) : Promise.resolve([]),
    db.notification.count({ where: { userId: user.id, read: false } }),
    student ? db.interview.findMany({ where: { studentId: student.id, scheduledAt: { gte: now }, result: "PENDING" }, select: { id: true, type: true, round: true, scheduledAt: true, company: { select: { name: true } } }, orderBy: { scheduledAt: "asc" }, take: 5 }) : Promise.resolve([]),
    student ? db.borrowHistory.findMany({ where: { studentId: student.id, returnedAt: null }, select: { id: true, dueDate: true, book: { select: { title: true, author: true } } } }) : Promise.resolve([]),
    db.timetable.findMany({ where: { day: today }, select: { id: true, startTime: true, endTime: true, room: true, subject: { select: { name: true, code: true } } }, orderBy: { startTime: "asc" } }),
    db.conversation.count({ where: { userId: user.id } })
  ]);

  const present = attendance.filter((a) => a.status === "PRESENT").length;
  const attendanceRate = attendance.length > 0 ? Math.round((present / attendance.length) * 1000) / 10 : 0;

  return NextResponse.json({
    user: { name: user.name, role: user.role, email: user.email, department: user.department },
    student: student
      ? {
          rollNumber: student.rollNumber,
          department: student.department?.name,
          semester: student.semester,
          cgpa: student.cgpa,
        }
      : null,
    metrics: {
      cgpa: student?.cgpa ?? 0,
      attendanceRate,
      applications: applications.length,
      upcomingInterviews: upcomingInterviews.length,
      activeBorrows: activeBorrows.length,
      unreadNotifications: unreadNotifs,
      conversations: conversationCount,
    },
    applications: applications.map((a) => ({
      id: a.id,
      company: a.company.name,
      status: a.status,
      appliedAt: a.appliedAt,
    })),
    upcomingInterviews: upcomingInterviews.map((i) => ({
      id: i.id,
      company: i.company.name,
      type: i.type,
      round: i.round,
      scheduledAt: i.scheduledAt,
    })),
    activeBorrows: activeBorrows.map((b) => ({
      id: b.id,
      title: b.book.title,
      author: b.book.author,
      dueDate: b.dueDate,
    })),
    todayTimetable: todayTimetable.map((t) => ({
      id: t.id,
      subject: t.subject.name,
      code: t.subject.code,
      startTime: t.startTime,
      endTime: t.endTime,
      room: t.room,
    })),
  });
});
