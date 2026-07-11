// CampusOS AI — LangGraph-style Router & Workflow Orchestrator
// Implements: Intent Detection → Agent Selection → Task Planning → Agent Execution → Response Aggregation

import { AGENTS, AgentId, AGENT_LIST } from "./agents";

export interface WorkflowStep {
  id: string;
  agent: AgentId;
  task: string;
  status: "pending" | "running" | "done" | "skipped";
  output?: string;
  startedAt?: number;
  completedAt?: number;
}

export interface RouterPlan {
  intent: string;
  agents: AgentId[];
  reasoning: string;
  steps: string[];
}

export interface RetrievedSource {
  title: string;
  category: string;
  snippet: string;
  relevance: number;
  section?: string;
}

export interface AggregatedResponse {
  answer: string;
  reasoning: string[];
  confidence: number;
  sources: RetrievedSource[];
  nextActions: string[];
  recommendations: string[];
  agentTrace: { agent: AgentId; task: string; duration: number; output: string }[];
}

// -------- Intent Detection --------
// Lightweight rule + keyword-based intent classifier (no external LLM call needed for routing)
const INTENT_KEYWORDS: Record<string, string[]> = {
  gpa: ["gpa", "cgpa", "grade", "grades", "marks", "score", "percentage"],
  attendance: ["attendance", "absent", "present", "shortage", "bunk", "skip"],
  exam: ["exam", "semester", "internal", "external", "readiness", "prepare"],
  study: ["study", "learn", "plan", "roadmap", "schedule", "weak"],
  resume: ["resume", "cv", "ats", "cover letter"],
  interview: ["interview", "hr", "technical round", "coding round"],
  placement: ["placement", "placed", "eligible", "company", "recruiter", "package"],
  career: ["career", "job", "role", "future", "ambition"],
  course: ["course", "elective", "subject", "register", "semester plan"],
  certification: ["certification", "certificate", "aws", "google", "coursera", "udemy"],
  higher_studies: ["ms", "mba", "phd", "gre", "ielts", "toefl", "abroad"],
  book: ["book", "library", "borrow", "novel", "textbook"],
  research: ["research", "paper", "arxiv", "ieee", "journal", "citation"],
  timetable: ["timetable", "schedule", "slot", "free period", "class timing"],
  analytics: ["analytics", "trend", "dashboard", "insight", "kpi", "statistics"],
  policy: ["policy", "rule", "regulation", "eligibility criteria", "handbook"],
  calendar: ["calendar", "holiday", "academic calendar", "semester dates"],
  circular: ["circular", "notice", "announcement"],
  syllabus: ["syllabus", "curriculum", "topics", "unit"],
  notify: ["notify", "alert", "remind", "reminder", "warning"],
};

export function detectIntent(query: string): { intent: string; confidence: number } {
  const q = query.toLowerCase();
  const scores: Record<string, number> = {};

  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (q.includes(kw)) {
        // longer keywords weigh more
        score += kw.length > 4 ? 2 : 1;
      }
    }
    if (score > 0) scores[intent] = score;
  }

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  if (sorted.length === 0) return { intent: "general", confidence: 0.3 };

  const total = sorted.reduce((sum, [, s]) => sum + s, 0);
  const [topIntent, topScore] = sorted[0];
  return { intent: topIntent, confidence: Math.min(0.95, 0.5 + topScore / total + topScore * 0.1) };
}

// -------- Agent Selection --------
// Maps intents → specialist agents. Multiple agents can be selected for collaboration.
const INTENT_TO_AGENTS: Record<string, AgentId[]> = {
  gpa: ["student_success", "analytics"],
  attendance: ["student_success", "analytics", "notification"],
  exam: ["student_success", "timetable_intelligence", "rag_knowledge"],
  study: ["student_success", "academic_advisor", "library_knowledge"],
  resume: ["placement_intelligence"],
  interview: ["placement_intelligence"],
  placement: ["placement_intelligence", "analytics"],
  career: ["placement_intelligence", "academic_advisor"],
  course: ["academic_advisor", "timetable_intelligence"],
  certification: ["academic_advisor", "placement_intelligence"],
  higher_studies: ["academic_advisor", "placement_intelligence"],
  book: ["library_knowledge"],
  research: ["library_knowledge", "rag_knowledge"],
  timetable: ["timetable_intelligence"],
  analytics: ["analytics"],
  policy: ["rag_knowledge"],
  calendar: ["rag_knowledge", "timetable_intelligence"],
  circular: ["rag_knowledge", "notification"],
  syllabus: ["rag_knowledge", "library_knowledge"],
  notify: ["notification"],
  general: ["rag_knowledge", "student_success"],
};

export function selectAgents(intent: string): AgentId[] {
  const agents = INTENT_TO_AGENTS[intent] ?? ["rag_knowledge", "student_success"];
  // dedupe + always include rag_knowledge for grounding (unless already there)
  const set = new Set<AgentId>(agents);
  return Array.from(set);
}

// -------- Task Planning --------
export function buildPlan(query: string, intent: string, agents: AgentId[]): RouterPlan {
  const steps: string[] = [];
  steps.push(`Router: Detected intent "${intent}" from user query`);
  steps.push(`Router: Selected ${agents.length} agent(s): ${agents.map((a) => AGENTS[a].shortName).join(", ")}`);

  // Always ground first if RAG is involved
  const orderedAgents = [...agents];
  if (orderedAgents.includes("rag_knowledge") && orderedAgents[0] !== "rag_knowledge") {
    orderedAgents.splice(orderedAgents.indexOf("rag_knowledge"), 1);
    orderedAgents.unshift("rag_knowledge");
    steps.push("Router: Reordered RAG agent to run first for context grounding");
  }

  steps.push(
    ...orderedAgents.map(
      (a) => `${AGENTS[a].shortName}: ${AGENTS[a].capabilities[0]} — working on the query`
    )
  );
  steps.push("Router: Aggregating agent outputs into final explainable response");

  return {
    intent,
    agents: orderedAgents,
    reasoning: `Query classified as "${intent}". Multi-agent collaboration plan built with ${orderedAgents.length} specialist agent(s).`,
    steps,
  };
}

// -------- Workflow Execution --------
// Each agent's "execution" produces a trace entry. The actual LLM call happens in orchestrator.ts.
export function initWorkflow(plan: RouterPlan): WorkflowStep[] {
  return plan.agents.map((agent, idx) => ({
    id: `step-${idx}`,
    agent,
    task: AGENTS[agent].capabilities[0],
    status: "pending" as const,
  }));
}

export function getWorkflowDuration(steps: WorkflowStep[]): number {
  return steps.reduce((sum, s) => sum + (s.completedAt && s.startedAt ? s.completedAt - s.startedAt : 0), 0);
}

export function getAgentColor(agent: AgentId): string {
  return AGENTS[agent].color;
}

export { AGENT_LIST, AGENTS };
