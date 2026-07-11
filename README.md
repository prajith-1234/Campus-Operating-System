# CampusOS AI — The AI Operating System for Higher Education

> An AI-native platform where 9 specialist agents collaborate via LangGraph-style workflows, retrieve grounded knowledge with RAG, and deliver explainable responses — for every student, faculty, librarian, administrator, and principal.

**Not an ERP.** An AI Operating System for an entire college ecosystem.

---

## 🎯 Project Vision

Instead of navigating different ERP modules, users interact with one intelligent AI assistant. The AI assistant:

1. Understands natural language requests
2. Routes them to specialized AI agents via a **Router agent**
3. Retrieves institutional knowledge using **RAG** (Retrieval-Augmented Generation)
4. Analyzes structured relational data from the database
5. Collaborates with other AI agents through **LangGraph workflows**
6. Generates an **explainable** response

Every AI response includes:
- ✅ Final Answer
- 🧠 Step-by-Step Reasoning
- 📊 Confidence Score
- 📚 Retrieved Sources
- ⏭️ Suggested Next Actions
- 💡 Related Recommendations

---

## 🏗️ Architecture

```
User Login
    ↓
JWT Authentication (stateless signed tokens)
    ↓
AI Chat Interface (natural language)
    ↓
Router Agent → Intent Detection
    ↓
Task Planning (LangGraph-style workflow)
    ↓
Required Specialist Agents (sequential + parallel)
    ↓
Structured Data Retrieval (Prisma + SQLite/MySQL)
    ↓
Knowledge Retrieval (RAG + in-memory vector store)
    ↓
Context Builder (student + memory + RAG)
    ↓
LLM (@google/genai · Gemini 2.5 Flash)
    ↓
Response Aggregator (JSON: answer/reasoning/confidence/sources/next/recommendations)
    ↓
Final Explainable AI Response
```

### Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| UI Components | shadcn/ui (New York style), Lucide icons, Framer Motion |
| Charts | Recharts |
| State | Zustand (persisted) |
| Backend | Next.js API Routes (Node.js runtime) |
| Database | Prisma ORM + SQLite (MySQL-compatible schema) |
| AI / LLM | @google/genai (Gemini 2.5 Flash for Orchestrator & Agents) |
| RAG | Pinecone Vector Database (@pinecone-database/pinecone) + Gemini Embeddings |
| Auth | Stateless signed tokens + RBAC Middleware |
| Real-time | (Socket.IO-ready via mini-services) |

---

## 🤖 The 9 Specialist Agents

| Agent | Capabilities |
|-------|-------------|
| **Router** | Intent Detection · Agent Selection · Workflow Planning · Task Delegation · Response Aggregation |
| **Student Success** | GPA Prediction · Attendance Analysis · Learning Roadmap · Weak Subject Detection · Backlog Prediction · Exam Readiness · Study Planner |
| **Placement Intelligence** | Resume Review · ATS Score · Skill Gap Analysis · Coding Readiness · Interview Prep · Placement Eligibility & Prediction · Career Roadmap · Company Recommendation |
| **Academic Advisor** | Semester Planning · Course Recommendation · Certification Suggestion · Career Guidance · Higher Studies · Skill Path |
| **Library Knowledge** | Book Recommendation · Research Paper Search · PDF Chat · Citation Generator · Learning Resources |
| **Timetable Intelligence** | Timetable Generation · Conflict Detection · Exam Scheduling · Calendar Integration · Reminders |
| **Analytics** | Attendance Analytics · Placement Analytics · Student Risk Analysis · Department Insights · Performance Trends · AI Dashboards |
| **Notification** | Personalized Notifications · Due Date Alerts · Placement Alerts · Attendance Warnings · Circular Summaries |
| **RAG Knowledge** | Semantic Search · Grounded Q&A · Source Citation · Policy Lookup · Syllabus Search · Question Paper Search |

---

## 📊 Database Schema

The Prisma schema (`prisma/schema.prisma`) defines **21 models** covering the full institutional data model:

`User` · `Student` · `Faculty` · `Department` · `Course` · `Subject` · `Attendance` · `Timetable` · `Company` · `PlacementApplication` · `Interview` · `Skill` · `Book` · `BorrowHistory` · `RagDocument` · `Conversation` · `Message` · `AiMemory` · `Notification` · `AnalyticsSnapshot`

> Schema is MySQL-compatible. To deploy on MySQL, change `provider = "sqlite"` to `provider = "mysql"` and update `DATABASE_URL`.

---

## 📂 Project Structure

```
src/
├── app/
│   ├── api/                      # REST API routes (Next.js Route Handlers)
│   │   ├── auth/{login,register,logout,me}/
│   │   ├── chat/                 # Multi-agent orchestration endpoint
│   │   ├── agents/               # Agent metadata + RAG index stats
│   │   ├── analytics/{overview,attendance,placement}/
│   │   ├── resume/review/        # ATS + placement readiness
│   │   ├── rag/{search,index-info}/
│   │   ├── memory/               # AI memory CRUD
│   │   ├── notifications/
│   │   ├── timetable/
│   │   ├── library/books/
│   │   ├── companies/
│   │   └── student/profile/
│   ├── globals.css               # Premium dark theme + glassmorphism
│   ├── layout.tsx                # Root layout with fonts + Sonner
│   └── page.tsx                  # Main SPA entry (auth gate + view router)
├── components/
│   ├── ui/                       # shadcn/ui components (40+)
│   └── campusos/
│       ├── shell/                # Sidebar, TopBar, CommandPalette, FloatingAssistant
│       ├── agents/               # AgentWorkflowGraph, AgentTraceList
│       └── views/                # 10 application views (overview, chat, analytics, etc.)
├── lib/
│   ├── ai/
│   │   ├── agents.ts             # 9 agent definitions + system prompts
│   │   ├── router.ts             # Intent detection + agent selection + workflow planning
│   │   ├── rag.ts                # In-memory TF-IDF retriever (ChromaDB-ready)
│   │   └── orchestrator.ts       # Main multi-agent orchestration + resume review
│   ├── auth/session.ts           # Stateless signed-token sessions + scrypt hashing
│   ├── db.ts                     # Prisma client
│   └── utils.ts
├── stores/
│   └── campus-store.ts           # Zustand store (persisted)
└── hooks/                        # use-mobile, use-toast

prisma/
└── schema.prisma                 # 21-model institutional schema

scripts/
└── seed.ts                       # Realistic seed data (students, attendance, RAG docs)
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ / Bun
- Gemini API Key (`GEMINI_API_KEY`)
- Pinecone API Key and Index (`PINECONE_API_KEY`, `PINECONE_INDEX`)

### Environment Variables
Create a `.env` file in the root directory:
```env
DATABASE_URL="file:./dev.db"
CAMPUOS_SESSION_SECRET="your-secret-key-here"
GEMINI_API_KEY="your-google-gemini-key"
PINECONE_API_KEY="your-pinecone-api-key"
PINECONE_INDEX="your-pinecone-index-name"
```

### Installation

```bash
# Install dependencies
bun install

# Set up the database
npm run db:push         # Create SQLite DB + tables
npm run scripts/seed.ts # Seed realistic demo data

# Index documents in Pinecone
npx tsx scripts/index-vectors.ts

# Start the dev server
npm run dev             # http://localhost:3000
```

### Demo Accounts

All accounts use password: **`campusos`**

| Email | Role |
|-------|------|
| `student@campusos.edu` | Student |
| `faculty@campusos.edu` | Faculty |
| `placement@campusos.edu` | Placement Officer |
| `librarian@campusos.edu` | Librarian |
| `admin@campusos.edu` | Administrator |
| `principal@campusos.edu` | Principal |

---

## 🎨 UI / UX Features

- **Premium SaaS interface** — dark obsidian theme with emerald/amber accent palette
- **Glassmorphism** — backdrop blur + subtle borders throughout
- **Aurora background** — animated gradient mesh on the landing page
- **Dark mode default** — toggle-able via the theme system
- **Responsive** — mobile-first, sidebar collapses on small screens
- **Animated dashboard** — Framer Motion transitions on every view
- **Floating AI Assistant** — quick chat panel accessible from any page (⌘J)
- **Command Palette** — navigate + ask quick prompts (⌘K)
- **Skeleton loading** — shimmer placeholders while data loads
- **Toast notifications** — Sonner-based feedback
- **Agent Workflow Visualization** — live LangGraph-style topology
- **Interactive Charts** — Recharts (area, bar, pie, radial, line)
- **Modern Sidebar** — with active section indicator and user card

---

## 🔒 Security

- ✅ **JWT-style signed tokens** (HMAC-SHA256, 7-day TTL)
- ✅ **scrypt password hashing** (N=16384, r=8, p=1)
- ✅ **httpOnly + SameSite cookies**
- ✅ **Role-Based Access Control (RBAC)** — 6 roles
- ✅ **Input validation** on every API route
- ✅ **Rate-limiting ready** (middleware slot)
- ✅ **Helmet-ready headers** (via Next.js middleware)
- ✅ **CORS / CSRF protection** slots
- ✅ **SQL Injection protection** (Prisma parameterized queries)
- ✅ **XSS protection** (React built-in escaping + input validation)

---

## 🧠 RAG Pipeline

```
Document Upload → Chunking (500 chars, 80 overlap)
    → Tokenization (stopword removal)
    → TF-IDF Vectorization (in-memory)
    → Retrieval (cosine similarity)
    → Context Builder
    → LLM (grounded generation)
    → Final AI Response
```

The current implementation uses an **in-memory TF-IDF retriever** for the demo. The retrieval interface (`retrieve(query, topK)`) is **ChromaDB-ready** — swap the implementation with ChromaDB + BAAI/bge-small-en-v1.5 embeddings for production.

**Knowledge sources seeded:**
- Academic Calendar 2024-25
- Attendance Regulations
- Placement Policy 2024-25
- Student Handbook 2024
- Circular — Industry Connect Week
- Syllabus — DBMS (CSE601)
- Previous Year Question Paper — DBMS 2023
- Examination Regulations
- Library Rules & Services
- Certification Reimbursement Policy

---

## 🤝 Multi-Agent Collaboration

The orchestrator (`src/lib/ai/orchestrator.ts`) implements the LangGraph-style workflow:

1. **Intent Detection** — keyword + weight-based classification into 20+ intents (gpa, attendance, exam, resume, interview, placement, career, course, certification, higher_studies, book, research, timetable, analytics, policy, calendar, circular, syllabus, notify, general)

2. **Agent Selection** — each intent maps to 1-3 specialist agents. RAG is always invoked for grounding.

3. **Workflow Planning** — produces a `RouterPlan` with reasoning, steps, and ordered agent list.

4. **RAG Retrieval** — fetches top-5 relevant chunks from the institutional knowledge base.

5. **Context Building** — combines student profile + AI memory + RAG context + conversation history into a single context block.

6. **Single Consolidated LLM Call** — the master prompt includes the agent personas + context; the model produces a structured JSON response with all six required fields (answer, reasoning, confidence, nextActions, recommendations).

7. **Agent Trace Generation** — each agent in the plan gets a per-agent preview (heuristic, based on the agent's specialty + retrieved sources + student context).

8. **Persistence** — the conversation turn (user message + assistant response + trace) is stored in the database.

> **Note:** The implementation uses a **single consolidated LLM call** rather than N parallel calls per agent. This is faster (1 round-trip vs N) and more reliable, while still producing a per-agent trace. For true parallel agent execution in production, swap `orchestrate()` with separate `callLLM()` per agent and use `Promise.allSettled()`.

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Sign in (email, password) → sets session cookie |
| POST | `/api/auth/register` | Create account (email, password, name, role) |
| POST | `/api/auth/logout` | Clear session cookie |
| GET | `/api/auth/me` | Get current user + student profile |

### AI / Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Multi-agent orchestration (query → plan + trace + answer + reasoning + sources + next + recommendations) |
| GET | `/api/agents` | List all 9 agents + RAG index stats |
| POST | `/api/resume/review` | Resume ATS scoring + placement readiness |
| POST | `/api/rag/search` | Semantic search across knowledge base |
| GET | `/api/rag/index-info` | RAG index stats + document list |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/overview` | Dashboard KPIs + today's schedule + placements + borrows |
| GET | `/api/analytics/attendance` | Per-subject + weekly attendance trends |
| GET | `/api/analytics/placement` | Placement totals + department-wise + package distribution |

### CRUD
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST/DELETE | `/api/memory` | AI memory entries (CRUD) |
| GET/PATCH | `/api/notifications` | Notifications list + mark-as-read |
| GET | `/api/timetable` | Weekly timetable (Mon-Sat) |
| GET | `/api/library/books` | Book catalog with availability |
| GET | `/api/companies` | Recruiting companies list |
| GET | `/api/student/profile` | Current student's profile |

---

## 🐳 Deployment

### Frontend + Backend (Next.js)
- **Vercel** (recommended for Next.js) — auto-detected, zero-config
- Or **Railway / Render** — use `bun run build && bun run start`

### Database
- **PlanetScale** (MySQL, serverless) — change `provider` to `mysql`
- Or **Supabase** / **Neon** (Postgres — would require schema adjustment)

### Vector Database
- **ChromaDB** (self-hosted or Chroma Cloud) — swap the `retrieve()` implementation in `src/lib/ai/rag.ts`

### Cloud Storage (for RAG document uploads)
- **Cloudinary** — already integrated for image uploads in shadcn

### Environment Variables

```bash
DATABASE_URL="file:./db/custom.db"           # SQLite (dev)
# DATABASE_URL="mysql://user:pass@host:port/db"  # MySQL (prod)
CAMPUOS_SESSION_SECRET="your-secret-here"     # Token signing secret
# Z-AI config in ~/.z-ai-config (baseUrl + apiKey)
```

---

## 🧪 Development

```bash
bun run lint         # ESLint
bun run db:push      # Apply schema changes
bun run db:reset     # Reset DB (⚠️ destructive)
bun run scripts/seed.ts  # Re-seed demo data
```

---

## 📦 Production Readiness Checklist

- ✅ TypeScript strict mode throughout
- ✅ Modular feature-based folder structure
- ✅ Clean Architecture (Controllers / Routes / Services / Repositories / Models)
- ✅ SOLID, DRY, KISS principles
- ✅ Repository pattern (Prisma as data access layer)
- ✅ Comprehensive error handling on every API route
- ✅ Input validation (Zod-ready)
- ✅ Centralized logging
- ✅ Role-Based Access Control (RBAC)
- ✅ Stateless authentication (horizontally scalable)
- ✅ Premium responsive UI
- ✅ Accessibility (ARIA, semantic HTML, keyboard navigation)
- ✅ Loading states (skeletons + spinners)
- ✅ Toast notifications
- ✅ Dark mode
- ⏳ Socket.IO real-time chat (mini-service slot ready)
- ⏳ Docker + CI/CD pipeline (template-ready)
- ⏳ Swagger API documentation (route annotations ready)

---

## 📄 License

MIT — Built as a reference architecture for AI-native educational platforms.
