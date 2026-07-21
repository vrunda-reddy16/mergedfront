import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Activity as ActivityIcon,
  CheckSquare,
  MessageSquare,
  Paperclip,
  Users,
  MapPin,
  Calendar as CalendarIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import { useStore, initialsOf } from "@/lib/store";
import { formatDistanceToNowStrict, isToday, isYesterday, isSameDay, format } from "date-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/activity")({
  head: () => ({
    meta: [
      { title: "Activity Feed — TaskHub" },
      {
        name: "description",
        content: "Recent workspace activity across tasks, attendance, and collaboration.",
      },
    ],
  }),
  component: ActivityPage,
});

type Category = "all" | "tasks" | "comments" | "attendance" | "calendar" | "workspace";

interface FeedItem {
  id: string;
  actorId: string;
  actorName?: string;
  createdAt: string;
  category: Exclude<Category, "all">;
  tags: { label: string; tone?: "solid" | "muted" | "accent" | "success" | "warning" | "danger" }[];
  project?: string;
  headline: string;
  taskRef?: { id: string; title: string };
  contextLabel?: string;
}

function ActivityPage() {
  const { state, employeeById, currentUser } = useStore();
  const user = currentUser()!;
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Category>("all");
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);

  const now = Date.now();
  const H = 3600_000;
  const items: FeedItem[] = useMemo(
    () => [
      {
        id: "f1",
        actorId: user.id,
        createdAt: new Date(now - 33 * 60_000).toISOString(),
        category: "attendance",
        tags: [
          { label: "Clock in", tone: "muted" },
          { label: "On time", tone: "success" },
        ],
        headline: "Clocked in for the day",
        contextLabel: "Attendance",
      },
      {
        id: "f2",
        actorId: user.id,
        createdAt: new Date(now - 1 * H).toISOString(),
        category: "tasks",
        tags: [
          { label: "Task completed", tone: "solid" },
          { label: "Completed", tone: "muted" },
        ],
        project: "Vertex",
        headline: "Marked task as Completed",
        taskRef: { id: "t3", title: "Quarterly performance report" },
      },
      {
        id: "f3",
        actorId: "u2",
        createdAt: new Date(now - 2 * H).toISOString(),
        category: "comments",
        tags: [{ label: "Comment", tone: "muted" }],
        project: "Atlas",
        headline: "Left a comment: \u201CReady for review whenever you get a moment.\u201D",
        taskRef: { id: "t1", title: "Refactor auth middleware" },
      },
      {
        id: "f4",
        actorId: "u5",
        createdAt: new Date(now - 3 * H).toISOString(),
        category: "workspace",
        tags: [{ label: "File uploaded", tone: "muted" }],
        headline: "Uploaded 2 files: empty-dashboard.png, onboarding-spec.pdf",
        contextLabel: "design-team",
      },
      {
        id: "f5",
        actorId: "u3",
        createdAt: new Date(now - 4 * H).toISOString(),
        category: "tasks",
        tags: [
          { label: "Task assigned", tone: "muted" },
          { label: "In Progress", tone: "warning" },
        ],
        project: "Orion",
        headline: "Assigned this task to you",
        taskRef: { id: "t2", title: "Investigate flaky checkout E2E" },
      },
      {
        id: "f6",
        actorId: "u5",
        createdAt: new Date(now - 5 * H).toISOString(),
        category: "workspace",
        tags: [{ label: "Chat message", tone: "muted" }],
        headline: "Sent 4 new messages in this channel",
        contextLabel: "#frontend-team",
      },
      {
        id: "f7",
        actorId: user.id,
        createdAt: new Date(now - 6 * H).toISOString(),
        category: "calendar",
        tags: [{ label: "Calendar", tone: "muted" }],
        headline: "Meeting scheduled for today at 2:30 PM",
        contextLabel: "Design review — onboarding",
      },
      {
        id: "f8",
        actorId: user.id,
        createdAt: new Date(now - 7 * H).toISOString(),
        category: "tasks",
        tags: [
          { label: "Task updated", tone: "muted" },
          { label: "In Progress", tone: "warning" },
        ],
        project: "Atlas",
        headline: "Updated status to In Progress and progress to 40%",
        taskRef: { id: "t4", title: "Kanban drag-and-drop UX polish" },
      },
      {
        id: "f9",
        actorId: "u2",
        createdAt: new Date(now - 24 * H).toISOString(),
        category: "tasks",
        tags: [
          { label: "Task created", tone: "muted" },
          { label: "Todo", tone: "muted" },
        ],
        project: "Nimbus",
        headline: "Created a new task and assigned it to you",
        taskRef: { id: "t5", title: "Migrate analytics to new pipeline" },
      },
      {
        id: "f10",
        actorId: "u0",
        actorName: "TaskHub",
        createdAt: new Date(now - 25 * H).toISOString(),
        category: "workspace",
        tags: [{ label: "Workspace", tone: "solid" }],
        headline: "New workspace policy: two-factor authentication is now required",
        contextLabel: "Workspace",
      },
      {
        id: "f11",
        actorId: user.id,
        createdAt: new Date(now - 26 * H).toISOString(),
        category: "attendance",
        tags: [
          { label: "Clock out", tone: "muted" },
          { label: "8h 42m logged", tone: "accent" },
        ],
        headline: "Clocked out at 6:12 PM",
        contextLabel: "Attendance",
      },
    ],
    [user.id, now],
  );

  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          (filter === "all" || i.category === filter) &&
          (!dateFilter || isSameDay(new Date(i.createdAt), dateFilter)),
      ),
    [items, filter, dateFilter],
  );

  const stats = {
    today: items.filter((i) => isToday(new Date(i.createdAt))).length,
    completed: items.filter((i) => i.tags.some((t) => t.label === "Task completed")).length,
    comments: items.filter((i) => i.category === "comments").length,
    files: items.filter((i) => i.tags.some((t) => t.label === "File uploaded")).length,
    meetings: items.filter((i) => i.category === "calendar").length,
  };

  const groups: { key: string; label: string; items: FeedItem[] }[] = useMemo(() => {
    const today: FeedItem[] = [],
      yesterday: FeedItem[] = [],
      earlier: FeedItem[] = [];
    filtered.forEach((i) => {
      const d = new Date(i.createdAt);
      if (isToday(d)) today.push(i);
      else if (isYesterday(d)) yesterday.push(i);
      else earlier.push(i);
    });
    return [
      { key: "today", label: "TODAY", items: today },
      { key: "yesterday", label: "YESTERDAY", items: yesterday },
      { key: "earlier", label: "EARLIER", items: earlier },
    ].filter((g) => g.items.length > 0);
  }, [filtered]);

  const openTask = (id?: string) =>
    id && navigate({ to: "/tasks/$taskId", params: { taskId: id } });

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Activity Feed</h1>
          <p className="text-sm text-muted-foreground">
            Track recent workspace activity across tasks, attendance, and collaboration.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-xs">
          <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-muted-foreground">Working from</span>
          <span className="font-medium">Ashokanagar, Bengaluru, India</span>
        </div>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <KpiCard label="Activities today" value={stats.today} icon={ActivityIcon} />
        <KpiCard label="Tasks completed" value={stats.completed} icon={CheckSquare} />
        <KpiCard label="Comments added" value={stats.comments} icon={MessageSquare} />
        <KpiCard label="Files uploaded" value={stats.files} icon={Paperclip} />
        <KpiCard label="Meetings" value={stats.meetings} icon={Users} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Category)}>
          <TabsList className="rounded-xl">
            <TabsTrigger value="all" className="rounded-lg">
              All
            </TabsTrigger>
            <TabsTrigger value="tasks" className="rounded-lg">
              Tasks
            </TabsTrigger>
            <TabsTrigger value="comments" className="rounded-lg">
              Comments
            </TabsTrigger>
            <TabsTrigger value="attendance" className="rounded-lg">
              Attendance
            </TabsTrigger>
            <TabsTrigger value="calendar" className="rounded-lg">
              Calendar
            </TabsTrigger>
            <TabsTrigger value="workspace" className="rounded-lg">
              Workspace
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="rounded-xl h-9 gap-2">
                <CalendarIcon className="h-3.5 w-3.5" />
                {dateFilter ? format(dateFilter, "MMM d, yyyy") : "Any date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-auto p-0 rounded-[18px]">
              <CalendarPicker
                mode="single"
                selected={dateFilter}
                onSelect={setDateFilter}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {dateFilter && (
            <Button
              variant="ghost"
              size="sm"
              className="rounded-xl h-9 text-xs"
              onClick={() => setDateFilter(undefined)}
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {groups.map((g) => (
          <section key={g.key} className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="text-[11px] font-semibold tracking-wider text-muted-foreground">
                {g.label}
              </div>
              <div className="flex-1 border-t border-dashed" />
              <div className="text-[11px] text-muted-foreground">{g.items.length} events</div>
            </div>
            <div className="relative">
              <div className="absolute left-[27px] top-2 bottom-2 w-px bg-border" />
              <div className="space-y-3">
                {g.items.map((i) => {
                  const actor = i.actorName ? { name: i.actorName } : employeeById(i.actorId);
                  return (
                    <button
                      key={i.id}
                      onClick={() => openTask(i.taskRef?.id)}
                      disabled={!i.taskRef}
                      className="relative w-full text-left flex items-start gap-4 rounded-[14px] border bg-card px-4 py-3 hover:bg-muted/30 disabled:hover:bg-card disabled:cursor-default transition-colors"
                    >
                      <Avatar className="h-9 w-9 border shrink-0 z-10">
                        <AvatarFallback className="text-[11px]">
                          {initialsOf(actor?.name ?? "?")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-medium">{actor?.name ?? "Someone"}</span>
                          {i.tags.map((t, ix) => (
                            <TagBadge key={ix} label={t.label} tone={t.tone} />
                          ))}
                          {i.project && (
                            <>
                              <span className="text-xs text-muted-foreground">·</span>
                              <span className="text-xs text-muted-foreground">{i.project}</span>
                            </>
                          )}
                        </div>
                        <div className="mt-1 text-sm">{i.headline}</div>
                        {i.taskRef && (
                          <div className="mt-1 text-xs text-muted-foreground">
                            T-{1040 + (parseInt(i.taskRef.id.replace(/\D/g, "")) || 0)} ·{" "}
                            <span className="text-primary/80 hover:underline">
                              {i.taskRef.title}
                            </span>
                          </div>
                        )}
                        {!i.taskRef && i.contextLabel && (
                          <div className="mt-1 text-xs text-primary/80">{i.contextLabel}</div>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground whitespace-nowrap pt-0.5">
                        {formatDistanceToNowStrict(new Date(i.createdAt), { addSuffix: false })
                          .replace(" minutes", "m")
                          .replace(" minute", "m")
                          .replace(" hours", "h")
                          .replace(" hour", "h")
                          .replace(" days", "d")
                          .replace(" day", "d")}{" "}
                        ago
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        ))}
        {groups.length === 0 && (
          <div className="text-center text-sm text-muted-foreground py-10">
            No activity for this filter.
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({ label, value, icon: Icon }: { label: string; value: number; icon: any }) {
  return (
    <Card className="rounded-[18px]">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
        <div className="mt-3 text-3xl font-semibold tabular-nums">{value}</div>
      </CardContent>
    </Card>
  );
}

function TagBadge({
  label,
  tone,
}: {
  label: string;
  tone?: "solid" | "muted" | "accent" | "success" | "warning" | "danger";
}) {
  const cls =
    tone === "solid"
      ? "bg-foreground text-background border-transparent"
      : tone === "success"
        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-transparent"
        : tone === "warning"
          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-transparent"
          : tone === "danger"
            ? "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border-transparent"
            : tone === "accent"
              ? "bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-300 border-transparent"
              : "bg-muted text-foreground/80 border-transparent";
  return (
    <Badge
      variant="outline"
      className={cn("rounded-md text-[10px] font-normal py-0 px-1.5 h-5", cls)}
    >
      {label}
    </Badge>
  );
}
