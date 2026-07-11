"use client";

import * as React from "react";
import {
  LayoutDashboard,
  Sparkles,
  Network,
  BarChart3,
  Briefcase,
  Library,
  CalendarClock,
  Brain,
  BellRing,
  Shield,
  GraduationCap,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCampusStore, ViewId } from "@/stores/campus-store";
import { motion } from "framer-motion";

interface NavItem {
  id: ViewId;
  label: string;
  icon: React.ElementType;
  roles?: string[]; // restricted to these roles; undefined = all
  description: string;
}

const NAV: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, description: "Dashboard widgets & KPIs" },
  { id: "chat", label: "AI Chat", icon: Sparkles, description: "Multi-agent assistant" },
  { id: "agents", label: "Agent Workflow", icon: Network, description: "Visualize the LangGraph workflow" },
  { id: "analytics", label: "Analytics", icon: BarChart3, description: "Attendance & placement insights" },
  { id: "placement", label: "Placement", icon: Briefcase, description: "Resume review, ATS, predictions" },
  { id: "library", label: "Library / RAG", icon: Library, description: "Books, research, PDF chat" },
  { id: "timetable", label: "Timetable", icon: CalendarClock, description: "Weekly schedule" },
  { id: "memory", label: "AI Memory", icon: Brain, description: "Personalized long-term memory" },
  { id: "notifications", label: "Notifications", icon: BellRing, description: "Alerts and circulars" },
  { id: "admin", label: "Admin", icon: Shield, roles: ["ADMINISTRATOR", "PRINCIPAL"], description: "Institute-wide controls" },
];

export function Sidebar() {
  const { user, view, setView, logout } = useCampusStore();
  const items = NAV.filter((n) => !n.roles || (user && n.roles.includes(user.role)));

  return (
    <aside className="hidden md:flex w-64 flex-col border-r border-border bg-sidebar/80 backdrop-blur-xl">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-border">
        <div className="relative">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <GraduationCap className="w-5 h-5 text-black" />
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-sidebar" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-sm tracking-tight leading-none">CampusOS</span>
          <span className="text-[10px] text-muted-foreground font-mono tracking-wider">AI · v1.0</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-1">
        <div className="px-2 mb-2 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
          Workspace
        </div>
        {items.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={cn(
                "group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all relative",
                active
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              )}
            >
              {active && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-primary"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className={cn("w-4 h-4 shrink-0", active && "text-primary")} />
              <span className="flex-1 text-left truncate">{item.label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 text-primary" />}
            </button>
          );
        })}
      </nav>

      {/* User card */}
      {user && (
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50 transition-colors">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center text-sm font-bold text-black shrink-0">
              {user.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{user.name}</div>
              <div className="text-[10px] text-muted-foreground truncate font-mono">
                {user.role.replace(/_/g, " ").toLowerCase()}
              </div>
            </div>
            <button
              onClick={async () => {
                try {
                  await fetch("/api/auth/logout", { method: "POST" });
                } catch {}
                logout();
              }}
              className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
