import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  List,
  LayoutGrid,
  RefreshCw,
  Download,
  Circle,
  Clock,
  CheckCircle2,
  MessageSquare,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge, PriorityBadge, STATUS_LABELS } from "@/components/task-status";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useStore, initialsOf, type Status, type Priority, type Task } from "@/lib/store";
import { CreateTaskDialog } from "@/components/create-task-dialog";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/tasks/")({
  head: () => ({
    meta: [
      { title: "My Tasks — TaskHub" },
      { name: "description", content: "Manage your assigned tasks in list or kanban view." },
    ],
  }),
  component: TasksPage,
});

function TasksPage() {
  const { state, currentUser, moveTask, employeeById } = useStore();
  const router = useRouter();
  const user = currentUser()!;
  const [view, setView] = useState<"list" | "kanban">("list");
  const [createOpen, setCreateOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<"all" | Priority>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "dueDate" | "priority">("newest");

  const onRefresh = async () => {
    setRefreshing(true);
    await router.invalidate();
    setTimeout(() => setRefreshing(false), 500);
    toast.success("Tasks refreshed");
  };

  const onExport = () => {
    const rows = [
      ["ID", "Title", "Priority", "Status", "Due", "Progress", "Assignee", "Assigner"],
      ...tasks.map((t) => [
        t.id,
        t.title.replace(/"/g, '""'),
        t.priority,
        t.status,
        format(new Date(t.dueDate), "yyyy-MM-dd"),
        `${t.progress}%`,
        employeeById(t.assigneeId)?.name ?? "",
        employeeById(t.assignerId)?.name ?? "",
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c)}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tasks-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${tasks.length} tasks`);
  };

  const tasks = useMemo(() => {
    const priorityRank: Record<Priority, number> = { low: 1, medium: 2, high: 3 };
    const list = state.tasks.filter(
      (t) =>
        t.assigneeId === user.id && (priorityFilter === "all" || t.priority === priorityFilter),
    );
    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return +new Date(b.createdAt ?? b.dueDate) - +new Date(a.createdAt ?? a.dueDate);
        case "oldest":
          return +new Date(a.createdAt ?? a.dueDate) - +new Date(b.createdAt ?? b.dueDate);
        case "dueDate":
          return +new Date(a.dueDate) - +new Date(b.dueDate);
        case "priority":
          return priorityRank[b.priority] - priorityRank[a.priority];
        default:
          return 0;
      }
    });
  }, [state.tasks, user.id, priorityFilter, sortBy]);

  const mine = state.tasks.filter((t) => t.assigneeId === user.id);
  const kpi = {
    assigned: mine.length,
    inProgress: mine.filter((t) => t.status === "in_progress").length,
    completed: mine.filter((t) => t.status === "completed").length,
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Tasks</h1>
          <p className="text-sm text-muted-foreground">Manage your assigned work efficiently.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-xl"
            onClick={onRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} /> Refresh
          </Button>
          <Button variant="outline" size="sm" className="h-9 rounded-xl" onClick={onExport}>
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
          <Button size="sm" className="h-9 rounded-xl" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Task
          </Button>
        </div>
      </header>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard label="Assigned" value={kpi.assigned} sub="Assigned to you" icon={Circle} />
        <KpiCard label="In Progress" value={kpi.inProgress} sub="Active work" icon={Clock} />
        <KpiCard label="Completed" value={kpi.completed} sub="This period" icon={CheckCircle2} />
      </section>

      {/* View toggle */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-1 rounded-xl border bg-card p-1">
          {(
            [
              { key: "all", label: "All Tasks" },
              { key: "high", label: "High" },
              { key: "medium", label: "Medium" },
              { key: "low", label: "Low" },
            ] as { key: "all" | Priority; label: string }[]
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setPriorityFilter(opt.key)}
              className={cn(
                "h-7 px-3 rounded-lg text-xs font-medium transition-colors",
                priorityFilter === opt.key
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
          <SelectTrigger className="h-8 w-[130px] rounded-lg text-xs border bg-card focus:ring-0">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent className="rounded-lg">
            <SelectItem value="newest" className="text-xs">
              Newest
            </SelectItem>
            <SelectItem value="oldest" className="text-xs">
              Oldest
            </SelectItem>
            <SelectItem value="dueDate" className="text-xs">
              Due Date
            </SelectItem>
            <SelectItem value="priority" className="text-xs">
              Priority
            </SelectItem>
          </SelectContent>
        </Select>
        <div className="ml-auto">
          <Tabs value={view} onValueChange={(v) => setView(v as "list" | "kanban")}>
            <TabsList className="rounded-xl">
              <TabsTrigger value="list" className="rounded-lg">
                <List className="h-3.5 w-3.5" /> List
              </TabsTrigger>
              <TabsTrigger value="kanban" className="rounded-lg">
                <LayoutGrid className="h-3.5 w-3.5" /> Kanban
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <Tabs value={view}>
        <TabsContent value="list" className="m-0">
          <div className="rounded-[18px] border bg-card overflow-hidden">
            {tasks.length === 0 ? (
              <div className="p-12 text-center text-sm text-muted-foreground">
                No tasks match your filters.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-muted-foreground border-b">
                    <th className="text-left font-medium px-5 py-3">Task</th>
                    <th className="text-left font-medium px-3 py-3">Project</th>
                    <th className="text-left font-medium px-3 py-3">Priority</th>
                    <th className="text-left font-medium px-3 py-3">Status</th>
                    <th className="text-left font-medium px-3 py-3">Due</th>
                    <th className="text-left font-medium px-3 py-3">Progress</th>
                    <th className="text-left font-medium px-3 py-3">Assigned by</th>
                    <th className="text-right font-medium px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {tasks.map((t, i) => {
                    const assigner = employeeById(t.assignerId);
                    const project = t.project ?? PROJECTS[i % PROJECTS.length];
                    const isOverdue = t.status !== "completed" && new Date(t.dueDate) < new Date();
                    return (
                      <tr key={t.id} className="hover:bg-muted/40 transition-colors">
                        <td className="px-5 py-3.5">
                          <Link
                            to="/tasks/$taskId"
                            params={{ taskId: t.id }}
                            search={{ tab: "overview" }}
                            className="block"
                          >
                            <div className="font-medium truncate">{t.title}</div>
                            <div className="text-[11px] text-muted-foreground">
                              {t.code ?? `T-${1040 + i}`}
                            </div>
                          </Link>
                        </td>
                        <td className="px-3 py-3.5 text-muted-foreground">{project}</td>
                        <td className="px-3 py-3.5">
                          <PriorityDot priority={t.priority} />
                        </td>
                        <td className="px-3 py-3.5">
                          <StatusBadge status={t.status} />
                        </td>
                        <td
                          className={cn(
                            "px-3 py-3.5 tabular-nums",
                            isOverdue && "text-destructive font-medium",
                          )}
                        >
                          {format(new Date(t.dueDate), "MMM d")}
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="flex items-center gap-2 min-w-[140px]">
                            <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  t.status === "completed" && "bg-emerald-500",
                                  t.status === "in_progress" && "bg-blue-500",
                                  t.status === "todo" && "bg-muted-foreground/40",
                                )}
                                style={{ width: `${t.progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground tabular-nums w-8 text-right">
                              {t.progress}%
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6 border">
                              <AvatarFallback className="text-[10px]">
                                {initialsOf(assigner?.name ?? "")}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs truncate">{assigner?.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              to="/tasks/$taskId"
                              params={{ taskId: t.id }}
                              search={{ tab: "overview" }}
                              className="inline-grid place-items-center h-7 w-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60"
                              title="Open task"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                            <Link
                              to="/tasks/$taskId"
                              params={{ taskId: t.id }}
                              search={{ tab: "discussion" }}
                              className="inline-grid place-items-center h-7 w-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60"
                              title="Open discussion"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </TabsContent>

        <TabsContent value="kanban" className="m-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(["todo", "in_progress", "completed"] as Status[]).map((col) => (
              <KanbanColumn
                key={col}
                status={col}
                tasks={tasks.filter((t) => t.status === col)}
                onDrop={moveTask}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <CreateTaskDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}

const PROJECTS = ["Vertex", "Orion", "Nimbus", "Atlas", "Helix", "Zenith"];

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  sub: string;
  icon: React.ElementType;
  tone?: "danger";
}) {
  return (
    <div className="rounded-[18px] border bg-card p-5">
      <div className="flex items-start justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Icon
          className={cn("h-4 w-4 text-muted-foreground", tone === "danger" && "text-destructive")}
        />
      </div>
      <div
        className={cn(
          "mt-2 text-3xl font-semibold tabular-nums",
          tone === "danger" && "text-destructive",
        )}
      >
        {value}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
    </div>
  );
}

function PriorityDot({ priority }: { priority: Priority }) {
  const map: Record<string, { color: string; label: string }> = {
    high: { color: "bg-foreground", label: "High" },
    medium: { color: "bg-muted-foreground", label: "Medium" },
    low: { color: "bg-muted-foreground/50", label: "Low" },
  };
  const p = map[priority] ?? { color: "bg-muted-foreground/50", label: "—" };
  return (
    <div className="flex items-center gap-2">
      <span className={cn("h-2 w-2 rounded-full", p.color)} />
      <span className="text-sm">{p.label}</span>
    </div>
  );
}

function KanbanColumn({
  status,
  tasks,
  onDrop,
}: {
  status: Status;
  tasks: Task[];
  onDrop: (id: string, s: Status) => void;
}) {
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        setOver(false);
        const id = e.dataTransfer.getData("text/plain");
        if (id) onDrop(id, status);
      }}
      className={cn(
        "rounded-[18px] border bg-muted/30 p-3 flex flex-col min-h-[400px] transition-colors",
        over && "bg-muted/60",
      )}
    >
      <div className="flex items-center justify-between px-2 pb-3">
        <div className="flex items-center gap-2">
          <StatusBadge status={status} />
          <span className="text-xs text-muted-foreground">{tasks.length}</span>
        </div>
      </div>
      <div className="space-y-2 flex-1">
        {tasks.map((t) => (
          <KanbanCard key={t.id} task={t} />
        ))}
      </div>
    </div>
  );
}

function KanbanCard({ task }: { task: Task }) {
  const { employeeById } = useStore();
  const assigner = employeeById(task.assignerId);
  return (
    <Link
      to="/tasks/$taskId"
      params={{ taskId: task.id }}
      search={{ tab: "overview" }}
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}
      className="block rounded-[14px] bg-card border p-3 hover:border-foreground/30 transition-colors cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-sm font-medium leading-snug">{task.title}</div>
        <PriorityBadge priority={task.priority} className="shrink-0" />
      </div>
      <div className="mt-1 text-xs text-muted-foreground line-clamp-2">{task.description}</div>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Avatar className="h-5 w-5 border">
            <AvatarFallback className="text-[9px]">
              {initialsOf(assigner?.name ?? "")}
            </AvatarFallback>
          </Avatar>
          <span className="text-[10px] text-muted-foreground">
            by {assigner?.name?.split(" ")[0]}
          </span>
        </div>
        <span className="text-[10px] text-muted-foreground">
          {format(new Date(task.dueDate), "MMM d")}
        </span>
      </div>
    </Link>
  );
}

export { STATUS_LABELS };
