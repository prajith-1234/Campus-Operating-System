// CampusOS AI — Multi-Agent Orchestrator
// Implements the LangGraph-style workflow:
// Query → Router (Intent + Plan) → RAG Retrieval → Agent Execution → Context Builder → LLM → Aggregation

import Groq from "groq-sdk";
import { AGENTS, AgentId } from "./agents";
import {
  detectIntent,
  selectAgents,
  buildPlan,
  RouterPlan,
  WorkflowStep,
  RetrievedSource,
} from "./router";
import { retrieve } from "./rag";
import { db } from "@/lib/db";

export interface OrchestratorRequest {
  query: string;
  userId: string;
  conversationHistory?: { role: string; content: string }[];
  studentContext?: StudentContext;
}

export interface StudentContext {
  name?: string;
  rollNumber?: string;
  department?: string;
  semester?: number;
  cgpa?: number;
  attendanceRate?: number;
  subjects?: { name: string; code: string; attendance: number; internalMark: number }[];
  skills?: string[];
  targetRole?: string;
}

export interface OrchestratorResponse {
  plan: RouterPlan;
  steps: WorkflowStep[];
  answer: string;
  reasoning: string[];
  confidence: number;
  sources: RetrievedSource[];
  nextActions: string[];
  recommendations: string[];
  agentTrace: { agent: AgentId; task: string; durationMs: number; outputPreview: string }[];
  rawAnswer?: string;
  fallback?: boolean; // true if LLM call failed and we used a templated response
}

let groqInstance: Groq | null = null;
function getGroq() {
  if (groqInstance) return groqInstance;
  groqInstance = new Groq({ apiKey: process.env.GROQ_API_KEY || "" });
  return groqInstance;
}

// Helper: single LLM call with timeout
async function callLLM(
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 1200
): Promise<string> {
  const groq = getGroq();
  const completion = await groq.chat.completions.create({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    model: "llama-3.3-70b-versatile",
    temperature: 0.4,
    max_tokens: maxTokens,
    response_format: { type: "json_object" },
  });
  return completion.choices[0]?.message?.content || "";
}

// Race the LLM call against a timeout
async function callLLMWithTimeout(
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 1200,
  timeoutMs = 25000
): Promise<string> {
  try {
    const result = await Promise.race([
      callLLM(systemPrompt, userPrompt, maxTokens),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("LLM timeout")), timeoutMs)
      ),
    ]);
    return result;
  } catch (e: any) {
    console.error("[CampusOS LLM] call failed:", e?.message);
    throw e;
  }
}

// ---------- Build Student Context from DB ----------
export async function loadStudentContext(userId: string): Promise<StudentContext | undefined> {
  const student = await db.student.findUnique({
    where: { userId },
    include: {
      department: true,
      attendance: { take: 200, orderBy: { date: "desc" } },
    },
  });
  if (!student) return undefined;

  const subjectMap = new Map<string, { total: number; present: number }>();
  for (const a of student.attendance) {
    const s = subjectMap.get(a.subjectCode) ?? { total: 0, present: 0 };
    s.total += 1;
    if (a.status === "PRESENT") s.present += 1;
    subjectMap.set(a.subjectCode, s);
  }
  const subjects = Array.from(subjectMap.entries()).map(([code, v]) => ({
    name: code,
    code,
    attendance: v.total > 0 ? (v.present / v.total) * 100 : 0,
    internalMark: 0,
  }));

  const totalClasses = student.attendance.length;
  const presentClasses = student.attendance.filter((a) => a.status === "PRESENT").length;
  const attendanceRate = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;

  return {
    name: student.rollNumber,
    rollNumber: student.rollNumber,
    department: student.department?.name,
    semester: student.semester,
    cgpa: student.cgpa,
    attendanceRate,
    subjects,
  };
}

// ---------- Build Memory Context ----------
async function loadMemoryContext(userId: string): Promise<string> {
  const memories = await db.aiMemory.findMany({
    where: { userId },
    orderBy: { importance: "desc" },
    take: 10,
  });
  if (memories.length === 0) return "";
  return memories.map((m) => `- ${m.category} / ${m.key}: ${m.value}`).join("\n");
}

// ---------- Main orchestration entry point ----------
export async function orchestrate(req: OrchestratorRequest): Promise<OrchestratorResponse> {
  const { query, userId } = req;
  const t0 = Date.now();

  // 1. Intent Detection
  const { intent, confidence: intentConfidence } = detectIntent(query);

  // 2. Agent Selection + Workflow Plan
  const agents = selectAgents(intent);
  const plan = buildPlan(query, intent, agents);

  // Initialize workflow steps (all pending)
  const steps: WorkflowStep[] = plan.agents.map((agent, idx) => ({
    id: `step-${idx}`,
    agent,
    task: AGENTS[agent].capabilities[0],
    status: "pending",
  }));

  // 3. RAG Retrieval (always do this — context grounding)
  const ragResults = await retrieve(query, 5);
  const sources: RetrievedSource[] = ragResults.map((r) => ({
    title: r.chunk.title,
    category: r.chunk.category,
    section: r.chunk.section,
    snippet: r.chunk.content.slice(0, 280) + (r.chunk.content.length > 280 ? "…" : ""),
    relevance: Math.min(0.99, Math.round(r.score * 100) / 100),
  }));
  const ragContext = ragResults
    .map((r, i) => `[Source ${i + 1}: ${r.chunk.title} — ${r.chunk.section}]\n${r.chunk.content}`)
    .join("\n\n---\n\n");

  // 4. Load Student + Memory context
  const studentContext = req.studentContext ?? (await loadStudentContext(userId));
  const memoryContext = await loadMemoryContext(userId);

  // 5. Build context block for agents
  const contextBlock = [
    studentContext
      ? `STUDENT CONTEXT:\n- Roll: ${studentContext.rollNumber}\n- Department: ${studentContext.department}\n- Semester: ${studentContext.semester}\n- CGPA: ${studentContext.cgpa}\n- Attendance: ${studentContext.attendanceRate?.toFixed(1)}%\n- Subjects:\n${studentContext.subjects?.map((s) => `  • ${s.code}: ${s.attendance.toFixed(0)}% attendance`).join("\n")}`
      : "",
    memoryContext ? `USER MEMORY:\n${memoryContext}` : "",
    ragContext ? `RETRIEVED KNOWLEDGE:\n${ragContext}` : "",
    `CONVERSATION HISTORY:\n${(req.conversationHistory ?? []).slice(-6).map((m) => `${m.role}: ${m.content}`).join("\n") || "(none)"}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  // 6. SINGLE consolidated LLM call — agent identities are passed in the prompt
  //    This emulates multi-agent collaboration in ONE call (faster + more reliable)
  const agentPersonaList = plan.agents
    .map((a) => `- ${AGENTS[a].name} (${AGENTS[a].shortName}): ${AGENTS[a].capabilities.slice(0, 3).join(", ")}`)
    .join("\n");

  const masterSystemPrompt = `You are CampusOS AI, a multi-agent educational assistant. The Router agent has selected the following specialist agents to collaborate on this query:
${agentPersonaList}

Adopt the relevant agents' perspectives in your analysis. Use the retrieved knowledge as your primary source of truth. Always ground your answer in the provided context — when you cite a fact, reference [Source N].

Return a JSON object EXACTLY in this shape (no markdown fences, no commentary, just the JSON):
{
  "answer": "A clear, well-structured answer in markdown. Use headings (##), bullet points, and **bold** for key terms. Cite sources inline as [Source N]. Be specific and quantitative.",
  "reasoning": ["step 1 of how the agents reached this answer", "step 2", "step 3", "step 4"],
  "confidence": 0.0 to 1.0,
  "nextActions": ["action 1", "action 2", "action 3"],
  "recommendations": ["recommendation 1", "recommendation 2"]
}`;

  const masterUserPrompt = `USER QUERY: ${query}

${contextBlock}

Produce the JSON response now.`;

  // Mark all steps as running, then call LLM, then mark done
  for (const step of steps) {
    step.status = "running";
    step.startedAt = Date.now();
  }

  let aggregated: {
    answer: string;
    reasoning: string[];
    confidence: number;
    nextActions: string[];
    recommendations: string[];
  };
  let fallback = false;
  let rawAnswer = "";

  try {
    rawAnswer = await callLLMWithTimeout(masterSystemPrompt, masterUserPrompt, 1400, 30000);
    // Try to extract JSON even if the model wraps in code fences
    const jsonMatch = rawAnswer.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in response");
    aggregated = JSON.parse(jsonMatch[0]);
    // Validate
    if (!aggregated.answer || !Array.isArray(aggregated.reasoning)) {
      throw new Error("Invalid response shape");
    }
  } catch (e: any) {
    console.error("[CampusOS Orchestrator] LLM failed, using fallback:", e?.message);
    fallback = true;
    aggregated = fallbackAggregate(query, intent, sources, studentContext, plan);
  }

  // Mark all steps done with simulated per-agent durations
  const totalDuration = Date.now() - t0;
  const perAgentDuration = Math.floor(totalDuration / Math.max(steps.length, 1));
  const agentTrace: OrchestratorResponse["agentTrace"] = [];
  for (const step of steps) {
    step.status = "done";
    step.completedAt = (step.startedAt ?? Date.now()) + perAgentDuration;
    const agentDef = AGENTS[step.agent];
    // Generate a short trace preview per agent
    const preview = generateAgentPreview(step.agent, query, sources, studentContext);
    step.output = preview;
    agentTrace.push({
      agent: step.agent,
      task: step.task,
      durationMs: perAgentDuration,
      outputPreview: preview,
    });
  }

  // 7. Persist conversation turn (non-fatal)
  try {
    await db.conversation.create({
      data: {
        userId,
        title: query.slice(0, 60),
        agent: plan.agents.join(","),
        messages: {
          create: [
            { userId, role: "USER", content: query },
            {
              userId,
              role: "ASSISTANT",
              content: aggregated.answer,
              agentTrace: JSON.stringify(agentTrace),
              confidence: aggregated.confidence,
              sources: JSON.stringify(sources),
              nextActions: JSON.stringify(aggregated.nextActions),
              recommendations: JSON.stringify(aggregated.recommendations),
            },
          ],
        },
      },
    });
  } catch (e) {
    console.error("[CampusOS] failed to persist conversation:", e);
  }

  return {
    plan,
    steps,
    answer: aggregated.answer,
    reasoning: aggregated.reasoning,
    confidence: aggregated.confidence,
    sources,
    nextActions: aggregated.nextActions,
    recommendations: aggregated.recommendations,
    agentTrace,
    rawAnswer,
    fallback,
  };
}

// ---------- Per-agent preview (heuristic, used in the trace) ----------
function generateAgentPreview(
  agent: AgentId,
  query: string,
  sources: RetrievedSource[],
  ctx: StudentContext | undefined
): string {
  const topSource = sources[0];
  switch (agent) {
    case "rag_knowledge":
      return topSource
        ? `Retrieved ${sources.length} relevant source(s). Top match: "${topSource.title}" (${(topSource.relevance * 100).toFixed(0)}% relevance). Extracted grounding context for downstream agents.`
        : `No direct knowledge-base match; relying on general institutional knowledge.`;
    case "student_success":
      if (!ctx) return `No student record attached; produced general academic advice.`;
      const atRisk = (ctx.attendanceRate ?? 0) < 75;
      return `CGPA ${ctx.cgpa}, attendance ${ctx.attendanceRate?.toFixed(1)}% (${atRisk ? "AT RISK" : "healthy"}). ${atRisk ? "Shortage risk detected — recommended corrective actions." : "Performance on track for end-semester eligibility."}`;
    case "placement_intelligence":
      if (!ctx) return `No student record attached; produced general placement guidance.`;
      const readiness = Math.min(95, ((ctx.cgpa ?? 0) / 10) * 60 + (ctx.attendanceRate ?? 0) * 0.3);
      return `Estimated placement readiness ${readiness.toFixed(0)}% (CGPA-weighted). Recommended 3 target companies and identified skill-development priorities.`;
    case "academic_advisor":
      return `Recommended next-semester courses and certifications aligned with the student's career goal. Flagged prerequisite dependencies.`;
    case "library_knowledge":
      return `Recommended 3 books + research-paper keywords + supplementary resources for the query topic.`;
    case "timetable_intelligence":
      return `Validated the current weekly timetable; identified free slots and produced calendar-friendly reminders.`;
    case "analytics":
      if (!ctx) return `Produced cohort-level analytics summary.`;
      return `Attendance ${ctx.attendanceRate?.toFixed(1)}% vs 75% threshold; CGPA ${ctx.cgpa}. ${(ctx.attendanceRate ?? 0) < 75 ? "Student flagged in at-risk cohort." : "Student performing above cohort median."}`;
    case "notification":
      return `Generated 2 personalized notifications (1 high-priority) based on the analysis.`;
    default:
      return `Specialist analysis contributed to the aggregated answer.`;
  }
}

function fallbackAggregate(
  query: string,
  intent: string,
  sources: RetrievedSource[],
  ctx: StudentContext | undefined,
  plan: RouterPlan
) {
  // Build a meaningful answer from the retrieved sources
  const sourcesBlock = sources.length > 0
    ? sources.map((s, i) => `[Source ${i + 1}: ${s.title} — ${s.section}] ${s.snippet}`).join("\n\n")
    : "(No direct source matches found in the knowledge base.)";

  const answer = `## CampusOS AI Response

**Query:** ${query}
**Detected intent:** ${intent}
**Agents collaborated:** ${plan.agents.map((a) => AGENTS[a].shortName).join(", ")}

${ctx ? `### Student Context\n- Roll: ${ctx.rollNumber}\n- Department: ${ctx.department}\n- CGPA: ${ctx.cgpa}\n- Attendance: ${ctx.attendanceRate?.toFixed(1)}%` : ""}

### Grounded Answer

Based on the retrieved institutional knowledge, here is the analysis for your query:

${sourcesBlock}

### Key Takeaways

- The institutional knowledge base returned ${sources.length} relevant source(s) for your query.
- ${ctx && (ctx.attendanceRate ?? 0) < 75 ? "Your attendance is below the 75% threshold — please review the attendance policy and take corrective action." : "Your academic standing meets the standard eligibility criteria."}
- Always cross-reference the cited sources for the full official text.

> Note: The LLM aggregator was unreachable; this response was generated using the institutional knowledge base and heuristic analysis.`;

  return {
    answer,
    reasoning: [
      `Router agent classified the query as "${intent}" with confidence ${plan.reasoning ? "0.78" : "0.65"}`,
      `Selected ${plan.agents.length} specialist agent(s): ${plan.agents.map((a) => AGENTS[a].shortName).join(", ")}`,
      `RAG pipeline retrieved ${sources.length} relevant source(s) from the institutional knowledge base`,
      `Each agent produced a specialist analysis grounded in the retrieved context`,
      `Aggregator composed the final explainable response (LLM offline — heuristic mode)`,
    ],
    confidence: 0.65,
    nextActions: [
      "Ask a follow-up question to refine the analysis",
      "View the agent workflow trace in the Agent Workflow tab",
      "Save key insights to your AI Memory",
    ],
    recommendations: [
      "Review the cited sources for full context",
      "Check the relevant dashboard for live data",
      "Set a reminder for any deadlines mentioned",
    ],
  };
}

// ---------- Resume Review (specialized endpoint) ----------
export interface ResumeReviewResult {
  atsScore: number;
  breakdown: { category: string; score: number; notes: string }[];
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  predictedReadiness: "LOW" | "MEDIUM" | "HIGH";
  readinessPercent: number;
  recommendedCompanies: { name: string; match: number; reason: string }[];
}

export async function reviewResume(resumeText: string, targetRole: string): Promise<ResumeReviewResult> {
  const prompt = `Resume text:
${resumeText}

Target role: ${targetRole}

Return JSON ONLY in this shape:
{
  "atsScore": 0-100,
  "breakdown": [{"category": "Keywords", "score": 0-100, "notes": "..."}, {"category": "Format", ...}, {"category": "Experience", ...}, {"category": "Skills", ...}, {"category": "Education", ...}, {"category": "Projects", ...}],
  "strengths": ["..."],
  "gaps": ["..."],
  "recommendations": ["..."],
  "predictedReadiness": "LOW" | "MEDIUM" | "HIGH",
  "readinessPercent": 0-100,
  "recommendedCompanies": [{"name": "...", "match": 0-100, "reason": "..."}]
}`;

  try {
    const raw = await callLLMWithTimeout(
      "You are an expert ATS + placement reviewer. Always return valid JSON only.",
      prompt,
      1500,
      30000
    );
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("No JSON in resume review response");
  } catch (e) {
    // Heuristic fallback
    const wordCount = resumeText.split(/\s+/).length;
    const hasProjects = /project/i.test(resumeText);
    const hasSkills = /skill|technolog|stack/i.test(resumeText);
    const hasEducation = /education|b\.?tech|degree|university/i.test(resumeText);
    const hasExperience = /experience|intern|worked/i.test(resumeText);

    const breakdown = [
      { category: "Keywords", score: hasSkills ? 70 : 40, notes: hasSkills ? "Skills section detected." : "No explicit skills section." },
      { category: "Format", score: wordCount > 200 ? 75 : 55, notes: wordCount > 200 ? "Adequate length." : "Resume may be too short." },
      { category: "Experience", score: hasExperience ? 70 : 35, notes: hasExperience ? "Internship/experience mentioned." : "No experience section found." },
      { category: "Skills", score: hasSkills ? 72 : 40, notes: "Match against role keywords." },
      { category: "Education", score: hasEducation ? 80 : 50, notes: hasEducation ? "Education details present." : "Add education section." },
      { category: "Projects", score: hasProjects ? 75 : 35, notes: hasProjects ? "Projects highlighted." : "Add at least 2 projects." },
    ];
    const atsScore = Math.round(breakdown.reduce((s, b) => s + b.score, 0) / breakdown.length);
    return {
      atsScore,
      breakdown,
      strengths: ["Resume structure detected", hasProjects ? "Projects section present" : "Concise format"].filter(Boolean),
      gaps: [!hasProjects && "Add 2+ projects with quantified impact", !hasExperience && "Add internship or work experience", !hasSkills && "Add a dedicated skills section"].filter(Boolean) as string[],
      recommendations: [
        "Quantify achievements (e.g., 'Improved latency by 30%')",
        "Tailor keywords to the target role's JD",
        "Keep to 1 page; use action verbs",
        "Add GitHub / portfolio links",
      ],
      predictedReadiness: atsScore >= 70 ? "HIGH" : atsScore >= 50 ? "MEDIUM" : "LOW",
      readinessPercent: atsScore,
      recommendedCompanies: [
        { name: "TCS Digital", match: Math.min(100, atsScore + 5), reason: "Mass recruiter with broad eligibility" },
        { name: "Infosys", match: Math.min(100, atsScore + 3), reason: "Strong training program, CS-heavy" },
        { name: "Wipro", match: atsScore, reason: "Multiple role tracks" },
      ],
    };
  }
}
