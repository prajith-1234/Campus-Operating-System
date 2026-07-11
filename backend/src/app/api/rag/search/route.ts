import { NextRequest, NextResponse } from "next/server";
import { retrieve } from "@/lib/ai/rag";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { query, topK } = await req.json();
  if (!query || typeof query !== "string") {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }
  const results = await retrieve(query, topK ?? 6);
  return NextResponse.json({
    query,
    results: results.map((r) => ({
      title: r.chunk.title,
      category: r.chunk.category,
      section: r.chunk.section,
      snippet: r.chunk.content,
      relevance: Math.round(r.score * 1000) / 1000,
    })),
  });
}
