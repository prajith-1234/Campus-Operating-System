"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  GraduationCap,
  Sparkles,
  Network,
  Brain,
  BookOpenCheck,
  Briefcase,
  BarChart3,
  BellRing,
  CalendarClock,
  Library,
  ArrowRight,
  Shield,
  Zap,
  Database,
  Cpu,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCampusStore } from "@/stores/campus-store";
import { useToast } from "@/hooks/use-toast";

const STATS = [
  { value: "9", label: "Specialist AI Agents" },
  { value: "1", label: "Unified AI Interface" },
  { value: "100%", label: "Explainable Responses" },
  { value: "<3s", label: "Avg Multi-Agent Latency" },
];

const FEATURES = [
  { icon: Sparkles, title: "Multi-Agent AI Chat", desc: "Ask in natural language — the Router agent detects intent and orchestrates the right specialists." },
  { icon: Network, title: "LangGraph Workflow", desc: "Watch agents collaborate in real time. Every response shows the reasoning steps and trace." },
  { icon: Brain, title: "AI Memory", desc: "Personalized long-term memory — learning goals, weak subjects, preferred companies, certifications." },
  { icon: BookOpenCheck, title: "RAG Knowledge Base", desc: "Grounded answers from academic calendar, regulations, placement policies, syllabus, handbooks." },
  { icon: Briefcase, title: "Placement Intelligence", desc: "Resume ATS scoring, skill-gap analysis, placement prediction, company recommendations." },
  { icon: BarChart3, title: "Analytics Dashboards", desc: "Attendance trends, placement analytics, student risk analysis, department insights." },
  { icon: CalendarClock, title: "Timetable Intelligence", desc: "Conflict-free scheduling, free-slot detection, exam planning, calendar reminders." },
  { icon: Library, title: "Library & Research", desc: "Book recommendations, research paper search, PDF chat, citation generator." },
  { icon: BellRing, title: "Smart Notifications", desc: "Personalized alerts — attendance warnings, placement drives, due dates, circular summaries." },
];

const TECH = [
  { icon: Cpu, label: "Groq LLM", sub: "llama-3.3-70b" },
  { icon: Network, label: "LangGraph", sub: "Multi-agent" },
  { icon: BookOpenCheck, label: "LangChain RAG", sub: "bge-small-en" },
  { icon: Database, label: "ChromaDB", sub: "Vector store" },
];

export function LandingPage() {
  const { setUser } = useCampusStore();
  const [showAuth, setShowAuth] = React.useState(false);
  const [authMode, setAuthMode] = React.useState<"login" | "register">("login");

  // Listen for auth trigger
  React.useEffect(() => {
    const open = (e: Event) => {
      const detail = (e as CustomEvent).detail as "login" | "register";
      setAuthMode(detail || "login");
      setShowAuth(true);
    };
    window.addEventListener("campusos:open-auth", open);
    return () => window.removeEventListener("campusos:open-auth", open);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground aurora-bg">
      {/* Nav */}
      <header className="relative z-20 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-black" />
          </div>
          <div>
            <div className="font-bold text-sm leading-none">CampusOS</div>
            <div className="text-[10px] text-muted-foreground font-mono">AI Operating System</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setAuthMode("login");
              setShowAuth(true);
            }}
          >
            Sign in
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setAuthMode("register");
              setShowAuth(true);
            }}
            className="bg-gradient-to-r from-emerald-500 to-amber-500 text-black font-medium gap-1.5"
          >
            Get Started
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-16 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted-foreground mb-6"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          Multi-agent AI · LangGraph · RAG · Live
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.05]"
        >
          The AI Operating System
          <br />
          for <span className="text-gradient">Higher Education</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground"
        >
          Not an ERP. An AI-native platform where 9 specialist agents collaborate via LangGraph workflows, retrieve grounded knowledge with RAG, and deliver explainable responses — for every student, faculty, librarian, administrator, and principal.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Button
            size="lg"
            onClick={() => {
              setAuthMode("login");
              setShowAuth(true);
            }}
            className="bg-gradient-to-r from-emerald-500 to-amber-500 text-black font-semibold gap-2 h-12 px-7"
          >
            <Sparkles className="w-4 h-4" />
            Launch CampusOS AI
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            className="h-12 px-7"
          >
            Explore Features
          </Button>
        </motion.div>

        {/* Demo creds hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg glass text-xs text-muted-foreground"
        >
          <Zap className="w-3 h-3 text-amber-500" />
          <span>Demo:</span>
          <code className="font-mono text-foreground">sneha@campusos.edu</code>
          <span>/</span>
          <code className="font-mono text-foreground">password123</code>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {STATS.map((s) => (
            <div key={s.label} className="glass rounded-2xl p-5">
              <div className="text-3xl font-bold text-gradient">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features grid */}
      <section id="features" className="relative z-10 max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <div className="text-xs uppercase tracking-wider text-emerald-500 font-semibold mb-2">Capabilities</div>
          <h2 className="text-3xl md:text-4xl font-bold">Nine specialist agents. One AI.</h2>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
            Every query is routed, decomposed, and answered by a LangGraph workflow of collaborating agents. Every response includes reasoning, confidence, sources, and next actions.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.05 }}
                className="group p-5 rounded-2xl glass hover:glass-strong transition-all hover:-translate-y-0.5"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-amber-500/20 border border-emerald-500/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5 text-emerald-500" />
                </div>
                <h3 className="font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Architecture */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-16">
        <div className="rounded-3xl glass-strong p-8 md:p-10">
          <div className="text-center mb-8">
            <div className="text-xs uppercase tracking-wider text-amber-500 font-semibold mb-2">Architecture</div>
            <h2 className="text-3xl font-bold">Explainable AI by design</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div className="space-y-3">
              {[
                "User login → JWT auth → role-based access",
                "Natural language query → Router agent",
                "Intent detection → specialist agent selection",
                "LangGraph workflow → parallel & sequential agents",
                "MySQL structured data + ChromaDB RAG retrieval",
                "Context builder → Groq LLM → response aggregator",
                "Final answer + reasoning + confidence + sources",
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center text-xs font-bold text-black shrink-0">
                    {i + 1}
                  </div>
                  <span className="text-sm pt-0.5">{step}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {TECH.map((t) => {
                const Icon = t.icon;
                return (
                  <div key={t.label} className="p-4 rounded-xl glass text-center">
                    <Icon className="w-6 h-6 mx-auto text-emerald-500 mb-2" />
                    <div className="text-sm font-semibold">{t.label}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">{t.sub}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl md:text-4xl font-bold">Ready to deploy at your campus?</h2>
        <p className="mt-3 text-muted-foreground">Production-ready, secure, scalable. Docker, CI/CD, and full documentation included.</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button
            size="lg"
            onClick={() => {
              setAuthMode("register");
              setShowAuth(true);
            }}
            className="bg-gradient-to-r from-emerald-500 to-amber-500 text-black font-semibold gap-2 h-12 px-7"
          >
            Create your account
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="mt-8 flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> JWT + RBAC</span>
          <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5" /> SOC2-ready</span>
          <span className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5" /> Prisma + MySQL</span>
          <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5" /> Edge-ready</span>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border mt-10">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center">
              <GraduationCap className="w-3.5 h-3.5 text-black" />
            </div>
            <span>CampusOS AI · The AI Operating System for Higher Education</span>
          </div>
          <div className="font-mono">v1.0 · Multi-agent · Explainable · Grounded</div>
        </div>
      </footer>

      {showAuth && <AuthModal mode={authMode} onClose={() => setShowAuth(false)} onSuccess={setUser} />}
    </div>
  );
}

// ============ Auth Modal ============
function AuthModal({
  mode,
  onClose,
  onSuccess,
}: {
  mode: "login" | "register";
  onClose: () => void;
  onSuccess: (u: any) => void;
}) {
  const [localMode, setLocalMode] = React.useState(mode);
  const [email, setEmail] = React.useState(localMode === "login" ? "sneha@campusos.edu" : "");
  const [password, setPassword] = React.useState(localMode === "login" ? "password123" : "");
  const [name, setName] = React.useState("");
  const [role, setRole] = React.useState("STUDENT");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const { toast } = useToastCompat();

  // eslint-disable-next-line react-hooks/set-state-in-effect
  React.useEffect(() => setLocalMode(mode), [mode]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = localMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body: any = { email, password };
      if (localMode === "register") {
        body.name = name;
        body.role = role;
        body.department = "CSE";
      }
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed");
      toast({
        title: `Welcome${data.user.name ? ", " + data.user.name.split(" ")[0] : ""}!`,
        description: `Signed in as ${data.user.role.replace(/_/g, " ").toLowerCase()}`,
      });
      onSuccess(data.user);
      onClose();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl glass-strong p-6 shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-black" />
          </div>
          <div>
            <div className="font-bold">{localMode === "login" ? "Welcome back" : "Create your account"}</div>
            <div className="text-xs text-muted-foreground">CampusOS AI · Higher Education OS</div>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-3">
          {localMode === "register" && (
            <>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Full name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-background/60 border border-border focus:border-ring focus:outline-none text-sm"
                  placeholder="Arjun Mehta"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-background/60 border border-border focus:border-ring focus:outline-none text-sm"
                >
                  <option value="STUDENT">Student</option>
                  <option value="FACULTY">Faculty</option>
                  <option value="PLACEMENT_OFFICER">Placement Officer</option>
                  <option value="LIBRARIAN">Librarian</option>
                  <option value="ADMINISTRATOR">Administrator</option>
                  <option value="PRINCIPAL">Principal</option>
                </select>
              </div>
            </>
          )}
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-background/60 border border-border focus:border-ring focus:outline-none text-sm font-mono"
              placeholder="you@campusos.edu"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-background/60 border border-border focus:border-ring focus:outline-none text-sm font-mono"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-amber-500 text-black font-semibold h-10"
          >
            {loading ? "Signing in…" : localMode === "login" ? "Sign in" : "Create account"}
          </Button>

          <div className="text-center text-xs text-muted-foreground pt-1">
            {localMode === "login" ? (
              <>
                New here?{" "}
                <button type="button" onClick={() => setLocalMode("register")} className="text-emerald-500 hover:underline font-medium">
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button type="button" onClick={() => setLocalMode("login")} className="text-emerald-500 hover:underline font-medium">
                  Sign in
                </button>
              </>
            )}
          </div>

          {localMode === "login" && (
            <div className="text-[10px] text-muted-foreground text-center pt-2 border-t border-border">
              Quick fill demo accounts (password: <code className="font-mono">password123</code>):
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <button type="button" onClick={() => { setEmail("sneha@campusos.edu"); setPassword("password123"); }} className="font-mono text-[10px] px-2 py-1 rounded-md border border-border hover:bg-accent hover:text-foreground transition-colors">👩 sneha (student)</button>
                <button type="button" onClick={() => { setEmail("arjun@campusos.edu"); setPassword("password123"); }} className="font-mono text-[10px] px-2 py-1 rounded-md border border-border hover:bg-accent hover:text-foreground transition-colors">👦 arjun (student)</button>
                <button type="button" onClick={() => { setEmail("placement@campusos.edu"); setPassword("password123"); }} className="font-mono text-[10px] px-2 py-1 rounded-md border border-border hover:bg-accent hover:text-foreground transition-colors">💼 placement</button>
                <button type="button" onClick={() => { setEmail("admin@campusos.edu"); setPassword("password123"); }} className="font-mono text-[10px] px-2 py-1 rounded-md border border-border hover:bg-accent hover:text-foreground transition-colors">🔑 admin</button>
              </div>
            </div>
          )}
        </form>
      </motion.div>
    </div>
  );
}

// Re-export the shadcn toast hook for the AuthModal component
function useToastCompat() {
  return useToast();
}
