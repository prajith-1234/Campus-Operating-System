"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarClock, MapPin } from "lucide-react";
import { motion } from "framer-motion";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT"];
const DAY_LABELS: Record<string, string> = { MON: "Monday", TUE: "Tuesday", WED: "Wednesday", THU: "Thursday", FRI: "Friday", SAT: "Saturday" };

const SUBJECT_COLORS: Record<string, string> = {
  DBMS: "oklch(0.72 0.17 162)",
  CN: "oklch(0.8 0.15 75)",
  SE: "oklch(0.7 0.18 280)",
  TOC: "oklch(0.72 0.15 200)",
  OS: "oklch(0.72 0.2 350)",
  ML: "oklch(0.75 0.17 250)",
};

const SUBJECT_FULL: Record<string, string> = {
  OS: "Operating Systems",
  TOC: "Theory of Computation",
  SE: "Software Engineering",
  CN: "Computer Networks",
  DBMS: "Database Mgmt. Systems",
  ML: "Machine Learning",
};

export function TimetableView() {
  const [timetable, setTimetable] = React.useState<{ day: string; slots: any[] }[]>([]);
  const [loading, setLoading] = React.useState(true);
  const today = new Date().toLocaleDateString("en-US", { weekday: "short" }).toUpperCase().slice(0, 3);

  React.useEffect(() => {
    fetch("/api/timetable").then((r) => r.json()).then((d) => setTimetable(d.timetable)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-64 rounded-2xl shimmer" />)}</div>;
  }

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Weekly Timetable</h1>
        <p className="text-sm text-muted-foreground mt-1">Section A · Semester 6 · Computer Science & Engineering</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {DAYS.map((day, idx) => {
          const data = timetable.find((t) => t.day === day);
          const isToday = day === today;
          return (
            <motion.div
              key={day}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className={`h-full ${isToday ? "border-emerald-500/40 bg-emerald-500/5" : ""}`}>
                <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <CalendarClock className={`w-4 h-4 ${isToday ? "text-emerald-500" : "text-muted-foreground"}`} />
                    {DAY_LABELS[day]}
                  </CardTitle>
                  {isToday && <Badge className="text-[9px] bg-emerald-500 text-black">TODAY</Badge>}
                </CardHeader>
                <CardContent className="space-y-1.5">
                  {!data || data.slots.length === 0 ? (
                    <div className="text-center text-xs text-muted-foreground py-6">No classes</div>
                  ) : (
                    data.slots.map((s) => {
                      const color = SUBJECT_COLORS[s.code] ?? "oklch(0.6 0 0)";
                      return (
                        <div
                          key={s.id}
                          className="flex items-center gap-2 p-2 rounded-lg border border-border bg-card/40 hover:bg-accent/30 transition-colors"
                          style={{ borderLeftColor: color, borderLeftWidth: 3 }}
                        >
                          <div className="text-center w-12 shrink-0">
                            <div className="text-[10px] font-semibold font-mono">{s.startTime}</div>
                            <div className="text-[9px] text-muted-foreground">{s.endTime}</div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium truncate">{s.subject}</div>
                            <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <span className="font-mono">{s.code}</span>
                              <span>·</span>
                              <MapPin className="w-2.5 h-2.5" />
                              <span>{s.room}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
