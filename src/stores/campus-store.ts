"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ViewId =
  | "overview"
  | "chat"
  | "agents"
  | "analytics"
  | "placement"
  | "library"
  | "timetable"
  | "memory"
  | "notifications"
  | "admin";

export interface AppUser {
  id: string;
  email: string;
  name: string;
  role: string;
  department?: string | null;
  avatarUrl?: string | null;
}

interface CampusOSState {
  user: AppUser | null;
  view: ViewId;
  commandOpen: boolean;
  assistantOpen: boolean;
  theme: "dark" | "light";
  pendingPrompt: string | null;
  setUser: (u: AppUser | null) => void;
  setView: (v: ViewId) => void;
  setCommandOpen: (v: boolean) => void;
  setAssistantOpen: (v: boolean) => void;
  toggleTheme: () => void;
  setPendingPrompt: (p: string | null) => void;
  logout: () => void;
}

export const useCampusStore = create<CampusOSState>()(
  persist(
    (set) => ({
      user: null,
      view: "overview",
      commandOpen: false,
      assistantOpen: false,
      theme: "dark",
      pendingPrompt: null,
      setUser: (u) => set({ user: u }),
      setView: (v) => set({ view: v }),
      setCommandOpen: (v) => set({ commandOpen: v }),
      setAssistantOpen: (v) => set({ assistantOpen: v }),
      toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setPendingPrompt: (p) => set({ pendingPrompt: p }),
      logout: () => set({ user: null, view: "overview" }),
    }),
    { name: "campusos-store" }
  )
);
