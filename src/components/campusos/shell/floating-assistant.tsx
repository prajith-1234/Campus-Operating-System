"use client";

import * as React from "react";
import { Sparkles, X, Send, Loader2 } from "lucide-react";
import { useCampusStore } from "@/stores/campus-store";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Msg {
  role: "user" | "assistant";
  content: string;
  confidence?: number;
}

export function FloatingAssistant() {
  const { assistantOpen, setAssistantOpen, setView } = useCampusStore();
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [msgs, setMsgs] = React.useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm CampusOS AI. Ask me anything — GPA prediction, resume review, attendance policy, book recommendations, or your timetable. I'll route your query to the right specialist agents.",
    },
  ]);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, loading]);

  const ask = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Msg = { role: "user", content: input.trim() };
    setMsgs((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userMsg.content }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${res.status}`);
      }

      // The /api/chat endpoint streams NDJSON lines, not a single JSON blob
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error("No stream");

      let finalAnswer = "";
      let finalConfidence: number | undefined;
      let buffer = "";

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
            if (parsed.type === "meta") {
              finalConfidence = parsed.data?.confidence;
            } else if (parsed.type === "chunk") {
              finalAnswer += parsed.content;
            }
          } catch {}
        }
      }

      setMsgs((m) => [
        ...m,
        {
          role: "assistant",
          content: finalAnswer || "Sorry, I couldn't process that. Please try again.",
          confidence: finalConfidence,
        },
      ]);
    } catch {
      setMsgs((m) => [
        ...m,
        { role: "assistant", content: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <AnimatePresence>
        {!assistantOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setAssistantOpen(true)}
            className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-amber-500 shadow-xl shadow-emerald-500/30 flex items-center justify-center text-black hover:scale-105 transition-transform"
            title="Ask CampusOS AI"
          >
            <Sparkles className="w-6 h-6" />
            <span className="absolute inset-0 rounded-full animate-ping bg-emerald-400/40" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Panel */}
      <AnimatePresence>
        {assistantOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 z-40 w-[calc(100vw-3rem)] sm:w-[420px] h-[560px] max-h-[calc(100vh-3rem)] rounded-2xl glass-strong shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-border/60 bg-gradient-to-r from-emerald-500/10 to-amber-500/10">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-black" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-background" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold">CampusOS AI</div>
                <div className="text-[10px] text-muted-foreground font-mono">9 agents · Groq LLM · RAG</div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setAssistantOpen(false)} className="h-8 w-8">
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
              {msgs.map((m, i) => (
                <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm",
                      m.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-muted rounded-bl-sm"
                    )}
                  >
                    <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                    {m.confidence !== undefined && (
                      <div className="mt-1.5 text-[10px] opacity-70 font-mono">
                        confidence: {(m.confidence * 100).toFixed(0)}%
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-2xl rounded-bl-sm px-3.5 py-2.5 flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Agents collaborating…</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick chips */}
            {msgs.length <= 1 && (
              <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                {["My GPA?", "Attendance policy", "Resume tips", "Today's classes"].map((c) => (
                  <button
                    key={c}
                    onClick={() => setInput(c)}
                    className="px-2.5 py-1 rounded-full text-[11px] border border-border hover:bg-accent transition-colors"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-border/60 flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && ask()}
                placeholder="Ask anything…"
                className="flex-1 bg-transparent border-0 outline-none text-sm px-2 placeholder:text-muted-foreground"
              />
              <Button size="icon" onClick={ask} disabled={loading || !input.trim()} className="h-9 w-9 rounded-lg bg-gradient-to-br from-emerald-500 to-amber-500 text-black hover:opacity-90">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
            <button
              onClick={() => {
                setAssistantOpen(false);
                setView("chat");
              }}
              className="text-[10px] text-center text-muted-foreground hover:text-foreground py-1.5 border-t border-border/60 transition-colors"
            >
              Open full chat experience →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
