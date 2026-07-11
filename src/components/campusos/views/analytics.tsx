"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { TrendingUp, TrendingDown, Users, Building2, Award, AlertTriangle, Activity } from "lucide-react";

const COLORS = ["oklch(0.72 0.17 162)", "oklch(0.8 0.15 75)", "oklch(0.7 0.18 280)", "oklch(0.72 0.15 200)", "oklch(0.72 0.2 350)"];

const SUBJECT_FULL: Record<string, string> = {
  OS: "Operating Systems",
  TOC: "Theory of Computation",
  SE: "Software Engineering",
  CN: "Computer Networks",
  DBMS: "Database Mgmt. Systems",
  ML: "Machine Learning",
};

export function AnalyticsView() {
  const [attendance, setAttendance] = React.useState<any>(null);
  const [placement, setPlacement] = React.useState<any>(null);

  React.useEffect(() => {
    fetch("/api/analytics/attendance").then((r) => r.json()).then(setAttendance).catch(() => {});
    fetch("/api/analytics/placement").then((r) => r.json()).then(setPlacement).catch(() => {});
  }, []);

  if (!attendance || !placement || attendance.error || placement.error || !attendance.overall || !placement.totals) {
    return <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-64 rounded-2xl shimmer" />)}</div>;
  }

  const attOverall = attendance.overall;
  const pl = placement.totals;

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          AI-powered insights from the Analytics Agent — attendance trends, placement metrics, and department comparisons.
        </p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Activity} label="Attendance Rate" value={`${attOverall.rate}%`} sub={`${attOverall.present}/${attOverall.total} classes`} trend={attOverall.rate >= 75 ? +1.2 : -2.4} color="emerald" />
        <StatCard icon={Users} label="Total Students" value={String(pl.totalStudents)} sub={`${pl.totalCompanies} companies`} trend={0} color="purple" />
        <StatCard icon={Award} label="Placement Rate" value={`${pl.placementRate}%`} sub={`${pl.placed} placed`} trend={+5.2} color="amber" />
        <StatCard icon={Building2} label="Avg Package" value={`₹${pl.avgPackage}L`} sub={`Max ₹${pl.highestPackage}L`} trend={+0.8} color="emerald" />
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly attendance trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Weekly Attendance Trend</CardTitle>
            <p className="text-[11px] text-muted-foreground">Last 8 weeks · overall attendance rate</p>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={attendance.weekly}>
                  <defs>
                    <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.72 0.17 162)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="oklch(0.72 0.17 162)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.05)" />
                  <XAxis dataKey="week" stroke="oklch(0.7 0 0)" fontSize={10} />
                  <YAxis stroke="oklch(0.7 0 0)" fontSize={10} domain={[0, 100]} unit="%" />
                  <Tooltip contentStyle={{ background: "oklch(0.17 0 0)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="rate" stroke="oklch(0.72 0.17 162)" strokeWidth={2} fill="url(#attGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Per-subject attendance */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Per-Subject Attendance</CardTitle>
            <p className="text-[11px] text-muted-foreground">Subjects below 75% are flagged at-risk</p>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendance.perSubject} layout="vertical" margin={{ left: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.05)" horizontal={false} />
                  <XAxis type="number" stroke="oklch(0.7 0 0)" fontSize={10} domain={[0, 100]} unit="%" />
                  <YAxis 
                    type="category" 
                    dataKey="subject" 
                    stroke="oklch(0.7 0 0)" 
                    fontSize={10} 
                    width={90} 
                    tickFormatter={(tick) => SUBJECT_FULL[tick] ?? tick}
                  />
                  <Tooltip contentStyle={{ background: "oklch(0.17 0 0)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 8, fontSize: 12 }} formatter={(value: any) => [`${value}%`, "Attendance"]} labelFormatter={(label) => SUBJECT_FULL[label as string] ?? label} />
                  <Bar dataKey="rate" radius={[0, 4, 4, 0]}>
                    {attendance.perSubject.map((s: any, i: number) => (
                      <Cell key={i} fill={s.atRisk ? "oklch(0.7 0.2 22)" : COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Department-wise placement */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Department-wise Placement</CardTitle>
            <p className="text-[11px] text-muted-foreground">Placed vs total students per department</p>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={placement.deptWise}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.05)" />
                  <XAxis dataKey="code" stroke="oklch(0.7 0 0)" fontSize={10} />
                  <YAxis stroke="oklch(0.7 0 0)" fontSize={10} />
                  <Tooltip contentStyle={{ background: "oklch(0.17 0 0)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="total" name="Total" fill="oklch(0.4 0 0)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="placed" name="Placed" fill="oklch(0.72 0.17 162)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Package distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Company Package Distribution</CardTitle>
            <p className="text-[11px] text-muted-foreground">Number of companies by package range</p>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={placement.packages} dataKey="count" nameKey="range" cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={3}>
                    {placement.packages.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "oklch(0.17 0 0)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Company leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Recruiter Leaderboard</CardTitle>
          <p className="text-[11px] text-muted-foreground">Sorted by package — applications, interviews, offers</p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="text-left py-2 px-2 font-medium">Company</th>
                  <th className="text-left py-2 px-2 font-medium">Industry</th>
                  <th className="text-right py-2 px-2 font-medium">Package (LPA)</th>
                  <th className="text-right py-2 px-2 font-medium">Apps</th>
                  <th className="text-right py-2 px-2 font-medium">Interviewed</th>
                  <th className="text-right py-2 px-2 font-medium">Offers</th>
                </tr>
              </thead>
              <tbody>
                {placement.companyStats.map((c: any, i: number) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-accent/20">
                    <td className="py-2 px-2 font-medium">{c.name}</td>
                    <td className="py-2 px-2 text-muted-foreground">{c.industry}</td>
                    <td className="py-2 px-2 text-right font-mono">₹{c.package}</td>
                    <td className="py-2 px-2 text-right">{c.applications}</td>
                    <td className="py-2 px-2 text-right">{c.interviewed}</td>
                    <td className="py-2 px-2 text-right">
                      <span className="text-emerald-500 font-semibold">{c.offers}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, trend, color }: any) {
  const colorMap: any = {
    emerald: "text-emerald-500 bg-emerald-500/10",
    amber: "text-amber-500 bg-amber-500/10",
    purple: "text-purple-500 bg-purple-500/10",
  };
  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-2xl glass">
      <div className="flex items-center justify-between mb-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
        {trend !== 0 && (
          <div className={`flex items-center gap-0.5 text-[10px] font-medium ${trend > 0 ? "text-emerald-500" : "text-red-500"}`}>
            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-[10px] text-muted-foreground/80 mt-1">{sub}</div>
    </motion.div>
  );
}
