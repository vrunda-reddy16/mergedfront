import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Paperclip,
  Download,
  Upload,
  Smile,
  AtSign,
  FileText,
  Calendar as CalendarIcon,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { StatusBadge, PriorityBadge } from "@/components/task-status";
import { useStore, initialsOf, type Status, type Priority } from "@/lib/store";
import { format, formatDistanceToNowStrict } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type TaskTab = "overview" | "files" | "discussion" | "activity";
const TAB_VALUES: TaskTab[] = ["overview", "files", "discussion", "activity"];

export const Route = createFileRoute("/_app/tasks/$taskId")({
  head: ({ params }) => ({
    meta: [
      { title: `Task — TaskHub` },
      { name: "description", content: `Task workspace ${params.taskId}` },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { tab?: TaskTab } => {
    const t =
      typeof search.tab === "string" && (TAB_VALUES as string[]).includes(search.tab)
        ? (search.tab as TaskTab)
        : undefined;
    return { tab: t };
  },
  component: TaskWorkspace,
});

function TaskWorkspace() {
  const { taskId } = Route.useParams();
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  const { state, employeeById, updateTask, addFile, addComment } = useStore();
  const task = state.tasks.find((t) => t.id === taskId);

  if (!task) {
    return (
      <div className="p-12 text-center">
        <p className="text-sm text-muted-foreground">Task not found.</p>
        <Button
          variant="outline"
          className="mt-4 rounded-xl"
          onClick={() => navigate({ to: "/tasks" })}
        >
          Back to tasks
        </Button>
      </div>
    );
  }

  const assignee = employeeById(task.assigneeId)!;
  const assigner = employeeById(task.assignerId)!;
  const linked = (task.linkedTaskIds ?? [])
    .map((id) => state.tasks.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => !!t);
  const activity = useMemo(
    () =>
      state.activity
        .filter((a) => a.taskId === task.id)
        .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
    [state.activity, task.id],
  );

  const remaining = () => {
    const diff = +new Date(task.dueDate) - Date.now();
    if (diff < 0) return `Overdue by ${formatDistanceToNowStrict(new Date(task.dueDate))}`;
    return `${formatDistanceToNowStrict(new Date(task.dueDate))} remaining`;
  };
  const isYou = assignee.id === state.currentUserId;

  const [selectedStatus, setSelectedStatus] = useState<Status>(task.status);
  const [selectedPriority, setSelectedPriority] = useState<Priority>(task.priority);

  const onUpdate = () => {
    updateTask(task.id, {
      status: selectedStatus,
      priority: selectedPriority,
      progress:
        selectedStatus === "completed" ? 100 : selectedStatus === "todo" ? 0 : task.progress,
    });
    toast.success("Task updated");
  };

  const isDirty = selectedStatus !== task.status || selectedPriority !== task.priority;

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      <div className="mb-4 flex items-center gap-3 text-sm">
        <Button
          variant="ghost"
          size="sm"
          className="rounded-xl -ml-2"
          onClick={() => navigate({ to: "/tasks" })}
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <span className="text-muted-foreground">
          {task.code ?? task.id.toUpperCase()} · {task.project ?? "General"}
        </span>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="min-w-0 space-y-6">
          <header className="space-y-3">
            <h1 className="text-2xl font-semibold tracking-tight">{task.title}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon className="h-3.5 w-3.5" /> Due{" "}
                {format(new Date(task.dueDate), "MMM d")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Avatar className="h-5 w-5 border">
                  <AvatarFallback className="text-[9px]">
                    {initialsOf(assignee.name)}
                  </AvatarFallback>
                </Avatar>
                Assigned to{" "}
                <span className="text-foreground font-medium">
                  {assignee.name}
                  {isYou ? " (You)" : ""}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Avatar className="h-5 w-5 border">
                  <AvatarFallback className="text-[9px]">
                    {initialsOf(assigner.name)}
                  </AvatarFallback>
                </Avatar>
                By <span className="text-foreground font-medium">{assigner.name}</span>
              </span>
            </div>
          </header>

          <Tabs
            value={tab ?? "overview"}
            onValueChange={(v) =>
              navigate({ to: "/tasks/$taskId", params: { taskId }, search: { tab: v as TaskTab } })
            }
          >
            <TabsList className="rounded-xl">
              <TabsTrigger value="overview" className="rounded-lg">
                Overview
              </TabsTrigger>
              <TabsTrigger value="files" className="rounded-lg">
                Files
              </TabsTrigger>
              <TabsTrigger value="discussion" className="rounded-lg">
                Discussion
              </TabsTrigger>
              <TabsTrigger value="activity" className="rounded-lg">
                Activity
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4 space-y-4">
              <Card className="rounded-[18px]">
                <CardContent className="p-6 space-y-6">
                  <div>
                    <div className="text-xs font-medium text-muted-foreground mb-1.5">
                      Description
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {task.description || "No description provided."}
                    </p>
                  </div>
                  {(task.labels ?? []).length > 0 && (
                    <div>
                      <div className="text-xs font-medium text-muted-foreground mb-1.5">Labels</div>
                      <div className="flex flex-wrap gap-1.5">
                        {(task.labels ?? []).map((l) => (
                          <Badge key={l} variant="secondary" className="rounded-md font-normal">
                            {l}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              {linked.length > 0 && (
                <div>
                  <div className="text-sm font-medium mb-2">Linked tasks</div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {linked.map((l) => (
                      <Link
                        key={l.id}
                        to="/tasks/$taskId"
                        params={{ taskId: l.id }}
                        search={{ tab: "overview" }}
                        className="flex items-center gap-2 rounded-[14px] border bg-card px-3 py-2.5 text-sm hover:bg-muted/40"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="text-muted-foreground shrink-0">
                          {l.code ?? l.id.toUpperCase()}
                        </span>
                        <span className="truncate">{l.title}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <Card className="rounded-[18px]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Remaining Time
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    className={cn(
                      "text-2xl font-semibold",
                      +new Date(task.dueDate) - Date.now() < 0 &&
                        task.status !== "completed" &&
                        "text-destructive",
                    )}
                  >
                    {remaining()}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="files" className="mt-4">
              <FilesPanel task={task} addFile={addFile} />
            </TabsContent>

            <TabsContent value="discussion" className="mt-4">
              <DiscussionPanel task={task} addComment={addComment} />
            </TabsContent>

            <TabsContent value="activity" className="mt-4">
              <Card className="rounded-[18px]">
                <CardContent className="p-0 divide-y">
                  {activity.length === 0 && (
                    <div className="p-8 text-center text-sm text-muted-foreground">
                      No activity yet.
                    </div>
                  )}
                  {activity.map((a) => {
                    const actor = employeeById(a.actorId);
                    return (
                      <div key={a.id} className="p-4 flex items-start gap-3">
                        <Avatar className="h-8 w-8 border">
                          <AvatarFallback className="text-xs">
                            {initialsOf(actor?.name ?? "?")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm">{a.message}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {formatDistanceToNowStrict(new Date(a.createdAt), { addSuffix: true })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <aside className="lg:sticky lg:top-6 h-fit space-y-4">
          <Card className="rounded-[18px]">
            <CardContent className="p-5 space-y-4">
              <div>
                <div className="text-xs text-muted-foreground mb-1.5">Status</div>
                <Select
                  value={selectedStatus}
                  onValueChange={(v) => setSelectedStatus(v as Status)}
                >
                  <SelectTrigger className="rounded-xl h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">Todo</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1.5">Priority</div>
                <Select
                  value={selectedPriority}
                  onValueChange={(v) => setSelectedPriority(v as Priority)}
                >
                  <SelectTrigger className="rounded-xl h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full rounded-xl" onClick={onUpdate} disabled={!isDirty}>
                Update Task
              </Button>
              <div>
                <div className="text-xs text-muted-foreground mb-1.5">Assignee</div>
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6 border">
                    <AvatarFallback className="text-[10px]">
                      {initialsOf(assignee.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium truncate">
                    {assignee.name}
                    {isYou ? " (You)" : ""}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1.5">Deadline</div>
                <div className="inline-flex items-center gap-1.5 text-sm font-medium">
                  <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                  {format(new Date(task.dueDate), "MMM d")}
                </div>
              </div>
              {(task.labels ?? []).length > 0 && (
                <div>
                  <div className="text-xs text-muted-foreground mb-1.5">Labels</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(task.labels ?? []).map((l) => (
                      <Badge key={l} variant="secondary" className="rounded-md font-normal">
                        {l}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function FilesPanel({ task, addFile }: any) {
  return (
    <Card className="rounded-[18px]">
      <CardContent className="p-5 space-y-3">
        <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed h-24 cursor-pointer hover:bg-muted/40 text-sm text-muted-foreground">
          <Upload className="h-4 w-4" />
          Upload files
          <input
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f)
                addFile(task.id, {
                  id: `f${Date.now()}`,
                  name: f.name,
                  size: f.size,
                  addedAt: new Date().toISOString(),
                });
            }}
          />
        </label>
        <div className="space-y-2">
          {task.files.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No files uploaded.</p>
          )}
          {task.files.map((f: any) => (
            <div key={f.id} className="flex items-center gap-3 rounded-xl border p-3">
              <div className="h-9 w-9 rounded-lg bg-muted grid place-items-center">
                <FileText className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{f.name}</div>
                <div className="text-xs text-muted-foreground">{(f.size / 1024).toFixed(1)} KB</div>
              </div>
              <Button size="icon" variant="ghost" className="rounded-xl">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function DiscussionPanel({ task, addComment }: any) {
  const { employeeById, state } = useStore();
  const [text, setText] = useState("");
  const emojis = ["👍", "🎉", "🚀", "🙌", "🔥", "✅", "❤️"];
  return (
    <Card className="rounded-[18px]">
      <CardContent className="p-5 space-y-4">
        <div className="space-y-3 max-h-80 overflow-auto">
          {task.comments.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">Start the discussion.</p>
          )}
          {task.comments.map((c: any) => {
            const a = employeeById(c.authorId);
            return (
              <div key={c.id} className="flex items-start gap-3">
                <Avatar className="h-8 w-8 border">
                  <AvatarFallback className="text-xs">{initialsOf(a?.name ?? "?")}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{a?.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNowStrict(new Date(c.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm mt-0.5 whitespace-pre-wrap">{c.text}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="border-t pt-3">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message…"
            className="rounded-xl min-h-[70px]"
          />
          <div className="mt-2 flex items-center gap-1">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-xl">
                  <Smile className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto rounded-xl p-2">
                <div className="flex gap-1">
                  {emojis.map((e) => (
                    <button
                      key={e}
                      className="hover:bg-muted rounded-lg p-1 text-lg"
                      onClick={() => setText(text + e)}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <Button variant="ghost" size="icon" className="rounded-xl">
              <Paperclip className="h-4 w-4" />
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-xl">
                  <AtSign className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 rounded-xl p-1">
                {state.employees.map((e) => (
                  <button
                    key={e.id}
                    className="w-full flex items-center gap-2 rounded-lg p-2 hover:bg-muted text-left text-sm"
                    onClick={() => setText(text + `@${e.name.split(" ")[0]} `)}
                  >
                    <Avatar className="h-6 w-6 border">
                      <AvatarFallback className="text-[10px]">{initialsOf(e.name)}</AvatarFallback>
                    </Avatar>
                    {e.name}
                  </button>
                ))}
              </PopoverContent>
            </Popover>
            <Button
              className="ml-auto rounded-xl"
              onClick={() => {
                if (text.trim()) {
                  addComment(task.id, text.trim());
                  setText("");
                }
              }}
            >
              Send
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
