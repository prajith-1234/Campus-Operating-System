import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const out: { day: string; slots: { id: string; subject: string; code: string; startTime: string; endTime: string; room: string; faculty?: string }[] }[] = [];
  for (const day of days) {
    const slots = await db.timetable.findMany({
      where: { day, section: "A" },
      include: { subject: { include: { faculty: { include: { user: true } } } } },
      orderBy: { startTime: "asc" },
    });
    out.push({
      day,
      slots: slots.map((t) => ({
        id: t.id,
        subject: t.subject.name,
        code: t.subject.code,
        startTime: t.startTime,
        endTime: t.endTime,
        room: t.room,
        faculty: t.subject.faculty?.user.name,
      })),
    });
  }
  return NextResponse.json({ timetable: out });
}
