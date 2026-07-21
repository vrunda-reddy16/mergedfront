import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { List, LayoutGrid, Plus, Search } from "lucide-react";
import { PageShell } from "@/components/admin/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { tasks, type TaskStatus } from "@/lib/admin-data";

export const Route = createFileRoute("/admin/tasks/")({
  component: TasksPage,
});

function statusTone(s: string) {
  switch (s) {
    case "In Progress":
      return "bg-blue-100 text-blue-700 border border-blue-200";
    case "Completed":
      return "bg-emerald-100 text-emerald-700 border border-emerald-200";
    case "In Review":
      return "bg-violet-100 text-violet-700 border border-violet-200";
    default:
      return "bg-slate-100 text-slate-700 border border-slate-200";
  }
}

function columnTone(col: TaskStatus) {
  switch (col) {
    case "In Progress":
      return "bg-blue-50/80 border-blue-100";
    case "Completed":
      return "bg-emerald-50/80 border-emerald-100";
    case "Todo":
      return "bg-slate-50/80 border-slate-200";
    default:
      return "bg-muted/30 border-border";
  }
}

function columnBadgeTone(col: TaskStatus) {
  switch (col) {
    case "In Progress":
      return "bg-blue-100 text-blue-700";
    case "Completed":
      return "bg-emerald-100 text-emerald-700";
    case "Todo":
      return "bg-slate-200 text-slate-700";
    default:
      return "bg-background text-muted-foreground";
  }
}

function priorityTone(p: string) {
  switch (p) {
    case "Critical":
      return "bg-red-100 text-red-700 border border-red-200";
    case "High":
      return "bg-rose-100 text-rose-700 border border-rose-200";
    case "Medium":
      return "bg-amber-100 text-amber-800 border border-amber-200";
    case "Low":
      return "bg-slate-100 text-slate-700 border border-slate-200";
    default:
      return "bg-secondary text-secondary-foreground";
  }
}

const KANBAN_COLUMNS: TaskStatus[] = ["Todo", "In Progress", "Completed"];
const PRIORITIES = ["Critical", "High", "Medium", "Low"];

function TasksPage() {
  const [view, setView] = useState<"list" | "kanban">("list");
  const [q, setQ] = useState("");
  const [priority, setPriority] = useState("all");
  const [status, setStatus] = useState("all");

  const filtered = useMemo(
    () =>
      tasks.filter((t) => {
        const matchesQ =
          !q ||
          t.title.toLowerCase().includes(q.toLowerCase()) ||
          t.project.toLowerCase().includes(q.toLowerCase());
        const matchesP = priority === "all" || t.priority === priority;
        const matchesS = status === "all" || t.status === status;
        return matchesQ && matchesP && matchesS;
      }),
    [q, priority, status],
  );

  return (
    <PageShell title="Task Board" description="Tasks across active projects.">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs value={view} onValueChange={(v) => setView(v as "list" | "kanban")}>
          <TabsList className="rounded-[12px]">
            <TabsTrigger value="list" className="rounded-[10px]">
              <List className="h-4 w-4" /> List
            </TabsTrigger>
            <TabsTrigger value="kanban" className="rounded-[10px]">
              <LayoutGrid className="h-4 w-4" /> Kanban
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <Button asChild className="rounded-[12px]">
          <Link to="/admin/tasks/create">
            <Plus className="h-4 w-4" /> New Task
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tasks..."
            className="rounded-[12px] pl-9"
          />
        </div>
        <Select value={priority} onValueChange={setPriority}>
          <SelectTrigger className="w-[170px] rounded-[12px]">
            <SelectValue placeholder="All priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            {PRIORITIES.map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[170px] rounded-[12px]">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {KANBAN_COLUMNS.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {view === "list" ? (
        <div className="grid gap-3">
          {filtered.map((t) => (
            <Link
              key={t.id}
              to="/admin/tasks/$id"
              params={{ id: t.id }}
              className="block rounded-[18px] border border-border bg-card p-4 transition hover:bg-accent/50"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{t.title}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {t.project} · {t.owner}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={cn("rounded-full px-2 py-0.5 font-medium", statusTone(t.status))}
                  >
                    {t.status}
                  </span>
                  <span
                    className={cn("rounded-full px-2 py-0.5 font-medium", priorityTone(t.priority))}
                  >
                    {t.priority}
                  </span>
                  <span className="text-muted-foreground">Due {t.due}</span>
                </div>
              </div>
            </Link>
          ))}
          {filtered.length === 0 && (
            <div className="rounded-[18px] border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No tasks match your filters.
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {KANBAN_COLUMNS.map((col) => {
            const items = filtered.filter((t) => t.status === col);
            return (
              <Card key={col} className={cn("rounded-[18px] border", columnTone(col))}>
                <CardContent className="space-y-2 p-3">
                  <div className="flex items-center justify-between px-1 pb-1">
                    <div className="text-sm font-semibold">{col}</div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-medium",
                        columnBadgeTone(col),
                      )}
                    >
                      {items.length}
                    </span>
                  </div>
                  {items.map((t) => (
                    <Link
                      key={t.id}
                      to="/admin/tasks/$id"
                      params={{ id: t.id }}
                      className="block rounded-[14px] border border-border bg-background p-3 transition hover:bg-accent/50"
                    >
                      <div className="text-sm font-medium">{t.title}</div>
                      <div className="mt-0.5 text-xs text-muted-foreground">{t.project}</div>
                      <div className="mt-2 flex items-center justify-between text-[11px]">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-medium",
                            priorityTone(t.priority),
                          )}
                        >
                          {t.priority}
                        </span>
                        <span className="text-muted-foreground">Due {t.due}</span>
                      </div>
                    </Link>
                  ))}
                  {items.length === 0 && (
                    <div className="rounded-[12px] border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                      No tasks
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}
