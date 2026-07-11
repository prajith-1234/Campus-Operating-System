import { NextResponse } from "next/server";
import { AGENT_LIST } from "@/lib/ai/agents";
import { indexStats } from "@/lib/ai/rag";

export const runtime = "nodejs";

export async function GET() {
  const stats = await indexStats().catch(() => ({ totalDocuments: 0, totalChunks: 0, vocabularySize: 0 }));
  return NextResponse.json({
    agents: AGENT_LIST.map((a) => ({
      id: a.id,
      name: a.name,
      shortName: a.shortName,
      description: a.description,
      icon: a.icon,
      color: a.color,
      capabilities: a.capabilities,
      intents: a.intents,
    })),
    ragIndex: stats,
  });
}
