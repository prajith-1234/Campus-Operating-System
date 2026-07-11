"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { AgentId, AGENTS } from "@/lib/ai/agents";
import {
  Network,
  GraduationCap,
  Briefcase,
  Compass,
  Library,
  CalendarClock,
  BarChart3,
  BellRing,
  BookOpenCheck,
  Loader2,
  Check,
  ChevronRight,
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

export interface TraceStep {
  agent: AgentId;
  task: string;
  durationMs: number;
  outputPreview: string;
  status?: "pending" | "running" | "done";
}

export function AgentWorkflowGraph({
  steps,
  active = false,
}: {
  steps?: TraceStep[];
  active?: boolean;
}) {
  // If no steps provided, show all agents in idle state
  const hasSteps = steps && steps.length > 0;
  const agentsToShow: { agent: AgentId; status: "pending" | "running" | "done" }[] = hasSteps
    ? steps!.map((s) => ({ agent: s.agent, status: s.status ?? "done" }))
    : (Object.keys(AGENTS) as AgentId[])
        .filter((a) => a !== "router")
        .map((agent) => ({ agent, status: "pending" as const }));

  return (
    <div className="relative w-full h-full p-6 overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 grid-bg opacity-40" />

      <div className="relative h-full flex flex-col items-center justify-center gap-4">
        {/* Router (top) */}
        <AgentNode
          agentId="router"
          status={active ? "running" : "done"}
          label="Router Agent"
          sublabel="Intent · Plan · Aggregate"
          highlighted
        />

        {/* Connector lines */}
        <div className="relative w-full max-w-3xl">
          <svg className="absolute -top-2 left-1/2 -translate-x-1/2 w-full h-4" viewBox="0 0 100 4" preserveAspectRatio="none">
            <line x1="50" y1="0" x2="50" y2="4" stroke="oklch(0.72 0.17 162)" strokeWidth="0.4" strokeDasharray="0.6 0.6" />
          </svg>
        </div>

        {/* Specialist agents fan-out */}
        <div className="flex flex-wrap items-start justify-center gap-3 max-w-4xl">
          {agentsToShow.map(({ agent, status }, idx) => {
            const def = AGENTS[agent];
            return (
              <motion.div
                key={agent}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <AgentNode
                  agentId={agent}
                  status={hasSteps ? status : active ? "running" : "pending"}
                  label={def.shortName}
                  sublabel={def.capabilities[0]}
                  compact
                />
              </motion.div>
            );
          })}
        </div>

        {/* Aggregation flow */}
        <div className="relative w-full max-w-3xl mt-2">
          <svg className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-4" viewBox="0 0 100 4" preserveAspectRatio="none">
            <line x1="50" y1="0" x2="50" y2="4" stroke="oklch(0.72 0.17 162)" strokeWidth="0.4" strokeDasharray="0.6 0.6" />
          </svg>
        </div>

        {/* Output */}
        <div className="mt-1 px-4 py-2 rounded-lg glass text-xs text-center">
          <div className="text-muted-foreground font-mono mb-0.5">Final Explainable Response</div>
          <div className="text-foreground/80 text-[11px]">Answer · Reasoning · Confidence · Sources · Next Actions</div>
        </div>
      </div>
    </div>
  );
}

function AgentNode({
  agentId,
  status,
  label,
  sublabel,
  highlighted,
  compact,
}: {
  agentId: AgentId;
  status: "pending" | "running" | "done";
  label: string;
  sublabel: string;
  highlighted?: boolean;
  compact?: boolean;
}) {
  const def = AGENTS[agentId];
  const Icon = ICONS[def.icon] ?? Network;
  const color = def.color;

  return (
    <motion.div
      animate={status === "running" ? { scale: [1, 1.04, 1] } : { scale: 1 }}
      transition={{ repeat: status === "running" ? Infinity : 0, duration: 1.2 }}
      className={cn(
        "relative rounded-xl border transition-all",
        compact ? "w-28 p-2.5" : "w-44 p-3.5",
        status === "pending" && "border-border bg-muted/30 opacity-60",
        status === "running" && "border-foreground/20 bg-card shadow-lg",
        status === "done" && "border-foreground/15 bg-card",
        highlighted && "border-primary/40 bg-accent/40"
      )}
      style={
        status !== "pending"
          ? {
              boxShadow: `0 0 0 1px ${color}30, 0 8px 24px ${color}15`,
            }
          : undefined
      }
    >
      {/* status indicator */}
      <div className="absolute -top-1.5 -right-1.5">
        {status === "done" && (
          <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
            <Check className="w-3 h-3 text-black" />
          </div>
        )}
        {status === "running" && (
          <div className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center">
            <Loader2 className="w-3 h-3 text-black animate-spin" />
          </div>
        )}
        {status === "pending" && (
          <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/40 border border-background" />
        )}
      </div>

      <div className="flex items-center gap-2">
        <div
          className={cn("rounded-lg flex items-center justify-center shrink-0", compact ? "w-7 h-7" : "w-9 h-9")}
          style={{ backgroundColor: `${color}20`, color }}
        >
          <Icon className={compact ? "w-3.5 h-3.5" : "w-4.5 h-4.5"} />
        </div>
        <div className="min-w-0">
          <div className={cn("font-semibold truncate", compact ? "text-[11px]" : "text-sm")}>{label}</div>
          <div className={cn("text-muted-foreground truncate", compact ? "text-[9px]" : "text-[10px]")}>{sublabel}</div>
        </div>
      </div>

      {/* Active ring */}
      {status === "running" && (
        <div
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{
            boxShadow: `inset 0 0 0 1px ${color}`,
          }}
        />
      )}
    </motion.div>
  );
}

export function AgentTraceList({ steps }: { steps: TraceStep[] }) {
  return (
    <div className="space-y-2">
      {steps.map((s, i) => {
        const def = AGENTS[s.agent];
        const Icon = ICONS[def.icon] ?? Network;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card/50"
          >
            <div className="rounded-lg w-8 h-8 flex items-center justify-center shrink-0" style={{ backgroundColor: `${def.color}20`, color: def.color }}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{def.name}</span>
                <span className="text-[10px] text-muted-foreground font-mono">· {s.durationMs}ms</span>
              </div>
              <div className="text-[11px] text-muted-foreground mb-1">{s.task}</div>
              <div className="text-xs text-foreground/80 line-clamp-3">{s.outputPreview}</div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
          </motion.div>
        );
      })}
    </div>
  );
}
