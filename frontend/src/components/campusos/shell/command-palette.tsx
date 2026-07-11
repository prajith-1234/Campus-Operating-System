"use client";

import * as React from "react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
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
  Search,
  Zap,
  BookOpen,
  GraduationCap,
  FileText,
  HelpCircle,
} from "lucide-react";
import { useCampusStore, ViewId } from "@/stores/campus-store";
import { useToast } from "@/hooks/use-toast";

const NAV: { id: ViewId; label: string; icon: any; hint: string }[] = [
  { id: "overview", label: "Overview Dashboard", icon: LayoutDashboard, hint: "KPIs and widgets" },
  { id: "chat", label: "AI Chat Assistant", icon: Sparkles, hint: "Multi-agent conversation" },
  { id: "agents", label: "Agent Workflow", icon: Network, hint: "Visualize LangGraph" },
  { id: "analytics", label: "Analytics", icon: BarChart3, hint: "Charts and insights" },
  { id: "placement", label: "Placement Intelligence", icon: Briefcase, hint: "Resume / ATS" },
  { id: "library", label: "Library & RAG", icon: Library, hint: "Books and research" },
  { id: "timetable", label: "Timetable", icon: CalendarClock, hint: "Weekly schedule" },
  { id: "memory", label: "AI Memory", icon: Brain, hint: "Long-term memory" },
  { id: "notifications", label: "Notifications", icon: BellRing, hint: "Alerts" },
];

const QUICK_PROMPTS = [
  "Predict my GPA this semester",
  "Review my resume for SDE roles",
  "Am I eligible for placements?",
  "What's the attendance policy?",
  "Suggest books for DBMS",
  "Generate a study plan for end-sems",
  "Which companies match my profile?",
  "What's on my timetable today?",
];

export function CommandPalette() {
  const { commandOpen, setCommandOpen, setView, setAssistantOpen } = useCampusStore();
  const { toast } = useToast();
  const [query, setQuery] = React.useState("");

  const runQuickPrompt = (p: string) => {
    setCommandOpen(false);
    useCampusStore.getState().setPendingPrompt(p);
    setView("chat");
  };

  return (
    <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
      <CommandInput placeholder="Type a command, search, or ask CampusOS AI…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Ask CampusOS AI">
          {QUICK_PROMPTS.filter((p) => p.toLowerCase().includes(query.toLowerCase())).slice(0, 4).map((p) => (
            <CommandItem
              key={p}
              onSelect={() => runQuickPrompt(p)}
              className="gap-2"
            >
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="flex-1">{p}</span>
              <CommandShortcut>↵</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Navigate">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <CommandItem
                key={item.id}
                onSelect={() => {
                  setView(item.id);
                  setCommandOpen(false);
                }}
                className="gap-2"
              >
                <Icon className="w-4 h-4 text-emerald-500" />
                <span className="flex-1">{item.label}</span>
                <span className="text-xs text-muted-foreground">{item.hint}</span>
              </CommandItem>
            );
          })}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Quick Actions">
          <CommandItem
            onSelect={() => {
              setAssistantOpen(true);
              setCommandOpen(false);
            }}
            className="gap-2"
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Open Floating Assistant</span>
            <CommandShortcut>⌘J</CommandShortcut>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setView("placement");
              setCommandOpen(false);
              toast({ title: "Resume Review opened", description: "Paste your resume to get an instant ATS score." });
            }}
            className="gap-2"
          >
            <FileText className="w-4 h-4 text-primary" />
            <span>Review my resume</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setView("library");
              setCommandOpen(false);
            }}
            className="gap-2"
          >
            <BookOpen className="w-4 h-4 text-primary" />
            <span>Search the knowledge base</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setView("chat");
              setCommandOpen(false);
            }}
            className="gap-2"
          >
            <GraduationCap className="w-4 h-4 text-primary" />
            <span>New AI conversation</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
