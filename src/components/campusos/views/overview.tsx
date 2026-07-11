"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  GraduationCap,
  CalendarCheck,
  Briefcase,
  Bell,
  BookOpen,
  Clock,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Library as LibraryIcon,
} from "lucide-react";
import { useCampusStore } from "@/stores/campus-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from "recharts";

interface OverviewData {
  user: { name: string; role: string; email: string; department: string | null };
  student: { rollNumber: string; department: string; semester: number; cgpa: number } | null;
  metrics: {
    cgpa: number;
    attendanceRate: number;
    applications: number;
    upcomingInterviews: number;
    activeBorrows: number;
    unreadNotifications: number;
    conversations: number;
  };
  applications: { id: string; company: string; status: string; appliedAt: string }[];
  upcomingInterviews: { id: string; company: string; type: string; round: number; scheduledAt: string }[];
  activeBorrows: { id: string; title: string; author: string; dueDate: string }[];
  todayTimetable: { id: string; subject: string; code: string; startTime: string; endTime: string; room: string }[];
}

const STATUS_COLORS: Record<string, string> = {
  APPLIED: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  SHORTLISTED: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  INTERVIEWED: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  OFFERED: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  REJECTED: "bg-red-500/10 text-red-500 border-red-500/20",
};

export function OverviewView() {
  const { user, setView, setAssistantOpen } = useCampusStore();
  const [data, setData] = React.useState<OverviewData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch("/api/analytics/overview")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl shimmer" />
        ))}
      </div>
    );
  }

  if (!data || !data.metrics) {
    return (
      <div className="p-6 text-red-500 bg-red-500/10 rounded-xl m-6 border border-red-500/20">
        <h3 className="font-bold mb-2">Error Loading Overview</h3>
        <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(data, null, 2)}</pre>
      </div>
    );
  }

  const m = data.metrics;
  const cgpaPct = (m.cgpa / 10) * 100;
  const attendancePct = m.attendanceRate;

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Welcome back, {user?.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {data.student
              ? `${data.student.rollNumber} · ${data.student.department} · Semester ${data.student.semester}`
              : `${user?.role.replace(/_/g, " ").toLowerCase()}`}
            {" · "}
            {new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <Button
          onClick={() => setAssistantOpen(true)}
          className="bg-gradient-to-r from-emerald-500 to-amber-500 text-black font-medium gap-2 self-start md:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          Ask CampusOS AI
        </Button>
      </motion.div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={GraduationCap}
          label="CGPA"
          value={m.cgpa.toFixed(2)}
          sublabel={`/ 10.0`}
          trend={+0.18}
          color="emerald"
          progress={cgpaPct}
        />
        <KpiCard
          icon={CalendarCheck}
          label="Attendance"
          value={`${m.attendanceRate.toFixed(1)}%`}
          sublabel={m.attendanceRate >= 75 ? "Eligible for exams" : "Below 75% — at risk"}
          trend={m.attendanceRate >= 75 ? +1.2 : -2.4}
          color={m.attendanceRate >= 75 ? "emerald" : "amber"}
          progress={attendancePct}
        />
        <KpiCard
          icon={Briefcase}
          label="Placement Apps"
          value={String(m.applications)}
          sublabel={`${m.upcomingInterviews} upcoming interview${m.upcomingInterviews !== 1 ? "s" : ""}`}
          trend={0}
          color="purple"
        />
        <KpiCard
          icon={Bell}
          label="Notifications"
          value={String(m.unreadNotifications)}
          sublabel={`${m.activeBorrows} book${m.activeBorrows !== 1 ? "s" : ""} due`}
          trend={0}
          color="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* AI Insight banner */}
        <Card className="lg:col-span-2 overflow-hidden relative border-emerald-500/20">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-amber-500/10 pointer-events-none" />
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <CardTitle className="text-sm">AI Insight of the Day</CardTitle>
              <Badge className="text-[9px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Multi-agent</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">
              {m.attendanceRate < 75 ? (
                <>
                  <strong className="text-amber-500">Attendance risk detected.</strong> Your attendance is{" "}
                  {m.attendanceRate.toFixed(1)}%, below the 75% threshold required for end-semester eligibility.
                  The <strong>Student Success Agent</strong> recommends attending the next 6 DBMS classes without
                  fail, and the <strong>Notification Agent</strong> has flagged this for weekly follow-up.
                </>
              ) : (
                <>
                  <strong className="text-emerald-500">You're on track.</strong> With CGPA{" "}
                  {m.cgpa.toFixed(2)} and attendance {m.attendanceRate.toFixed(1)}%, you qualify for{" "}
                  {m.applications > 0 ? "all upcoming placement drives" : "Tier 2 and Tier 3 placement drives"}.
                  The <strong>Placement Intelligence Agent</strong> recommends targeting 1 Tier-1 company this
                  season based on your profile.
                </>
              )}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => setView("chat")} className="gap-1.5 h-7 text-xs">
                <Sparkles className="w-3 h-3" /> Ask follow-up
                <ArrowRight className="w-3 h-3" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setView("analytics")} className="h-7 text-xs">
                View analytics
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setView("placement")} className="h-7 text-xs">
                Placement readiness
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* CGPA radial */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" /> CGPA Snapshot
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  innerRadius="65%"
                  outerRadius="100%"
                  data={[{ name: "CGPA", value: cgpaPct, fill: "oklch(0.72 0.17 162)" }]}
                  startAngle={90}
                  endAngle={-270}
                >
                  <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                  <RadialBar background={{ fill: "oklch(1 0 0 / 0.06)" }} dataKey="value" cornerRadius={20} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center -mt-12 relative z-10">
              <div className="text-3xl font-bold">{m.cgpa.toFixed(2)}</div>
              <div className="text-[10px] text-muted-foreground">out of 10.0</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Today's timetable */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" /> Today's Schedule
            </CardTitle>
            <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => setView("timetable")}>
              Full week →
            </Button>
          </CardHeader>
          <CardContent className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin">
            {data.todayTimetable.length === 0 ? (
              <div className="text-center py-6 text-sm text-muted-foreground">
                No classes scheduled today. Enjoy!
              </div>
            ) : (
              data.todayTimetable.map((t) => (
                <div key={t.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-border bg-card/50 hover:bg-accent/30 transition-colors">
                  <div className="text-center w-12 shrink-0">
                    <div className="text-xs font-semibold font-mono">{t.startTime}</div>
                    <div className="text-[9px] text-muted-foreground">{t.endTime}</div>
                  </div>
                  <div className="w-px h-8 bg-border" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{t.subject}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">{t.code} · {t.room}</div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Placement applications */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-purple-500" /> Placement Tracker
            </CardTitle>
            <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => setView("placement")}>
              All →
            </Button>
          </CardHeader>
          <CardContent className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin">
            {data.applications.length === 0 ? (
              <div className="text-center py-6 text-sm text-muted-foreground">
                No applications yet. <br /> Visit Placement to get matched.
              </div>
            ) : (
              data.applications.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-card/50">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{a.company}</div>
                    <div className="text-[10px] text-muted-foreground">
                      Applied {new Date(a.appliedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <Badge variant="outline" className={`text-[9px] ${STATUS_COLORS[a.status] ?? ""}`}>
                    {a.status}
                  </Badge>
                </div>
              ))
            )}
            {data.upcomingInterviews.length > 0 && (
              <div className="pt-2 border-t border-border">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5 font-semibold">Upcoming</div>
                {data.upcomingInterviews.map((i) => (
                  <div key={i.id} className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/5 border border-amber-500/20">
                    <Clock className="w-3 h-3 text-amber-500 shrink-0" />
                    <div className="text-xs">
                      <span className="font-medium">{i.company}</span>
                      <span className="text-muted-foreground"> · {i.type} R{i.round}</span>
                    </div>
                    <div className="ml-auto text-[10px] text-muted-foreground font-mono">
                      {new Date(i.scheduledAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Library + notifications combined */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm flex items-center gap-2">
              <LibraryIcon className="w-4 h-4 text-emerald-500" /> Library & Alerts
            </CardTitle>
            <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => setView("notifications")}>
              View →
            </Button>
          </CardHeader>
          <CardContent className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">Active borrows</div>
            {data.activeBorrows.length === 0 ? (
              <div className="text-xs text-muted-foreground py-2">No active borrows.</div>
            ) : (
              data.activeBorrows.map((b) => {
                const overdue = new Date(b.dueDate) < new Date();
                const daysLeft = Math.ceil((new Date(b.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={b.id} className="flex items-center gap-2 p-2 rounded-lg border border-border bg-card/50">
                    <BookOpen className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium truncate">{b.title}</div>
                      <div className="text-[9px] text-muted-foreground truncate">{b.author}</div>
                    </div>
                    <Badge variant="outline" className={`text-[9px] ${overdue ? "bg-red-500/10 text-red-500 border-red-500/20" : daysLeft <= 2 ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : ""}`}>
                      {overdue ? "Overdue" : `${daysLeft}d left`}
                    </Badge>
                  </div>
                );
              })
            )}
            <div className="pt-2 border-t border-border">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">Quick AI prompts</div>
              {["Predict my GPA", "Am I placement-ready?", "Suggest books for DBMS"].map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    useCampusStore.getState().setPendingPrompt(p);
                    setView("chat");
                  }}
                  className="w-full text-left text-xs p-2 rounded-lg hover:bg-accent/40 transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span className="flex-1">{p}</span>
                  <ArrowRight className="w-3 h-3 text-muted-foreground" />
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  sublabel,
  trend,
  color,
  progress,
}: {
  icon: any;
  label: string;
  value: string;
  sublabel: string;
  trend: number;
  color: "emerald" | "amber" | "purple";
  progress?: number;
}) {
  const colorMap = {
    emerald: "text-emerald-500 bg-emerald-500/10",
    amber: "text-amber-500 bg-amber-500/10",
    purple: "text-purple-500 bg-purple-500/10",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-2xl glass hover:glass-strong transition-all"
    >
      <div className="flex items-center justify-between mb-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
        {trend !== 0 && (
          <div className={`flex items-center gap-0.5 text-[10px] font-medium ${trend > 0 ? "text-emerald-500" : "text-red-500"}`}>
            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}
          </div>
        )}
      </div>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
      <div className="text-[10px] text-muted-foreground/80 mt-1">{sublabel}</div>
      {progress !== undefined && (
        <Progress value={progress} className="h-1 mt-2" />
      )}
    </motion.div>
  );
}
