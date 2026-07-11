import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/api-wrapper";
import { orchestrate } from "@/lib/ai/orchestrator";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 60;

const ChatSchema = z.object({
  query: z.string().min(1, { message: "Query is required" }),
  conversationHistory: z.array(
    z.object({
      role: z.string(),
      content: z.string(),
    })
  ).optional(),
});

export const POST = requireAuth(async ({ req, session }) => {
  const body = await req.json();
  const parsed = ChatSchema.parse(body);

  const user = await db.user.findUnique({ where: { id: session!.userId } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { query, conversationHistory } = parsed;

  const result = await orchestrate({
    query,
    userId: user.id,
    conversationHistory,
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // Send initial metadata
      controller.enqueue(encoder.encode(JSON.stringify({ type: "meta", data: result }) + "\n"));

      // Simulate streaming the answer
      const words = result.answer.split(" ");
      for (const word of words) {
        controller.enqueue(encoder.encode(JSON.stringify({ type: "chunk", content: word + " " }) + "\n"));
        await new Promise((r) => setTimeout(r, 20)); // simulated 20ms delay per word
      }

      controller.enqueue(encoder.encode(JSON.stringify({ type: "done" }) + "\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Transfer-Encoding": "chunked",
    },
  });
});

export const GET = async (req: Request) => {
  try {
    const result = await orchestrate({
      query: "good morning",
      userId: "cmrchzvma0005vznwozvjh30k", // valid user
    });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
};
