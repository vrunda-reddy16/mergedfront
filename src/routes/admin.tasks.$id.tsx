import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, User, Flag, Folder, Calendar, Clock } from "lucide-react";
import { PageShell } from "@/components/admin/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { tasksById } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/tasks/$id")({
  loader: ({ params }) => {
    const task = tasksById[params.id];
    if (!task) throw notFound();
    return { task };
  },
  component: TaskDetailPage,
  notFoundComponent: () => (
    <PageShell title="Task not found" description="This task doesn't exist or was removed." />
  ),
});

function initials(name: string) {
  return name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function statusTone(s: string) {
  switch (s) {
    case "In Progress":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "Completed":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "In Review":
      return "bg-violet-100 text-violet-700 border-violet-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

function priorityTone(p: string) {
  switch (p) {
    case "Critical":
      return "bg-red-100 text-red-700 border-red-200";
    case "High":
      return "bg-rose-100 text-rose-700 border-rose-200";
    case "Medium":
      return "bg-amber-100 text-amber-800 border-amber-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

function Field({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[14px] border border-border bg-card p-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="text-sm font-medium">{children}</div>
      </div>
    </div>
  );
}

function TaskDetailPage() {
  const { task } = Route.useLoaderData();
  return (
    <PageShell>
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="rounded-[10px]">
            <Link to="/admin/tasks">
              <ArrowLeft className="h-4 w-4" /> Back to tasks
            </Link>
          </Button>
        </div>

        <Card className="rounded-[18px] border-border">
          <CardContent className="space-y-6 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-xl font-bold">{task.title}</h2>
                <div className="mt-1 text-sm text-muted-foreground">{task.project}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-xs font-medium",
                    statusTone(task.status),
                  )}
                >
                  {task.status}
                </span>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-xs font-medium",
                    priorityTone(task.priority),
                  )}
                >
                  {task.priority} priority
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field icon={User} label="Assignee">
                <span className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                    {initials(task.owner)}
                  </span>
                  {task.owner}
                </span>
              </Field>
              <Field icon={Flag} label="Assigned by">
                {task.assignedBy ?? "Super Admin"}
              </Field>
              <Field icon={Folder} label="Project">
                {task.project}
              </Field>
              <Field icon={Calendar} label="Due date">
                {task.due}
              </Field>
              <Field icon={Clock} label="Created">
                {task.createdAt}
              </Field>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[18px] border-border">
          <CardContent className="space-y-2 p-6">
            <h3 className="text-sm font-semibold">Description</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{task.description}</p>
          </CardContent>
        </Card>

        <Card className="rounded-[18px] border-border">
          <CardContent className="space-y-3 p-6">
            <h3 className="text-sm font-semibold">Activity</h3>
            <div className="flex gap-3">
              <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-foreground" />
              <div>
                <div className="text-sm font-medium">Task created</div>
                <div className="text-xs text-muted-foreground">{task.createdAt}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
