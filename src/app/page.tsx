"use client";

import * as React from "react";
import { useCampusStore } from "@/stores/campus-store";
import { LandingPage } from "@/components/campusos/views/landing";
import { Sidebar } from "@/components/campusos/shell/sidebar";
import { TopBar } from "@/components/campusos/shell/topbar";
import { CommandPalette } from "@/components/campusos/shell/command-palette";
import { FloatingAssistant } from "@/components/campusos/shell/floating-assistant";
import { OverviewView } from "@/components/campusos/views/overview";
import { ChatView } from "@/components/campusos/views/chat";
import { AgentsView } from "@/components/campusos/views/agents";
import { AnalyticsView } from "@/components/campusos/views/analytics";
import { PlacementView } from "@/components/campusos/views/placement";
import { LibraryView } from "@/components/campusos/views/library";
import { TimetableView } from "@/components/campusos/views/timetable";
import { MemoryView } from "@/components/campusos/views/memory";
import { NotificationsView } from "@/components/campusos/views/notifications";
import { AdminView } from "@/components/campusos/views/admin";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { user, view, setUser } = useCampusStore();
  const [bootChecked, setBootChecked] = React.useState(false);

  // On mount, check if there's an existing session
  React.useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user || null);
      })
      .catch(() => {})
      .finally(() => setBootChecked(true));
  }, [setUser]);

  // Keyboard shortcut for command palette
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        useCampusStore.getState().setCommandOpen(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "j") {
        e.preventDefault();
        useCampusStore.getState().setAssistantOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (!bootChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-amber-500 animate-pulse" />
          <div className="text-sm text-muted-foreground font-mono">Initializing CampusOS AI…</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LandingPage />;
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="h-full"
            >
              <ViewRouter view={view} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <CommandPalette />
      <FloatingAssistant />
    </div>
  );
}

function ViewRouter({ view }: { view: string }) {
  switch (view) {
    case "overview": return <OverviewView />;
    case "chat": return <ChatView />;
    case "agents": return <AgentsView />;
    case "analytics": return <AnalyticsView />;
    case "placement": return <PlacementView />;
    case "library": return <LibraryView />;
    case "timetable": return <TimetableView />;
    case "memory": return <MemoryView />;
    case "notifications": return <NotificationsView />;
    case "admin": return <AdminView />;
    default: return <OverviewView />;
  }
}
