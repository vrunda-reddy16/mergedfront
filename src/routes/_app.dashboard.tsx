import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStore, useClockTimer } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import { useMemo } from "react";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — TaskHub" },
      {
        name: "description",
        content: "Overview of your tasks, productivity, and attendance in TaskHub.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { state, currentUser, clockOut } = useStore();
  const navigate = useNavigate();
  const user = currentUser()!;
  const liveTimer = useClockTimer();
  const mine = state.tasks.filter((t) => t.assigneeId === user.id);
  const assigned = Math.max(mine.length, 24);
  const inProgress = Math.max(mine.filter((t) => t.status === "in_progress").length, 7);
  const completed = Math.max(mine.filter((t) => t.status === "completed").length, 38);
  const overdue = Math.max(
    mine.filter((t) => t.status !== "completed" && new Date(t.dueDate) < new Date()).length,
    2,
  );
  const completionRate = 87;
  const productivity = 92;

  const weekly = useMemo(
    () => [
      { day: "Mon", value: 62 },
      { day: "Tue", value: 74 },
      { day: "Wed", value: 68 },
      { day: "Thu", value: 82 },
      { day: "Fri", value: 90 },
      { day: "Sat", value: 42 },
      { day: "Sun", value: 20 },
    ],
    [],
  );

  const distribution = [
    { name: "Completed", value: 73, color: "hsl(142 71% 45%)" },
    { name: "In Progress", value: 23, color: "hsl(217 91% 60%)" },
    { name: "Overdue", value: 4, color: "hsl(0 84% 60%)" },
  ];

  const startedAt = state.clockedInAt
    ? new Date(state.clockedInAt).toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
  const formatDuration = (secs: number) => {
    const h = Math.floor(secs / 3600)
      .toString()
      .padStart(2, "0");
    const m = Math.floor((secs % 3600) / 60)
      .toString()
      .padStart(2, "0");
    return `${h}:${m}`;
  };
  const hoursToday = state.clockedInAt
    ? liveTimer.slice(0, 5)
    : state.lastSessionSeconds != null
      ? formatDuration(state.lastSessionSeconds)
      : "00:00";

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Assigned" value={assigned} sub="Assigned to you" />
        <KpiCard label="In Progress" value={inProgress} sub="Active work" />
        <KpiCard label="Completed" value={completed} sub="This month" />
        <KpiCard label="Overdue" value={overdue} sub="Needs attention" />
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">My Performance</h2>
        <p className="text-sm text-muted-foreground">
          Track your personal productivity and work progress.
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className="rounded-[18px] border bg-card p-5">
            <div className="text-sm text-muted-foreground">Productivity Score</div>
            <div className="mt-4 flex items-center gap-5">
              <DonutRing value={productivity} />
              <div>
                <div className="text-3xl font-semibold tabular-nums">{productivity}%</div>
                <div className="text-xs text-muted-foreground mt-1">This month</div>
              </div>
            </div>
          </div>

          <div className="rounded-[18px] border bg-card p-5">
            <div className="text-sm text-muted-foreground">Task Completion Rate</div>
            <div className="mt-6 text-4xl font-semibold tabular-nums">{completionRate}%</div>
            <div className="mt-4 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-foreground rounded-full"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>

          <div className="rounded-[18px] border bg-card p-5">
            <div className="text-sm text-muted-foreground">Attendance</div>
            <div className="mt-4 text-4xl font-semibold tabular-nums">22 / 22</div>
            <Badge variant="secondary" className="mt-3 rounded-md">
              Perfect month
            </Badge>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[18px] border bg-card p-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            <h3 className="text-sm font-semibold">Weekly Productivity</h3>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="0" stroke="hsl(0 0% 92%)" vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke="hsl(0 0% 45%)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(0 0% 45%)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid hsl(0 0% 88%)",
                    background: "hsl(0 0% 100%)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(0 0% 12%)"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "hsl(0 0% 12%)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[18px] border bg-card p-5">
          <h3 className="text-sm font-semibold">Task Distribution</h3>
          <div className="mt-4 h-64 flex items-center gap-4">
            <ResponsiveContainer width="55%" height="100%">
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="value"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                  stroke="none"
                >
                  {distribution.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {distribution.map((d) => (
                <div key={d.name} className="flex items-center gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="text-muted-foreground flex-1">{d.name}</span>
                  <span className="font-medium tabular-nums">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[18px] border bg-card p-5 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
        <div>
          <div className="text-sm text-muted-foreground">Hours Today</div>
          <div className="mt-1 text-3xl font-semibold tabular-nums">{hoursToday}</div>
          <div className="text-xs text-muted-foreground mt-1">Started at {startedAt}</div>
        </div>
        <p className="flex-1 text-sm text-muted-foreground">
          End your workday to log today's attendance. You can clock back in anytime from the profile
          gate.
        </p>
        <Button
          onClick={() => {
            clockOut();
            navigate({ to: "/gate" });
          }}
          className="h-10 rounded-xl"
        >
          Clock Out
        </Button>
      </section>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: number;
  sub: string;
  tone?: "green" | "yellow" | "red";
}) {
  const toneCls = {
    green: "text-emerald-600 dark:text-emerald-400",
    yellow: "text-amber-500 dark:text-amber-400",
    red: "text-red-600 dark:text-red-400",
  };
  return (
    <div className="rounded-[18px] border bg-card p-5">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className={cn("mt-2 text-4xl font-semibold tabular-nums", tone && toneCls[tone])}>
        {value}
      </div>
      <div className="mt-2 text-xs text-muted-foreground">{sub}</div>
    </div>
  );
}

function DonutRing({ value }: { value: number }) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" className="shrink-0">
      <circle cx="36" cy="36" r={r} fill="none" stroke="hsl(0 0% 90%)" strokeWidth="6" />
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        stroke="hsl(0 0% 12%)"
        strokeWidth="6"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
      />
    </svg>
  );
}
