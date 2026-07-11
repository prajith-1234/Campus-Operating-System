import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/api-wrapper";
import { z } from "zod";

export const runtime = "nodejs";

export const GET = requireAuth(async ({ session }) => {
  const memories = await db.aiMemory.findMany({
    where: { userId: session!.userId },
    orderBy: [{ importance: "desc" }, { updatedAt: "desc" }],
  });
  return NextResponse.json({ memories });
});

const PostSchema = z.object({
  category: z.string().min(1),
  key: z.string().min(1),
  value: z.string().min(1),
  importance: z.number().min(1).max(10).optional(),
});

export const POST = requireAuth(async ({ req, session }) => {
  const body = await req.json();
  const parsed = PostSchema.parse(body); // wrapper catches ZodError

  const user = await db.user.findUnique({ where: { id: session!.userId } });
  let studentId: string | undefined;
  if (user?.role === "STUDENT") {
    const s = await db.student.findUnique({ where: { userId: user.id } });
    studentId = s?.id;
  }
  
  const memory = await db.aiMemory.create({
    data: {
      userId: session!.userId,
      studentId,
      category: parsed.category,
      key: parsed.key,
      value: parsed.value,
      importance: parsed.importance ?? 5,
    },
  });
  
  return NextResponse.json({ memory });
});

const DeleteSchema = z.object({
  id: z.string().min(1),
});

export const DELETE = requireAuth(async ({ req, session }) => {
  const body = await req.json();
  const parsed = DeleteSchema.parse(body);

  await db.aiMemory.deleteMany({ where: { id: parsed.id, userId: session!.userId } });
  return NextResponse.json({ ok: true });
});
