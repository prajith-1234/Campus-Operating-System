import { NextResponse } from "next/server";
import { indexStats } from "@/lib/ai/rag";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const stats = await indexStats();
  const docs = await db.ragDocument.findMany({
    select: { id: true, title: true, category: true, source: true, chunkCount: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  // Group by category
  const byCategory: Record<string, number> = {};
  for (const d of docs) byCategory[d.category] = (byCategory[d.category] ?? 0) + 1;
  return NextResponse.json({ stats, documents: docs, byCategory });
}
