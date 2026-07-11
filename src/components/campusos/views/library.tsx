"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Loader2, Search, BookOpen, Library as LibIcon, FileText, Database, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";

export function LibraryView() {
  const [books, setBooks] = React.useState<any[]>([]);
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [results, setResults] = React.useState<any[] | null>(null);
  const [answer, setAnswer] = React.useState<string | null>(null);
  const [indexInfo, setIndexInfo] = React.useState<any>(null);

  React.useEffect(() => {
    fetch("/api/library/books").then((r) => r.json()).then((d) => setBooks(d.books)).catch(() => {});
    fetch("/api/rag/index-info").then((r) => r.json()).then(setIndexInfo).catch(() => {});
  }, []);

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResults(null);
    setAnswer(null);
    try {
      // Step 1: RAG search
      const ragRes = await fetch("/api/rag/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, topK: 6 }),
      });
      const ragData = await ragRes.json();
      setResults(ragData.results);

      // Step 2: Ask the chat endpoint for a grounded answer (uses same RAG pipeline)
      // /api/chat returns NDJSON stream — read it properly
      const chatRes = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      if (chatRes.ok && chatRes.body) {
        const reader = chatRes.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let accumulated = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const parsed = JSON.parse(line);
              if (parsed.type === "chunk") accumulated += parsed.content;
            } catch {}
          }
        }
        setAnswer(accumulated || null);
      }
    } catch (e: any) {
      setAnswer(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const filtered = books.filter((b) =>
    !query || b.title.toLowerCase().includes(query.toLowerCase()) || b.author.toLowerCase().includes(query.toLowerCase()) || b.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Library & RAG Knowledge</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Semantic search across institutional knowledge · grounded AI answers · book catalog
        </p>
      </div>

      {/* RAG stats */}
      {indexInfo && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatPill icon={Database} label="Documents" value={indexInfo.stats.totalDocuments} />
          <StatPill icon={FileText} label="Chunks" value={indexInfo.stats.totalChunks} />
          <StatPill icon={BookOpen} label="Vocabulary" value={indexInfo.stats.vocabularySize} />
          <StatPill icon={LibIcon} label="Books" value={books.length} />
        </div>
      )}

      {/* Search box */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-500" /> RAG Semantic Search
          </CardTitle>
          <p className="text-[11px] text-muted-foreground">Search the institutional knowledge base · academic calendar, regulations, syllabus, handbooks, circulars, previous question papers</p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && search()}
                placeholder="Ask: 'What is the attendance policy?' or 'When are end-sem exams?'"
                className="pl-9"
              />
            </div>
            <Button onClick={search} disabled={loading || !query.trim()} className="bg-gradient-to-r from-emerald-500 to-amber-500 text-black gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </Button>
          </div>

          {/* Quick prompts */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {["attendance policy", "end-semester exam dates", "placement tier 1 rules", "library fine rules", "certification reimbursement", "DBMS syllabus"].map((p) => (
              <button
                key={p}
                onClick={() => { setQuery(p); }}
                className="px-2.5 py-1 rounded-full text-[11px] border border-border hover:bg-accent transition-colors"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Results */}
          {loading && (
            <div className="mt-4 space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-20 rounded-lg shimmer" />
              ))}
            </div>
          )}
          {results && !loading && (
            <div className="mt-4 space-y-3">
              <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Retrieved {results.length} source{results.length !== 1 ? "s" : ""}
              </div>
              {answer && (
                <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
                  <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-emerald-500">
                    <Sparkles className="w-3.5 h-3.5" /> RAG Knowledge Agent · Grounded Answer
                  </div>
                  <div className="prose prose-sm prose-invert max-w-none text-sm [&_p]:my-1 [&_ul]:my-1 [&_li]:my-0.5">
                    <ReactMarkdown>{answer}</ReactMarkdown>
                  </div>
                </div>
              )}
              {results.map((r, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-3 rounded-lg border border-border bg-card/40"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        {r.category}
                      </Badge>
                      <span className="text-sm font-medium">{r.title}</span>
                      {r.section && <span className="text-[10px] text-muted-foreground">· {r.section}</span>}
                    </div>
                    <Badge variant="outline" className="text-[9px] font-mono shrink-0">
                      {(r.relevance * 100).toFixed(0)}% match
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3">{r.snippet}</p>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Books catalog */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <LibIcon className="w-4 h-4 text-amber-500" /> Book Catalog
          </CardTitle>
          <p className="text-[11px] text-muted-foreground">{books.length} titles · {books.filter(b => b.available > 0).length} available now</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto scrollbar-thin pr-1">
            {filtered.map((b) => (
              <div key={b.id} className="p-3 rounded-xl border border-border bg-card/40 hover:bg-accent/30 transition-colors">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="font-semibold text-sm leading-tight">{b.title}</div>
                  <Badge variant="outline" className={`text-[9px] shrink-0 ${b.availability === "AVAILABLE" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"}`}>
                    {b.availability}
                  </Badge>
                </div>
                <div className="text-[11px] text-muted-foreground">{b.author}</div>
                <div className="flex items-center justify-between mt-2 text-[10px] text-muted-foreground">
                  <span>{b.category}</span>
                  <span className="font-mono">{b.available}/{b.totalCopies} · {b.shelf}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatPill({ icon: Icon, label, value }: any) {
  return (
    <div className="p-3 rounded-xl glass flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
        <Icon className="w-4 h-4 text-emerald-500" />
      </div>
      <div>
        <div className="text-lg font-bold leading-none">{value}</div>
        <div className="text-[10px] text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}
