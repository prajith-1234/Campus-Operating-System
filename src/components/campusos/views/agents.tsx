"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AgentWorkflowGraph } from "@/components/campusos/agents/agent-workflow";
import { AGENTS, AgentId } from "@/lib/ai/agents";
import {
  Network,
  Cpu,
  Database,
  BookOpenCheck,
  Zap,
  Activity,
  GraduationCap,
  Briefcase,
  Compass,
  Library,
  CalendarClock,
  BarChart3,
  BellRing,
} from "lucide-react";

const ICONS: Record<string, any> = {
  Network,
  GraduationCap,
  Briefcase,
  Compass,
  Library,
  CalendarClock,
  BarChart3,
  BellRing,
  BookOpenCheck,
};

export function AgentsView() {
  const [data, setData] = React.useState<{ agents: any[]; ragIndex: any } | null>(null);

  React.useEffect(() => {
    fetch("/api/agents").then((r) => r.json()).then(setData).catch(() => {});
  }, []);

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Agent Workflow</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Visualizing the LangGraph-style multi-agent collaboration. The Router orchestrates 8 specialist agents, each grounded by the RAG knowledge base.
        </p>
      </div>

      {/* Workflow graph */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Network className="w-4 h-4 text-emerald-500" /> Live Workflow Topology
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
              <span className="relative flex h-1.5 w-1.5 mr-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              All agents online
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[440px] rounded-xl border border-border bg-card/40 overflow-hidden">
            <AgentWorkflowGraph />
          </div>
        </CardContent>
      </Card>

      {/* Pipeline visualization */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" /> Orchestration Pipeline
          </CardTitle>
          <p className="text-[11px] text-muted-foreground">User query → Router → RAG → Specialists → Aggregator → Explainable response</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
            {[
              { label: "JWT Auth", icon: Cpu, color: "oklch(0.7 0.18 280)" },
              { label: "Router Agent", icon: Network, color: "oklch(0.72 0.17 162)" },
              { label: "Intent Detect", icon: Activity, color: "oklch(0.8 0.15 75)" },
              { label: "RAG Retrieve", icon: BookOpenCheck, color: "oklch(0.72 0.15 200)" },
              { label: "Specialist Agents", icon: Cpu, color: "oklch(0.72 0.2 350)" },
              { label: "Groq LLM", icon: Zap, color: "oklch(0.8 0.15 75)" },
              { label: "Aggregator", icon: Database, color: "oklch(0.72 0.17 162)" },
            ].map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="relative p-3 rounded-xl border border-border bg-card/40 text-center"
                >
                  <div className="w-8 h-8 rounded-lg mx-auto mb-1.5 flex items-center justify-center" style={{ backgroundColor: `${step.color}20`, color: step.color }}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-medium">{step.label}</div>
                  {i < 6 && (
                    <div className="hidden md:block absolute -right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">→</div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Agent cards */}
      <div>
        <div className="text-xs uppercase tracking-wider text-emerald-500 font-semibold mb-3">Specialist Agents</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {(data?.agents ?? Object.values(AGENTS)).filter((a: any) => a.id !== "router").map((agent: any, i: number) => {
            const Icon = ICONS[agent.icon] ?? Network;
            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Card className="h-full hover:border-ring/30 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${agent.color}20`, color: agent.color }}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm">{agent.name}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">{agent.id}</div>
                      </div>
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[9px] shrink-0">
                        online
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-2.5">{agent.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {agent.capabilities.slice(0, 4).map((c: string) => (
                        <Badge key={c} variant="outline" className="text-[9px] px-1.5 py-0">
                          {c}
                        </Badge>
                      ))}
                      {agent.capabilities.length > 4 && (
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0 text-muted-foreground">
                          +{agent.capabilities.length - 4} more
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* RAG index stats */}
      {data?.ragIndex && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Database className="w-4 h-4 text-purple-500" /> RAG Knowledge Index
            </CardTitle>
            <p className="text-[11px] text-muted-foreground">ChromaDB vector store · BAAI/bge-small-en-v1.5 embeddings · in-memory TF-IDF fallback for demo</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-card/40 border border-border text-center">
                <div className="text-2xl font-bold text-emerald-500">{data.ragIndex.totalDocuments}</div>
                <div className="text-[10px] text-muted-foreground">Documents</div>
              </div>
              <div className="p-3 rounded-lg bg-card/40 border border-border text-center">
                <div className="text-2xl font-bold text-amber-500">{data.ragIndex.totalChunks}</div>
                <div className="text-[10px] text-muted-foreground">Chunks indexed</div>
              </div>
              <div className="p-3 rounded-lg bg-card/40 border border-border text-center">
                <div className="text-2xl font-bold text-purple-500">{data.ragIndex.vocabularySize}</div>
                <div className="text-[10px] text-muted-foreground">Vocabulary size</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
