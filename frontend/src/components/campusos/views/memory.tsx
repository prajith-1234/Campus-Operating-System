"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Brain, Plus, Trash2, Target, TrendingUp, Heart, Briefcase, Award, BookOpen, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = [
  { value: "LEARNING_GOAL", label: "Learning Goal", icon: Target, color: "oklch(0.72 0.17 162)" },
  { value: "WEAK_SUBJECT", label: "Weak Subject", icon: TrendingUp, color: "oklch(0.7 0.2 22)" },
  { value: "PLACEMENT_PROGRESS", label: "Placement Progress", icon: Briefcase, color: "oklch(0.7 0.18 280)" },
  { value: "RESUME_VERSION", label: "Resume Version", icon: BookOpen, color: "oklch(0.72 0.15 200)" },
  { value: "PREFERRED_COMPANY", label: "Preferred Company", icon: Heart, color: "oklch(0.72 0.2 350)" },
  { value: "CERTIFICATION", label: "Certification", icon: Award, color: "oklch(0.8 0.15 75)" },
  { value: "CAREER_GOAL", label: "Career Goal", icon: Target, color: "oklch(0.72 0.17 162)" },
  { value: "RESOURCE", label: "Resource", icon: BookOpen, color: "oklch(0.7 0.18 280)" },
  { value: "FEEDBACK", label: "AI Feedback", icon: Lightbulb, color: "oklch(0.8 0.15 75)" },
];

export function MemoryView() {
  const { toast } = useToast();
  const [memories, setMemories] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showForm, setShowForm] = React.useState(false);
  const [form, setForm] = React.useState({ category: "CAREER_GOAL", key: "", value: "", importance: 7 });

  const load = React.useCallback(() => {
    fetch("/api/memory").then((r) => r.json()).then((d) => setMemories(d.memories || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  React.useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!form.key.trim() || !form.value.trim()) {
      toast({ title: "Key and value are required", variant: "destructive" });
      return;
    }
    try {
      const res = await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed");
      toast({ title: "Memory saved", description: "The AI will consider this in future responses." });
      setForm({ category: "CAREER_GOAL", key: "", value: "", importance: 7 });
      setShowForm(false);
      load();
    } catch {
      toast({ title: "Save failed", variant: "destructive" });
    }
  };

  const del = async (id: string) => {
    await fetch("/api/memory", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    load();
  };

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">AI Memory</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your long-term personalized memory. The AI uses these entries to tailor every response — learning goals, weak subjects, placement progress, preferred companies, certifications, career goals.
          </p>
        </div>
        <Button onClick={() => setShowForm((s) => !s)} className="bg-gradient-to-r from-emerald-500 to-amber-500 text-black gap-2">
          <Plus className="w-4 h-4" />
          Add memory
        </Button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
          <Card>
            <CardHeader><CardTitle className="text-sm">New memory entry</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-background/60 border border-border focus:border-ring focus:outline-none text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Key</label>
                  <Input value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} placeholder="e.g. target_role" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Importance (1-10)</label>
                  <Input type="number" min={1} max={10} value={form.importance} onChange={(e) => setForm({ ...form, importance: Number(e.target.value) })} />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Value</label>
                <Textarea rows={3} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="e.g. Software Engineer (Backend) at a product company" />
              </div>
              <div className="flex gap-2">
                <Button onClick={save} className="bg-gradient-to-r from-emerald-500 to-amber-500 text-black">Save</Button>
                <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 rounded-2xl shimmer" />)}</div>
      ) : memories.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Brain className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No memories yet. Add your goals, weak subjects, and preferences to personalize the AI.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {memories.map((m, i) => {
            const cat = CATEGORIES.find((c) => c.value === m.category);
            const Icon = cat?.icon ?? Brain;
            const color = cat?.color ?? "oklch(0.6 0 0)";
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className="group hover:border-ring/30 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${color}20`, color }}>
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <Badge variant="outline" className="text-[9px]" style={{ backgroundColor: `${color}15`, color, borderColor: `${color}40` }}>
                            {cat?.label ?? m.category}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground font-mono">{m.key}</span>
                        </div>
                        <p className="text-sm leading-relaxed">{m.value}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 10 }).map((_, idx) => (
                              <div
                                key={idx}
                                className={`w-1 h-3 rounded-full ${idx < m.importance ? "" : "opacity-20"}`}
                                style={{ backgroundColor: color }}
                              />
                            ))}
                            <span className="text-[10px] text-muted-foreground ml-1">importance {m.importance}/10</span>
                          </div>
                          <button
                            onClick={() => del(m.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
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
