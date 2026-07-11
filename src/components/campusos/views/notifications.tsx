"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BellRing, AlertTriangle, Calendar, Briefcase, FileText, Info, Check, CheckCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TYPE_CONFIG: Record<string, { icon: any; color: string; bg: string; label: string }> = {
  ATTENDANCE_WARNING: { icon: AlertTriangle, color: "oklch(0.7 0.2 22)", bg: "oklch(0.7 0.2 22 / 0.1)", label: "Attendance" },
  PLACEMENT_ALERT: { icon: Briefcase, color: "oklch(0.7 0.18 280)", bg: "oklch(0.7 0.18 280 / 0.1)", label: "Placement" },
  DUE_DATE: { icon: Calendar, color: "oklch(0.8 0.15 75)", bg: "oklch(0.8 0.15 75 / 0.1)", label: "Due Date" },
  CIRCULAR: { icon: FileText, color: "oklch(0.72 0.15 200)", bg: "oklch(0.72 0.15 200 / 0.1)", label: "Circular" },
  REMINDER: { icon: Calendar, color: "oklch(0.72 0.17 162)", bg: "oklch(0.72 0.17 162 / 0.1)", label: "Reminder" },
  SYSTEM: { icon: Info, color: "oklch(0.65 0.05 240)", bg: "oklch(0.65 0.05 240 / 0.1)", label: "System" },
};

const PRIORITY_COLOR: Record<string, string> = {
  LOW: "bg-muted text-muted-foreground",
  NORMAL: "bg-blue-500/10 text-blue-500",
  HIGH: "bg-amber-500/10 text-amber-500",
  URGENT: "bg-red-500/10 text-red-500",
};

export function NotificationsView() {
  const { toast } = useToast();
  const [notifs, setNotifs] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState<"all" | "unread">("all");

  const load = React.useCallback(() => {
    fetch("/api/notifications").then((r) => r.json()).then((d) => setNotifs(d.notifications || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  React.useEffect(() => { load(); }, [load]);

  const markRead = async (id: string) => {
    await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, read: true }) });
    load();
  };

  const markAllRead = async () => {
    await Promise.all(notifs.filter((n) => !n.read).map((n) =>
      fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: n.id, read: true }) })
    ));
    toast({ title: "All notifications marked as read" });
    load();
  };

  const filtered = filter === "unread" ? notifs.filter((n) => !n.read) : notifs;
  const unreadCount = notifs.filter((n) => !n.read).length;

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {unreadCount} unread of {notifs.length} total · personalized alerts from the Notification Agent
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>All</Button>
          <Button size="sm" variant={filter === "unread" ? "default" : "outline"} onClick={() => setFilter("unread")}>Unread ({unreadCount})</Button>
          {unreadCount > 0 && (
            <Button size="sm" variant="ghost" onClick={markAllRead} className="gap-1.5">
              <CheckCheck className="w-3.5 h-3.5" /> Mark all read
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-20 rounded-xl shimmer" />)}</div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <BellRing className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>{filter === "unread" ? "No unread notifications. You're all caught up!" : "No notifications yet."}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((n, i) => {
            const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.SYSTEM;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className={`group ${!n.read ? "border-l-4" : "opacity-70"}`} style={!n.read ? { borderLeftColor: cfg.color } : {}}>
                  <CardContent className="p-3.5 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-semibold">{n.title}</span>
                        <Badge variant="outline" className={`text-[9px] ${PRIORITY_COLOR[n.priority]}`}>{n.priority}</Badge>
                        <Badge variant="outline" className="text-[9px]" style={{ backgroundColor: cfg.bg, color: cfg.color, borderColor: `${cfg.color}40` }}>
                          {cfg.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{n.body}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {new Date(n.createdAt).toLocaleString()}
                        </span>
                        {n.actionUrl && (
                          <button className="text-[10px] text-emerald-500 hover:underline">View →</button>
                        )}
                      </div>
                    </div>
                    {!n.read && (
                      <button
                        onClick={() => markRead(n.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground"
                        title="Mark as read"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
