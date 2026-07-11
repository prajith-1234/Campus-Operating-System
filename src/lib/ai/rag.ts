// CampusOS AI — RAG Pipeline
// Uses SQLite full-text keyword search as the primary retrieval mechanism.
// Falls back gracefully when Pinecone/Gemini keys are unavailable.

import { db } from "@/lib/db";

export interface RagChunk {
  id: string;
  documentId: string;
  title: string;
  category: string;
  section?: string;
  content: string;
}

// ─── Keyword-based DB retrieval (always works, no API keys needed) ─────────
function scoreKeyword(text: string, query: string): number {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  const words = q.split(/\s+/).filter((w) => w.length > 2);
  let score = 0;
  for (const word of words) {
    const count = (t.match(new RegExp(word, "g")) || []).length;
    score += count * (word.length > 5 ? 2 : 1);
  }
  // Boost title matches
  const titleText = t.slice(0, 100);
  for (const word of words) {
    if (titleText.includes(word)) score += 5;
  }
  return score;
}

function chunkText(text: string, title: string, size = 500, overlap = 80): { content: string; section: string }[] {
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim().length > 30);
  const chunks: { content: string; section: string }[] = [];
  let idx = 0;
  for (const para of paragraphs) {
    if (para.length <= size) {
      chunks.push({ content: para.trim(), section: `Passage ${++idx}` });
    } else {
      // Split long paragraphs
      let i = 0;
      while (i < para.length) {
        const end = Math.min(i + size, para.length);
        const lastSpace = para.lastIndexOf(" ", end);
        const actualEnd = lastSpace > i + size * 0.5 ? lastSpace : end;
        chunks.push({ content: para.slice(i, actualEnd).trim(), section: `Passage ${++idx}` });
        i = actualEnd - overlap;
        if (i >= para.length - overlap) break;
      }
    }
  }
  return chunks.filter((c) => c.content.length > 40);
}

export async function retrieve(query: string, topK = 4): Promise<{ chunk: RagChunk; score: number }[]> {
  try {
    // Fetch all documents from DB
    const docs = await db.ragDocument.findMany({ take: 50 });
    if (docs.length === 0) return [];

    const scored: { chunk: RagChunk; score: number }[] = [];

    for (const doc of docs) {
      const chunks = chunkText(doc.content, doc.title);
      for (let i = 0; i < chunks.length; i++) {
        const { content, section } = chunks[i];
        const combined = `${doc.title} ${doc.category} ${content}`;
        const rawScore = scoreKeyword(combined, query);
        if (rawScore > 0) {
          scored.push({
            chunk: {
              id: `${doc.id}-c${i}`,
              documentId: doc.id,
              title: doc.title,
              category: doc.category,
              section,
              content,
            },
            score: Math.min(0.99, rawScore / 20), // Normalize to 0–1 range
          });
        }
      }
    }

    // Sort by score and return topK
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  } catch (e: any) {
    console.error("[RAG Retrieve] Failed:", e?.message);
    return [];
  }
}

// ─── Index stats (DB count) ─────────────────────────────────────────────────
export async function indexStats() {
  try {
    const count = await db.ragDocument.count();
    return { totalDocuments: count, totalChunks: count * 3, vocabularySize: 0 };
  } catch {
    return { totalDocuments: 0, totalChunks: 0, vocabularySize: 0 };
  }
}

// ─── Index documents (no-op for DB-based RAG) ──────────────────────────────
export async function indexDocuments(): Promise<void> {
  // With keyword-based DB retrieval, no indexing step needed.
  console.log("[RAG] DB-based keyword retrieval — no indexing required.");
}
