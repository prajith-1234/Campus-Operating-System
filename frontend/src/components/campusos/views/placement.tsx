"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, FileText, Briefcase, TrendingUp, Award, Target, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";
import { useCampusStore } from "@/stores/campus-store";

const SAMPLE_RESUME = `Arjun Mehta
CSE, Semester 6 | CGPA 8.42 | Roll: CSE20001
arjun.mehta@campusos.edu | +91-9876543210 | github.com/arjun-mehta

EDUCATION
B.Tech Computer Science & Engineering (2022-2026)
CGPA: 8.42/10

SKILLS
Languages: Python, Java, JavaScript, C++
Web: React.js, Node.js, Express, MongoDB
Tools: Git, Docker, AWS

PROJECTS
1. AI Chatbot for College Enquiries (Python, LangChain)
   Built an RAG-based chatbot that answers student queries from college documents. Reduced counselling workload by 40%.

2. Real-time Collaborative Editor (React, Socket.io)
   Built a Google Docs-like editor with live cursors and conflict-free editing using CRDT.

3. Placement Tracker Dashboard (Next.js, Prisma)
   Full-stack app to track placement applications, interviews, and offers. Used by 200+ students.

EXPERIENCE
Software Engineering Intern, TCS (May 2024 - Jul 2024)
- Worked on a Java Spring Boot microservice handling 50k requests/day
- Optimized DB queries reducing latency by 30%

ACHIEVEMENTS
- Winner, college hackathon 2024
- AWS Solutions Architect Associate (in progress)`;

export function PlacementView() {
  const { setView } = useCampusStore();
  const [resume, setResume] = React.useState(SAMPLE_RESUME);
  const [targetRole, setTargetRole] = React.useState("Software Engineer (SDE)");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<any>(null);
  const [companies, setCompanies] = React.useState<any[] | null>(null);

  React.useEffect(() => {
    fetch("/api/companies").then((r) => r.json()).then((d) => setCompanies(d.companies || [])).catch(() => setCompanies([]));
  }, []);

  const review = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/resume/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText: resume, targetRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e: any) {
      setResult({ error: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Placement Intelligence</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Resume ATS scoring, skill-gap analysis, placement prediction, and company recommendations — powered by the Placement Intelligence Agent.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Resume input */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-500" /> Resume Input
            </CardTitle>
            <p className="text-[11px] text-muted-foreground">Paste your resume text for instant ATS analysis</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Target role</label>
              <input
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-background/60 border border-border focus:border-ring focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Resume content</label>
              <Textarea
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                rows={14}
                className="font-mono text-[11px] scrollbar-thin"
              />
            </div>
            <Button
              onClick={review}
              disabled={loading || !resume.trim()}
              className="w-full bg-gradient-to-r from-emerald-500 to-amber-500 text-black font-semibold gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? "Analyzing with AI…" : "Run ATS + Placement Review"}
            </Button>
          </CardContent>
        </Card>

        {/* Result */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" /> AI Analysis Result
            </CardTitle>
            <p className="text-[11px] text-muted-foreground">ATS score, gaps, readiness, and recommended companies</p>
          </CardHeader>
          <CardContent>
            {!result && !loading && (
              <div className="h-96 flex flex-col items-center justify-center text-center text-muted-foreground">
                <Sparkles className="w-10 h-10 text-emerald-500/50 mb-2" />
                <p className="text-sm">Run the analysis to see your ATS score and placement readiness.</p>
              </div>
            )}
            {loading && (
              <div className="h-96 flex flex-col items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-3" />
                <p className="text-sm text-muted-foreground">Placement Intelligence Agent analyzing…</p>
              </div>
            )}
            {result && !result.error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                {/* ATS Score */}
                <div className="text-center p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-amber-500/10 border border-emerald-500/20">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">ATS Score</div>
                  <div className="text-5xl font-bold text-gradient mt-1">{result.atsScore}</div>
                  <div className="text-xs text-muted-foreground mt-1">out of 100</div>
                  <Badge variant="outline" className={`mt-2 text-[10px] ${result.atsScore >= 70 ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : result.atsScore >= 50 ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"}`}>
                    {result.predictedReadiness} readiness · {result.readinessPercent}%
                  </Badge>
                </div>

                {/* Breakdown */}
                <div>
                  <div className="text-xs font-semibold mb-2">Score Breakdown</div>
                  <div className="space-y-1.5">
                    {result.breakdown.map((b: any) => (
                      <div key={b.category}>
                        <div className="flex items-center justify-between text-xs mb-0.5">
                          <span>{b.category}</span>
                          <span className="font-mono font-semibold">{b.score}/100</span>
                        </div>
                        <Progress value={b.score} className="h-1.5" />
                        <div className="text-[10px] text-muted-foreground mt-0.5">{b.notes}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Strengths + Gaps */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                    <div className="text-[10px] font-semibold text-emerald-500 mb-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Strengths
                    </div>
                    <ul className="space-y-0.5">
                      {result.strengths.map((s: string, i: number) => (
                        <li key={i} className="text-[11px]">• {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20">
                    <div className="text-[10px] font-semibold text-amber-500 mb-1 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Gaps
                    </div>
                    <ul className="space-y-0.5">
                      {result.gaps.map((g: string, i: number) => (
                        <li key={i} className="text-[11px]">• {g}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Recommendations */}
                <div className="p-2.5 rounded-lg bg-card border border-border">
                  <div className="text-[10px] font-semibold mb-1 flex items-center gap-1">
                    <Target className="w-3 h-3 text-emerald-500" /> Recommendations
                  </div>
                  <ul className="space-y-0.5">
                    {result.recommendations.map((r: string, i: number) => (
                      <li key={i} className="text-[11px] text-muted-foreground">• {r}</li>
                    ))}
                  </ul>
                </div>

                {/* Recommended companies */}
                <div>
                  <div className="text-xs font-semibold mb-2 flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-amber-500" /> Recommended Companies
                  </div>
                  <div className="space-y-1.5">
                    {result.recommendedCompanies.map((c: any, i: number) => (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-lg border border-border bg-card/50">
                        <div className="flex-1">
                          <div className="text-xs font-medium">{c.name}</div>
                          <div className="text-[10px] text-muted-foreground">{c.reason}</div>
                        </div>
                        <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                          {c.match}% match
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
            {result?.error && (
              <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                {result.error}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Companies list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-purple-500" /> Recruiting Companies
          </CardTitle>
          <p className="text-[11px] text-muted-foreground">All companies visiting campus this season — sorted by package</p>
        </CardHeader>
        <CardContent>
          {companies === null ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(companies || []).map((c) => (
                <div key={c.id} className="p-3 rounded-xl border border-border bg-card/40 hover:bg-accent/30 transition-colors">
                  <div className="flex items-start justify-between mb-1">
                    <div className="font-semibold text-sm">{c.name}</div>
                    <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-mono">
                      ₹{c.package}L
                    </Badge>
                  </div>
                  <div className="text-[10px] text-muted-foreground">{c.industry} · {c.location}</div>
                  <div className="text-[10px] text-muted-foreground mt-1.5">Eligibility: {c.eligibility || "—"}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
