"use client";

import * as React from "react";
import { Search, Bell, Menu, Command, Sparkles } from "lucide-react";
import { useCampusStore } from "@/stores/campus-store";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export function TopBar() {
  const { user, setCommandOpen, setAssistantOpen, setView } = useCampusStore();
  const { toast } = useToast();
  const [notifCount, setNotifCount] = React.useState(0);

  React.useEffect(() => {
    if (!user) return;
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => setNotifCount(d.unread ?? 0))
      .catch(() => {});
  }, [user]);

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="h-full flex items-center gap-3 px-4 md:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => toast({ title: "Open on desktop for full sidebar", description: "Use the command palette (⌘K) to navigate." })}
        >
          <Menu className="w-5 h-5" />
        </Button>

        {/* Search / Command */}
        <button
          onClick={() => setCommandOpen(true)}
          className="group flex items-center gap-2 px-3 py-2 w-full max-w-md rounded-lg border border-border bg-muted/40 hover:bg-muted hover:border-ring/40 transition-all text-sm text-muted-foreground"
        >
          <Search className="w-4 h-4" />
          <span className="flex-1 text-left">Search or ask anything…</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-border bg-background text-[10px] font-mono">
            <Command className="w-3 h-3" />K
          </kbd>
        </button>

        <div className="flex-1" />

        {/* Status pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="text-xs font-medium text-emerald-500">All 9 agents online</span>
        </motion.div>

        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setView("notifications")}
          className="relative"
        >
          <Bell className="w-5 h-5" />
          {notifCount > 0 && (
            <Badge className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 text-[9px] flex items-center justify-center bg-amber-500 text-black border-2 border-background">
              {notifCount}
            </Badge>
          )}
        </Button>

        {/* Floating Assistant trigger */}
        <Button
          size="sm"
          onClick={() => setAssistantOpen(true)}
          className="bg-gradient-to-r from-emerald-500 to-amber-500 hover:opacity-90 text-black font-medium gap-1.5"
        >
          <Sparkles className="w-4 h-4" />
          <span className="hidden sm:inline">Ask CampusOS</span>
        </Button>
      </div>
    </header>
  );
}
