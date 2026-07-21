import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  UserPlus,
  ListPlus,
  FileBarChart,
  Users,
  FolderKanban,
  ListChecks,
  CheckCircle2,
  Calendar,
  Flame,
  ShieldCheck,
  Settings,
  Database,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { deadlines } from "@/lib/admin-data";

const kpis = [
  { label: "Total Users", value: "12,486", icon: Users },
  { label: "Active Projects", value: "342", icon: FolderKanban },
  { label: "Open Tasks", value: "5,214", icon: ListChecks },
  { label: "Completed Tasks", value: "28,930", icon: CheckCircle2 },
];

const statusDist = [
  { name: "Completed", value: 62, fill: "#22c55e" },
  { name: "In Progress", value: 30, fill: "#3b82f6" },
  { name: "Overdue", value: 8, fill: "#ef4444" },
];

const quickActions = [
  { label: "Create User", icon: UserPlus, to: "/admin/users/create" as const },
  { label: "Create Task", icon: ListPlus, to: "/admin/tasks/create" as const },
  { label: "Generate Report", icon: FileBarChart, to: "/admin/analytics" as const },
  { label: "Manage Roles", icon: ShieldCheck, to: "/admin/users" as const },
  { label: "System Settings", icon: Settings, to: "/admin/settings" as const },
  { label: "Backup Database", icon: Database, to: "/admin/settings" as const },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("");
}

function priorityTone(p: string) {
  switch (p) {
    case "Critical":
      return "bg-red-100 text-red-700 border border-red-200";
    case "High":
      return "bg-amber-100 text-amber-800 border border-amber-200";
    case "Medium":
      return "bg-secondary text-secondary-foreground";
    default:
      return "bg-secondary text-secondary-foreground";
  }
}

export function AdminDashboard() {
  const today = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    [],
  );

  return (
    <main className="animate-in fade-in duration-500 flex flex-col gap-6 p-4 md:p-8">
      <section>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
          Good morning, Super Admin <span aria-hidden>👋</span>
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{today}</p>
      </section>

      {/* KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card
            key={k.label}
            className="rounded-[18px] border-border shadow-none transition hover:-translate-y-0.5 hover:shadow-sm"
          >
            <CardContent className="p-5 md:p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <k.icon className="h-4 w-4" />
              </div>
              <div className="mt-6">
                <div className="text-3xl font-bold tracking-tight">{k.value}</div>
                <div className="mt-1 text-sm text-muted-foreground">{k.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Task status + Upcoming Deadlines */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-[18px] border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Task Status Distribution</CardTitle>
            <p className="text-xs text-muted-foreground">All active workspaces</p>
          </CardHeader>
          <CardContent>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDist}
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {statusDist.map((d) => (
                      <Cell key={d.name} fill={d.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid #ddd", fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 text-xs">
              {statusDist.map((d) => (
                <div key={d.name} className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.fill }} />
                  <span className="text-muted-foreground">{d.name}</span>
                  <span className="ml-auto font-medium">{d.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[18px] border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">Upcoming Deadlines</CardTitle>
              <p className="text-xs text-muted-foreground">Next 7 days</p>
            </div>
            <Flame className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent className="space-y-3">
            {deadlines.map((d) => (
              <Link
                key={d.id}
                to={d.kind === "task" ? "/admin/tasks/$id" : "/admin/meetings/$id"}
                params={{ id: d.refId }}
                className="flex items-start gap-3 rounded-[14px] border border-border p-3 transition hover:bg-accent/50"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-border bg-muted/60 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{d.task}</div>
                  <div className="mt-0.5 truncate text-xs text-muted-foreground">
                    {d.project} · Due {d.due}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-medium",
                        priorityTone(d.priority),
                      )}
                    >
                      {d.priority}
                    </span>
                    <Avatar className="h-5 w-5">
                      <AvatarFallback className="bg-primary text-primary-foreground text-[9px]">
                        {initials(d.owner)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* Quick Actions */}
      <Card className="rounded-[18px] border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
          <p className="text-xs text-muted-foreground">Common admin tasks</p>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {quickActions.map((q) => (
            <Link
              key={q.label}
              to={q.to}
              className="group flex flex-col items-start gap-2 rounded-[14px] border border-border bg-card p-3 text-left transition hover:-translate-y-0.5 hover:border-foreground/40 hover:shadow-sm"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-secondary text-foreground transition group-hover:bg-primary group-hover:text-primary-foreground">
                <q.icon className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium">{q.label}</span>
            </Link>
          ))}
        </CardContent>
      </Card>

      <footer className="pb-2 pt-4 text-center text-xs text-muted-foreground">
        Enterprise TMS · Super Admin Console · v4.12.0
      </footer>
    </main>
  );
}
