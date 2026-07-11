"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Send,
  Loader2,
  Brain,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  ListChecks,
  BookOpen,
  Network,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Copy,
  RefreshCw,
} from "lucide-react";
import { useCampusStore } from "@/stores/campus-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AgentWorkflowGraph, AgentTraceList, TraceStep } from "@/components/campusos/agents/agent-workflow";
import ReactMarkdown from "react-markdown";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  reasoning?: string[];
  confidence?: number;
  sources?: { title: string; category: string; snippet: string; section?: string; relevance: number }[];
  nextActions?: string[];
  recommendations?: string[];
  agentTrace?: TraceStep[];
  plan?: { intent: string; agents: string[]; reasoning: string; steps: string[] };
  fallback?: boolean;
  timestamp: number;
}

const SUGGESTED = [
  { category: "Academic", prompts: ["Predict my GPA this semester", "Which subjects am I weak in?", "Create a study plan for end-sems"] },
  { category: "Placement", prompts: ["Am I eligible for placements?", "Review my resume for SDE roles", "Which companies match my profile?"] },
  { category: "Policy", prompts: ["What's the attendance policy?", "When is the end-semester exam?", "What is the placement policy for Tier 1?"] },
  { category: "Library", prompts: ["Recommend books for DBMS", "Generate an APA citation for a textbook", "Find research papers on graph neural networks"] },
];

export function ChatView() {
  const { user, pendingPrompt, setPendingPrompt } = useCampusStore();
  const [msgs, setMsgs] = React.useState<ChatMsg[]>([]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [activeTrace, setActiveTrace] = React.useState<TraceStep[] | null>(null);
  const [showGraph, setShowGraph] = React.useState(true);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, loading]);

  // Process pending prompt
  React.useEffect(() => {
    if (pendingPrompt) {
      const p = pendingPrompt;
      setPendingPrompt(null);
      setTimeout(() => send(p), 50);
    }
  }, [pendingPrompt]);

  const send = async (overrideInput?: string) => {
    const q = (overrideInput ?? input).trim();
    if (!q || loading) return;

    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: "user", content: q, timestamp: Date.now() };
    setMsgs((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    setActiveTrace([]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          conversationHistory: msgs.slice(-6).map((m) => ({ role: m.role.toUpperCase(), content: m.content })),
        }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed");
      }
      
      const assistantMsg: ChatMsg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      };
      setMsgs((m) => [...m, assistantMsg]);
      setLoading(false); // Stop generic loading, start streaming

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error("No readable stream");

      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          if (buffer.trim()) {
            try {
              const parsed = JSON.parse(buffer);
              if (parsed.type === "chunk") {
                 setMsgs((m) => m.map((msg) => msg.id === assistantMsg.id ? { ...msg, content: msg.content + parsed.content } : msg));
              }
            } catch(e) {}
          }
          break;
        }
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || ""; // Keep the incomplete line in the buffer
        
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const parsed = JSON.parse(line);
            if (parsed.type === "meta") {
              const data = parsed.data;
              setMsgs((m) =>
                m.map((msg) =>
                  msg.id === assistantMsg.id
                    ? {
                        ...msg,
                        reasoning: data.reasoning,
                        confidence: data.confidence,
                        sources: data.sources,
                        nextActions: data.nextActions,
                        recommendations: data.recommendations,
                        agentTrace: data.agentTrace,
                        plan: data.plan,
                        fallback: data.fallback,
                      }
                    : msg
                )
              );
              setActiveTrace(data.agentTrace);
            } else if (parsed.type === "chunk") {
              setMsgs((m) =>
                m.map((msg) =>
                  msg.id === assistantMsg.id
                    ? { ...msg, content: msg.content + parsed.content }
                    : msg
                )
              );
            } else if (parsed.type === "done") {
              break;
            }
          } catch (err) {
            console.error("Error parsing NDJSON line", err, "Line:", line);
          }
        }
      }
    } catch (e: any) {
      setMsgs((m) => [
        ...m,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: `Sorry, something went wrong: ${e.message}. Please try again.`,
          timestamp: Date.now(),
        },
      ]);
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 md:px-6 py-3 border-b border-border flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            Multi-Agent AI Chat
          </h1>
          <p className="text-[11px] text-muted-foreground">
            Router → specialists → RAG → Groq LLM → aggregator · every answer is explainable
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={showGraph ? "default" : "outline"}
            onClick={() => setShowGraph((s) => !s)}
            className="gap-1.5 h-7 text-xs"
          >
            <Network className="w-3.5 h-3.5" />
            Workflow
          </Button>
          {msgs.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setMsgs([]);
                setActiveTrace(null);
              }}
              className="h-7 text-xs gap-1.5"
            >
              <RefreshCw className="w-3 h-3" />
              New chat
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Messages */}
        <div className="flex-1 flex flex-col min-w-0">
          <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-4 md:px-6 py-4">
            {msgs.length === 0 ? (
              <EmptyState onPick={(p) => send(p)} />
            ) : (
              <div className="space-y-5 max-w-4xl mx-auto">
                {msgs.map((m) => (
                  <MessageBubble key={m.id} msg={m} onTraceClick={(t) => setActiveTrace(t)} />
                ))}
                {loading && <LoadingIndicator />}
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="border-t border-border p-3 md:p-4">
            <div className="max-w-4xl mx-auto">
              <div className="relative flex items-end gap-2 p-2 rounded-2xl glass border border-border focus-within:border-ring/40 transition-colors">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  rows={1}
                  placeholder="Ask CampusOS AI anything…  (⏎ to send, ⇧⏎ for newline)"
                  className="flex-1 bg-transparent border-0 outline-none resize-none text-sm px-2 py-1.5 max-h-32 placeholder:text-muted-foreground"
                  style={{ minHeight: "32px" }}
                />
                <Button
                  size="icon"
                  onClick={() => send()}
                  disabled={loading || !input.trim()}
                  className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-amber-500 text-black hover:opacity-90 shrink-0"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </div>
              <div className="text-[10px] text-muted-foreground text-center mt-1.5">
                CampusOS AI · 9 specialist agents · grounded by institutional RAG · explainable responses
              </div>
            </div>
          </div>
        </div>

        {/* Workflow side panel */}
        {showGraph && (
          <div className="hidden lg:flex w-80 border-l border-border flex-col bg-sidebar/30">
            <div className="px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Network className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-semibold">Agent Workflow</h3>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5">Live multi-agent collaboration trace</p>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin p-2">
              <div className="h-64 rounded-xl border border-border bg-card/40 mb-3 overflow-hidden">
                <AgentWorkflowGraph steps={activeTrace ?? undefined} active={loading} />
              </div>
              {activeTrace && activeTrace.length > 0 ? (
                <div className="px-1">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5 px-1">
                    Execution Trace
                  </div>
                  <AgentTraceList steps={activeTrace} />
                </div>
              ) : (
                <div className="text-center text-xs text-muted-foreground py-4 px-2">
                  Send a message to see the live workflow trace.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (p: string) => void }) {
  return (
    <div className="max-w-3xl mx-auto pt-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-amber-500 mb-4 shadow-xl shadow-emerald-500/20">
          <Sparkles className="w-8 h-8 text-black" />
        </div>
        <h2 className="text-2xl font-bold">How can I help you today?</h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-lg mx-auto">
          I'll route your question to the right specialist agents, retrieve grounded knowledge, and explain my reasoning.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {SUGGESTED.map((cat) => (
          <div key={cat.category} className="p-4 rounded-2xl glass">
            <div className="text-xs uppercase tracking-wider text-emerald-500 font-semibold mb-2">{cat.category}</div>
            <div className="space-y-1.5">
              {cat.prompts.map((p) => (
                <button
                  key={p}
                  onClick={() => onPick(p)}
                  className="w-full text-left text-sm p-2.5 rounded-lg border border-border bg-card/40 hover:bg-accent/40 hover:border-ring/30 transition-all flex items-center gap-2 group"
                >
                  <Sparkles className="w-3.5 h-3.5 text-muted-foreground group-hover:text-emerald-500 transition-colors shrink-0" />
                  <span className="flex-1">{p}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({ msg, onTraceClick }: { msg: ChatMsg; onTraceClick: (t: TraceStep[]) => void }) {
  const [showReasoning, setShowReasoning] = React.useState(false);
  const [showSources, setShowSources] = React.useState(false);
  const isUser = msg.role === "user";

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end"
      >
        <div className="max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 bg-primary text-primary-foreground text-sm">
          {msg.content}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center shrink-0 mt-0.5">
        <Sparkles className="w-4.5 h-4.5 text-black" />
      </div>
      <div className="flex-1 min-w-0 space-y-3">
        {/* Plan chip */}
        {msg.plan && (
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
              intent: {msg.plan.intent}
            </Badge>
            {msg.plan.agents.map((a) => (
              <Badge key={a} variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20 font-mono">
                {a}
              </Badge>
            ))}
            {msg.fallback && (
              <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">
                fallback heuristic
              </Badge>
            )}
          </div>
        )}

        {/* Answer */}
        <div className="rounded-2xl rounded-tl-md px-4 py-3 bg-card border border-border text-sm leading-relaxed">
          <div className="prose prose-sm prose-invert max-w-none [&_p]:my-1.5 [&_ul]:my-1.5 [&_li]:my-0.5 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mt-2 [&_code]:text-xs [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
        </div>

        {/* Confidence bar */}
        {msg.confidence !== undefined && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">Confidence</span>
            <div className="flex-1 max-w-32 h-1.5 rounded-full bg-muted overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${msg.confidence * 100}%` }}
                transition={{ duration: 0.6 }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-500"
              />
            </div>
            <span className="font-mono font-semibold">{(msg.confidence * 100).toFixed(0)}%</span>
          </div>
        )}

        {/* Reasoning accordion */}
        {msg.reasoning && msg.reasoning.length > 0 && (
          <div className="rounded-xl border border-border bg-card/40 overflow-hidden">
            <button
              onClick={() => setShowReasoning((s) => !s)}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-accent/30 transition-colors"
            >
              <Brain className="w-3.5 h-3.5 text-emerald-500" />
              <span className="font-semibold flex-1 text-left">Step-by-step reasoning ({msg.reasoning.length} steps)</span>
              {showReasoning ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            <AnimatePresence>
              {showReasoning && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-border"
                >
                  <ol className="p-3 space-y-1.5 text-xs">
                    {msg.reasoning.map((r, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="text-muted-foreground leading-relaxed">{r}</span>
                      </li>
                    ))}
                  </ol>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Sources */}
        {msg.sources && msg.sources.length > 0 && (
          <div className="rounded-xl border border-border bg-card/40 overflow-hidden">
            <button
              onClick={() => setShowSources((s) => !s)}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-accent/30 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-semibold flex-1 text-left">Retrieved sources ({msg.sources.length})</span>
              {showSources ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            <AnimatePresence>
              {showSources && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-border"
                >
                  <div className="p-3 space-y-2">
                    {msg.sources.map((s, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-muted/40 border border-border">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                              {s.category}
                            </Badge>
                            <span className="text-xs font-medium">{s.title}</span>
                            {s.section && <span className="text-[10px] text-muted-foreground">· {s.section}</span>}
                          </div>
                          <span className="text-[10px] font-mono text-muted-foreground">
                            {(s.relevance * 100).toFixed(0)}% match
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground line-clamp-2">{s.snippet}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Next actions + recommendations */}
        {(msg.nextActions?.length || msg.recommendations?.length) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {msg.nextActions && msg.nextActions.length > 0 && (
              <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
                <div className="flex items-center gap-1.5 mb-1.5 text-xs font-semibold text-emerald-500">
                  <ListChecks className="w-3.5 h-3.5" />
                  Suggested Next Actions
                </div>
                <ul className="space-y-1">
                  {msg.nextActions.map((a, i) => (
                    <li key={i} className="text-xs flex items-start gap-1.5 text-foreground/80">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {msg.recommendations && msg.recommendations.length > 0 && (
              <div className="p-3 rounded-xl border border-amber-500/20 bg-amber-500/5">
                <div className="flex items-center gap-1.5 mb-1.5 text-xs font-semibold text-amber-500">
                  <Lightbulb className="w-3.5 h-3.5" />
                  Related Recommendations
                </div>
                <ul className="space-y-1">
                  {msg.recommendations.map((r, i) => (
                    <li key={i} className="text-xs flex items-start gap-1.5 text-foreground/80">
                      <Lightbulb className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Action footer */}
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
          {msg.agentTrace && msg.agentTrace.length > 0 && (
            <button
              onClick={() => onTraceClick(msg.agentTrace!)}
              className="hover:text-foreground transition-colors flex items-center gap-1"
            >
              <Network className="w-3 h-3" />
              {msg.agentTrace.length} agent{msg.agentTrace.length !== 1 ? "s" : ""} · {msg.agentTrace.reduce((s, t) => s + t.durationMs, 0)}ms
            </button>
          )}
          <button
            onClick={() => navigator.clipboard.writeText(msg.content)}
            className="hover:text-foreground transition-colors flex items-center gap-1"
          >
            <Copy className="w-3 h-3" />
            Copy
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function LoadingIndicator() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center shrink-0 mt-0.5">
        <Sparkles className="w-4.5 h-4.5 text-black" />
      </div>
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
          <span className="text-muted-foreground">Agents collaborating…</span>
        </div>
        <div className="space-y-1.5">
          {["Detecting intent", "Selecting specialist agents", "Retrieving RAG context", "Calling Groq LLM", "Aggregating response"].map((step, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.4 }}
              className="flex items-center gap-2 text-xs text-muted-foreground"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {step}…
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
