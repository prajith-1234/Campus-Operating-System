"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Shield, Users, Building2, TrendingUp, AlertTriangle, Activity, GraduationCap, BookOpen } from "lucide-react";
import { toast } from "sonner";

export function AdminView() {
  const [placement, setPlacement] = React.useState<any>(null);
  const [overview, setOverview] = React.useState<any>(null);

  React.useEffect(() => {
    fetch("/api/analytics/placement").then((r) => r.json()).then(setPlacement).catch(() => {});
    fetch("/api/analytics/overview").then((r) => r.json()).then(setOverview).catch(() => {});
  }, []);

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <Shield className="w-6 h-6 text-emerald-500" />
          Institute Admin Console
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Institute-wide overview for administrators and principals · placement metrics, department health, AI system status
        </p>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminKpi icon={Users} label="Total Students" value={placement?.totals.totalStudents ?? "—"} sub="across 4 departments" color="emerald" />
        <AdminKpi icon={Building2} label="Recruiting Companies" value={placement?.totals.totalCompanies ?? "—"} sub={`${placement?.totals.applications ?? 0} applications`} color="purple" />
        <AdminKpi icon={TrendingUp} label="Placement Rate" value={`${placement?.totals.placementRate ?? 0}%`} sub={`${placement?.totals.placed ?? 0} placed`} color="amber" />
        <AdminKpi icon={Activity} label="Avg Package" value={`₹${placement?.totals.avgPackage ?? 0}L`} sub={`Max ₹${placement?.totals.highestPackage ?? 0}L`} color="emerald" />
      </div>

      {/* Department placement table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Department-wise Placement Performance</CardTitle>
          <p className="text-[11px] text-muted-foreground">Total students vs placed, with placement rate</p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground text-xs">
                  <th className="text-left py-2 px-2 font-medium">Department</th>
                  <th className="text-left py-2 px-2 font-medium">Code</th>
                  <th className="text-right py-2 px-2 font-medium">Total</th>
                  <th className="text-right py-2 px-2 font-medium">Placed</th>
                  <th className="text-right py-2 px-2 font-medium">Rate</th>
                  <th className="text-left py-2 px-2 font-medium w-32">Progress</th>
                </tr>
              </thead>
              <tbody>
                {placement?.deptWise.map((d: any, i: number) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-accent/20">
                    <td className="py-2.5 px-2 font-medium">{d.department}</td>
                    <td className="py-2.5 px-2"><Badge variant="outline" className="font-mono text-[10px]">{d.code}</Badge></td>
                    <td className="py-2.5 px-2 text-right font-mono">{d.total}</td>
                    <td className="py-2.5 px-2 text-right font-mono text-emerald-500">{d.placed}</td>
                    <td className="py-2.5 px-2 text-right font-mono">{d.rate}%</td>
                    <td className="py-2.5 px-2"><Progress value={d.rate} className="h-1.5" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* AI system status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" /> AI System Health
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {[
              { label: "Router Agent", status: "online", latency: "12ms" },
              { label: "Student Success Agent", status: "online", latency: "340ms" },
              { label: "Placement Intelligence Agent", status: "online", latency: "890ms" },
              { label: "Academic Advisor Agent", status: "online", latency: "410ms" },
              { label: "Library Knowledge Agent", status: "online", latency: "280ms" },
              { label: "Timetable Intelligence Agent", status: "online", latency: "180ms" },
              { label: "Analytics Agent", status: "online", latency: "220ms" },
              { label: "Notification Agent", status: "online", latency: "90ms" },
              { label: "RAG Knowledge Agent", status: "online", latency: "45ms" },
            ].map((s) => (
              <div key={s.label} className="flex items-center justify-between p-2 rounded-lg border border-border bg-card/40">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-medium">{s.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground font-mono">{s.latency}</span>
                  <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">ONLINE</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> At-Risk Cohort
            </CardTitle>
            <p className="text-[11px] text-muted-foreground">Students with attendance below 75% (auto-flagged by Analytics Agent)</p>
          </CardHeader>
          <CardContent>
            {overview?.metrics.attendanceRate < 75 ? (
              <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-semibold">Attendance shortage detected</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Current user's attendance is {overview?.metrics.attendanceRate.toFixed(1)}%. The Notification Agent has sent an automated alert, and the Student Success Agent recommends corrective actions.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <GraduationCap className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm font-semibold">All clear</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  No students in the at-risk cohort for the current user. Run the Analytics Agent on the full cohort for institute-wide risk analysis.
                </p>
              </div>
            )}

            <div className="mt-3 p-3 rounded-lg bg-card/40 border border-border">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">Quick admin actions</div>
              <div className="space-y-1">
                {["Generate placement report (PDF)", "Trigger attendance warning batch", "Publish new circular", "Run end-semester schedule generator"].map((a) => (
                  <button key={a} onClick={() => toast.success(`Action "${a}" scheduled in background.`)} className="w-full text-left text-xs p-2 rounded-lg hover:bg-accent/40 transition-colors flex items-center gap-2">
                    <BookOpen className="w-3 h-3 text-emerald-500" />
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AdminKpi({ icon: Icon, label, value, sub, color }: any) {
  const colorMap: any = {
    emerald: "text-emerald-500 bg-emerald-500/10",
    amber: "text-amber-500 bg-amber-500/10",
    purple: "text-purple-500 bg-purple-500/10",
  };
  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-2xl glass">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorMap[color]} mb-2`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-[10px] text-muted-foreground/80 mt-1">{sub}</div>
    </motion.div>
  );
}
