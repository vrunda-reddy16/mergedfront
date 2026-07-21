import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/admin/PageShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export const Route = createFileRoute("/admin/analytics")({
  component: AnalyticsPage,
});

const kpis = [
  { value: "3.2d", label: "Avg. cycle time" },
  { value: "182", label: "Throughput / week" },
  { value: "88%", label: "On-time delivery" },
  { value: "412", label: "Active contributors" },
];

const completionTrend = [
  { m: "Jan", completed: 380, opened: 420 },
  { m: "Feb", completed: 460, opened: 480 },
  { m: "Mar", completed: 500, opened: 490 },
  { m: "Apr", completed: 470, opened: 520 },
  { m: "May", completed: 560, opened: 570 },
  { m: "Jun", completed: 640, opened: 630 },
  { m: "Jul", completed: 710, opened: 640 },
  { m: "Aug", completed: 700, opened: 700 },
  { m: "Sep", completed: 810, opened: 740 },
  { m: "Oct", completed: 830, opened: 770 },
  { m: "Nov", completed: 900, opened: 790 },
  { m: "Dec", completed: 960, opened: 820 },
];

const monthlyUserGrowth = [
  { m: "Jan", users: 120 },
  { m: "Feb", users: 180 },
  { m: "Mar", users: 240 },
  { m: "Apr", users: 290 },
  { m: "May", users: 360 },
  { m: "Jun", users: 430 },
  { m: "Jul", users: 505 },
  { m: "Aug", users: 580 },
  { m: "Sep", users: 640 },
  { m: "Oct", users: 720 },
  { m: "Nov", users: 790 },
  { m: "Dec", users: 870 },
];

const yearlyGrowth = [
  { y: "2021", users: 210 },
  { y: "2022", users: 380 },
  { y: "2023", users: 520 },
  { y: "2024", users: 690 },
  { y: "2025", users: 780 },
  { y: "2026", users: 870 },
];

function AnalyticsPage() {
  return (
    <PageShell title="Analytics" description="Operational insight across projects and people.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="rounded-[18px] border-border">
            <CardContent className="p-5">
              <div className="text-3xl font-bold leading-tight">{k.value}</div>
              <div className="mt-1 text-xs text-muted-foreground">{k.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-[18px] border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Task Completion Trend</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px] pl-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={completionTrend} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="m"
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }} />
              <Line
                type="monotone"
                dataKey="completed"
                stroke="var(--foreground)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="opened"
                stroke="var(--muted-foreground)"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-[18px] border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Monthly User Growth</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px] pl-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyUserGrowth}
                margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
              >
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--foreground)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--foreground)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="m"
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }} />
                <Area
                  type="monotone"
                  dataKey="users"
                  stroke="var(--foreground)"
                  strokeWidth={2}
                  fill="url(#g1)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="rounded-[18px] border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Yearly Growth</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px] pl-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyGrowth} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="y"
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }} />
                <Bar dataKey="users" fill="var(--foreground)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
