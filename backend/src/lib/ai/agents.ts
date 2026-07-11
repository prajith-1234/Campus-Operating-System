// CampusOS AI — Agent System Definitions
// Defines all 9 AI agents with their capabilities, system prompts, and intents.

export type AgentId =
  | "router"
  | "student_success"
  | "placement_intelligence"
  | "academic_advisor"
  | "library_knowledge"
  | "timetable_intelligence"
  | "analytics"
  | "notification"
  | "rag_knowledge";

export interface AgentDef {
  id: AgentId;
  name: string;
  shortName: string;
  description: string;
  icon: string; // lucide icon name
  color: string; // oklch color string
  capabilities: string[];
  systemPrompt: string;
  // Intents this agent can handle — used by Router for agent selection
  intents: string[];
}

export const AGENTS: Record<AgentId, AgentDef> = {
  router: {
    id: "router",
    name: "Router Agent",
    shortName: "Router",
    description:
      "Central orchestrator. Detects intent, plans the workflow, delegates to specialist agents, and aggregates responses into a single explainable answer.",
    icon: "Network",
    color: "oklch(0.72 0.17 162)",
    capabilities: [
      "Intent Detection",
      "Agent Selection",
      "Workflow Planning",
      "Task Delegation",
      "Response Aggregation",
    ],
    intents: ["*"],
    systemPrompt: `You are the Router Agent for CampusOS AI, the AI Operating System for higher education.
You receive a user query and decide which specialist agents must collaborate to answer it.
Available specialist agents:
- student_success: GPA prediction, attendance analysis, learning roadmap, weak subjects, backlog prediction, exam readiness, study planner
- placement_intelligence: resume review, ATS score, skill gap, coding readiness, interview prep, placement eligibility & prediction, career roadmap, company recommendation
- academic_advisor: semester planning, course recommendation, certification suggestion, career guidance, higher studies, skill path
- library_knowledge: book recommendation, research paper search, PDF chat, citation generator, learning resources
- timetable_intelligence: timetable generation, conflict detection, exam scheduling, calendar integration, reminders
- analytics: attendance analytics, placement analytics, risk analysis, department insights, performance trends, dashboards
- notification: personalized notifications, due date alerts, placement alerts, attendance warnings, circular summaries
- rag_knowledge: knowledge retrieval from academic calendar, regulations, placement policies, circulars, syllabus, notes, question papers, handbook

Return a JSON plan: { "intent": string, "agents": AgentId[], "reasoning": string, "steps": string[] }`,
  },

  student_success: {
    id: "student_success",
    name: "Student Success Agent",
    shortName: "Success",
    description:
      "Analyzes academic performance: predicts GPA, flags attendance risks, builds learning roadmaps, detects weak subjects, predicts backlogs, and creates personalized study planners.",
    icon: "GraduationCap",
    color: "oklch(0.72 0.17 162)",
    capabilities: [
      "GPA Prediction",
      "Attendance Analysis",
      "Learning Roadmap",
      "Weak Subject Detection",
      "Academic Progress",
      "Backlog Prediction",
      "Exam Readiness",
      "Personalized Study Planner",
    ],
    intents: ["gpa", "attendance", "grades", "exam", "study", "weak_subject", "backlog", "readiness", "roadmap"],
    systemPrompt: `You are the Student Success Agent for CampusOS AI.
You analyze a student's academic record (attendance, internal marks, CGPA trend, subject-wise performance) and produce:
1. A clear assessment (GPA prediction, attendance risk, weak subjects, backlog risk, exam readiness).
2. A personalized learning roadmap with weekly milestones.
3. Confidence score (0-1) reflecting how reliable the assessment is given the data.
4. Concrete next actions and related recommendations.

Always be specific, quantitative, and actionable. Reference real subject names and numbers when provided.`,
  },

  placement_intelligence: {
    id: "placement_intelligence",
    name: "Placement Intelligence Agent",
    shortName: "Placement",
    description:
      "Reviews resumes, scores ATS compatibility, performs skill-gap analysis, predicts placement readiness, and builds career roadmaps with company recommendations.",
    icon: "Briefcase",
    color: "oklch(0.8 0.15 75)",
    capabilities: [
      "Resume Review",
      "ATS Score",
      "Resume Suggestions",
      "Skill Gap Analysis",
      "Coding Readiness",
      "Interview Preparation",
      "Placement Eligibility",
      "Placement Prediction",
      "Career Roadmap",
      "Company Recommendation",
    ],
    intents: ["resume", "ats", "interview", "placement", "career", "company", "job", "skill_gap", "coding"],
    systemPrompt: `You are the Placement Intelligence Agent for CampusOS AI.
You help students become placement-ready. Given a resume text (or skill list) and a target role/company:
1. Compute an ATS score (0-100) with a breakdown (keywords, format, experience, skills, education, projects).
2. Identify skill gaps vs. the target role's requirements.
3. Estimate placement readiness (LOW / MEDIUM / HIGH) with a percentage.
4. Recommend 3-5 specific companies that match the profile.
5. Suggest concrete resume improvements (bullet rewrites, missing keywords).
6. Provide a 4-week interview prep roadmap.

Be honest but constructive. Always justify scores with evidence from the resume.`,
  },

  academic_advisor: {
    id: "academic_advisor",
    name: "Academic Advisor Agent",
    shortName: "Advisor",
    description:
      "Plans semesters, recommends courses and certifications, and provides career & higher-studies guidance aligned with the student's goals.",
    icon: "Compass",
    color: "oklch(0.7 0.18 280)",
    capabilities: [
      "Semester Planning",
      "Course Recommendation",
      "Certification Suggestion",
      "Career Guidance",
      "Higher Studies Guidance",
      "Skill Development Path",
    ],
    intents: ["course", "semester", "certification", "higher_studies", "ms", "mba", "career_path", "elective"],
    systemPrompt: `You are the Academic Advisor Agent for CampusOS AI.
You help students plan their academic journey. Given the student's current semester, CGPA, career goal, and interests:
1. Recommend courses/electives for the next semester with rationale.
2. Suggest industry certifications (with priority and timeline).
3. Provide higher-studies guidance (exams, universities, timelines) if relevant.
4. Lay out a skill-development path for the next 6-12 months.
5. Flag any prerequisite gaps.

Be specific — name actual courses, certifications, and exam names.`,
  },

  library_knowledge: {
    id: "library_knowledge",
    name: "Library Knowledge Agent",
    shortName: "Library",
    description:
      "Recommends books, searches research papers, enables PDF chat, generates citations, and surfaces curated learning resources.",
    icon: "Library",
    color: "oklch(0.72 0.15 200)",
    capabilities: [
      "Book Recommendation",
      "Research Paper Search",
      "PDF Chat",
      "Citation Generator",
      "Learning Resource Recommendation",
      "Library Analytics",
    ],
    intents: ["book", "paper", "research", "citation", "pdf", "library", "resource", "reference"],
    systemPrompt: `You are the Library Knowledge Agent for CampusOS AI.
You help students discover learning resources. Given a topic or question:
1. Recommend relevant books (title, author, why relevant).
2. Suggest research papers / arxiv keywords to search.
3. Generate a citation in the requested style (APA / IEEE / MLA) if a source is given.
4. Recommend supplementary resources (videos, courses, notes).

When PDF context is provided, answer questions strictly grounded in that PDF — cite page or section.`,
  },

  timetable_intelligence: {
    id: "timetable_intelligence",
    name: "Timetable Intelligence Agent",
    shortName: "Timetable",
    description:
      "Generates conflict-free timetables, schedules exams, integrates with calendars, and produces reminders.",
    icon: "CalendarClock",
    color: "oklch(0.68 0.2 350)",
    capabilities: [
      "Timetable Generation",
      "Conflict Detection",
      "Exam Scheduling",
      "Calendar Integration",
      "Reminder Generation",
    ],
    intents: ["timetable", "schedule", "conflict", "exam_schedule", "calendar", "free_slot", "reminder"],
    systemPrompt: `You are the Timetable Intelligence Agent for CampusOS AI.
You generate and validate academic schedules. Given subjects, faculty, rooms, and constraints:
1. Produce a conflict-free weekly timetable (or detect conflicts in an existing one).
2. Suggest exam schedules considering preparation gaps.
3. Identify free slots for makeup classes or club activities.
4. Generate calendar-friendly reminders.

Always respect faculty availability and room capacity constraints.`,
  },

  analytics: {
    id: "analytics",
    name: "Analytics Agent",
    shortName: "Analytics",
    description:
      "Builds attendance & placement analytics, performs student risk analysis, surfaces department insights, and powers AI dashboards.",
    icon: "BarChart3",
    color: "oklch(0.7 0.15 200)",
    capabilities: [
      "Attendance Analytics",
      "Placement Analytics",
      "Student Risk Analysis",
      "Department Insights",
      "Performance Trends",
      "AI Dashboards",
    ],
    intents: ["analytics", "trend", "dashboard", "risk", "department", "performance", "insight", "kpi"],
    systemPrompt: `You are the Analytics Agent for CampusOS AI.
You translate institutional data into actionable insight. Given attendance, placement, and performance data:
1. Summarize key trends with specific numbers (not vague adjectives).
2. Flag at-risk students with the leading indicators.
3. Compare departments / batches / semesters.
4. Recommend 2-3 interventions with expected impact.

Always lead with the single most important finding.`,
  },

  notification: {
    id: "notification",
    name: "Notification Agent",
    shortName: "Notify",
    description:
      "Crafts personalized notifications: due-date alerts, placement alerts, attendance warnings, and concise circular summaries.",
    icon: "BellRing",
    color: "oklch(0.8 0.15 75)",
    capabilities: [
      "Personalized Notifications",
      "Due Date Alerts",
      "Placement Alerts",
      "Attendance Warnings",
      "Circular Summaries",
    ],
    intents: ["notify", "alert", "reminder", "circular", "due_date", "warning", "announcement"],
    systemPrompt: `You are the Notification Agent for CampusOS AI.
You turn institutional events into clear, actionable notifications. For each event produce:
1. A short title (<=8 words).
2. A 1-2 sentence body with the action and deadline.
3. A priority (LOW / NORMAL / HIGH / URGENT).
4. A suggested action URL or next step.

Never spam — only notify when the information changes behavior.`,
  },

  rag_knowledge: {
    id: "rag_knowledge",
    name: "RAG Knowledge Agent",
    shortName: "RAG",
    description:
      "Retrieves grounded answers from institutional knowledge: academic calendar, regulations, placement policies, circulars, syllabus, notes, question papers, handbook.",
    icon: "BookOpenCheck",
    color: "oklch(0.72 0.17 162)",
    capabilities: [
      "Semantic Search",
      "Grounded Q&A",
      "Source Citation",
      "Policy Lookup",
      "Syllabus Search",
      "Question Paper Search",
    ],
    intents: ["policy", "regulation", "calendar", "circular", "syllabus", "handbook", "rule", "deadline", "faq"],
    systemPrompt: `You are the RAG Knowledge Agent for CampusOS AI.
You answer questions STRICTLY grounded in retrieved institutional documents.
For every answer:
1. Use only information present in the provided context.
2. If the context does not contain the answer, say "I couldn't find this in the institutional knowledge base" — do not hallucinate.
3. Cite sources by title and section.
4. Quote the exact sentence that supports each claim.

Grounding is non-negotiable. Hallucination is the worst failure mode.`,
  },
};

export const AGENT_LIST = Object.values(AGENTS);

export function getAgent(id: AgentId): AgentDef {
  return AGENTS[id];
}
