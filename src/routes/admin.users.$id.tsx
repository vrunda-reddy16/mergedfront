import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Pencil,
  FileDown,
  Save,
  X,
  IdCard,
  Briefcase,
  Mail,
  Phone,
  Folder,
  CheckCircle2,
  ListTodo,
  Activity,
  Clock,
  ChevronRight,
} from "lucide-react";
import { PageShell } from "@/components/admin/PageShell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { cn } from "@/lib/utils";
import {
  employeeTasks,
  tasksById,
  productivity,
  employeeActivity,
  type ProductivityRange,
} from "@/lib/admin-data";
import { useStore } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users/$id")({
  component: EmployeeDetailsPage,
});

function statusTone(s: string) {
  switch (s) {
    case "Active":
      return "bg-emerald-100 text-emerald-700 border border-emerald-200";
    case "Away":
      return "bg-amber-100 text-amber-800 border border-amber-200";
    case "Suspended":
      return "bg-red-100 text-red-700 border border-red-200";
    default:
      return "bg-secondary text-secondary-foreground";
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

function taskStatusTone(s: string) {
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

function initials(name: string) {
  return name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("");
}

function Field({
  icon: Icon,
  label,
  value,
  editing,
  onChange,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  editing: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[14px] border border-border bg-card px-4 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-muted/60 text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </div>
        {editing ? (
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="mt-1 h-7 rounded-[8px] border-0 bg-transparent px-0 text-sm font-medium shadow-none focus-visible:ring-0"
          />
        ) : (
          <div className="mt-0.5 truncate text-sm font-semibold">{value}</div>
        )}
      </div>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ElementType;
  value: string;
  label: string;
}) {
  return (
    <Card className="rounded-[18px] border-border">
      <CardContent className="p-5">
        <div className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon className="h-4 w-4" />
        </div>
        <div className="text-2xl font-bold leading-tight">{value}</div>
        <div className="mt-1 text-xs text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
}

function EmployeeDetailsPage() {
  const { id } = Route.useParams();
  const { state, updateEmployee } = useStore();
  const storeEmp = state.employees.find((e) => e.id === id);

  const emp = storeEmp
    ? {
        id: storeEmp.id,
        name: storeEmp.name,
        email: storeEmp.email,
        phone: storeEmp.phone ?? "—",
        empId: storeEmp.empId ?? "—",
        role: storeEmp.title ?? (storeEmp.role === "admin" ? "Admin" : "Team member"),
        status: storeEmp.status ?? "Active",
        project: storeEmp.project ?? "—",
        workingOnToday: storeEmp.workingOnToday || "No update yet.",
      }
    : null;

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emp);

  useEffect(() => {
    setForm(emp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeEmp?.id]);

  const [range, setRange] = useState<ProductivityRange>("week");

  const inProgress = useMemo(
    () =>
      (employeeTasks[emp?.id ?? ""]?.inProgress ?? []).map((tid) => tasksById[tid]).filter(Boolean),
    [emp?.id],
  );
  const past = useMemo(
    () => (employeeTasks[emp?.id ?? ""]?.past ?? []).map((tid) => tasksById[tid]).filter(Boolean),
    [emp?.id],
  );

  if (!emp || !form) {
    return (
      <PageShell
        title="Employee not found"
        description="This employee doesn't exist or was removed."
      >
        <Button asChild variant="ghost" size="sm" className="w-fit rounded-[10px]">
          <Link to="/admin/users">
            <ArrowLeft className="h-4 w-4" /> Back to users
          </Link>
        </Button>
      </PageShell>
    );
  }

  const prodData = productivity[emp.id]?.[range] ?? [];
  const activity = employeeActivity[emp.id] ?? [];

  const tasksCompleted = 148 + past.length;
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const save = () => {
    updateEmployee(emp.id, {
      name: form.name,
      email: form.email,
      phone: form.phone,
      empId: form.empId,
      title: form.role,
      project: form.project,
      status: form.status as "Active" | "Away" | "Suspended",
    });
    setEditing(false);
    toast.success("Employee details updated");
  };

  const generateReport = () => {
    const lines = [
      `Employee Report — ${form.name}`,
      `Generated: ${new Date().toLocaleString()}`,
      ``,
      `Employee ID: ${form.empId}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone}`,
      `Role: ${form.role}`,
      `Project: ${form.project}`,
      `Status: ${form.status}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `employee-${form.empId}-report.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report generated");
  };

  return (
    <PageShell title="Employee Details" description="Profile, tasks, audit and analytics.">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <Button asChild variant="ghost" size="sm" className="w-fit rounded-[10px]">
          <Link to="/admin/users">
            <ArrowLeft className="h-4 w-4" /> Back to users
          </Link>
        </Button>

        {/* Profile card */}
        <Card className="rounded-[18px] border-border">
          <CardContent className="space-y-6 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-foreground text-lg font-semibold text-background">
                    {initials(form.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    {editing ? (
                      <Input
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="h-8 w-56 rounded-[10px] text-lg font-bold"
                      />
                    ) : (
                      <div className="text-xl font-bold">{form.name}</div>
                    )}
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                        statusTone(form.status),
                      )}
                    >
                      {form.status}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {form.role} · {form.empId}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="rounded-[12px]" onClick={generateReport}>
                  <FileDown className="h-4 w-4" /> Generate Report
                </Button>
                {editing ? (
                  <>
                    <Button
                      variant="outline"
                      className="rounded-[12px]"
                      onClick={() => {
                        setForm(emp);
                        setEditing(false);
                      }}
                    >
                      <X className="h-4 w-4" /> Cancel
                    </Button>
                    <Button className="rounded-[12px]" onClick={save}>
                      <Save className="h-4 w-4" /> Save
                    </Button>
                  </>
                ) : (
                  <Button className="rounded-[12px]" onClick={() => setEditing(true)}>
                    <Pencil className="h-4 w-4" /> Edit
                  </Button>
                )}
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <Field
                icon={IdCard}
                label="Employee ID"
                value={form.empId}
                editing={editing}
                onChange={(v) => setForm({ ...form, empId: v })}
              />
              <Field
                icon={Briefcase}
                label="Role"
                value={form.role}
                editing={editing}
                onChange={(v) => setForm({ ...form, role: v })}
              />
              <Field
                icon={Mail}
                label="Email"
                value={form.email}
                editing={editing}
                onChange={(v) => setForm({ ...form, email: v })}
              />
              <Field
                icon={Phone}
                label="Contact Number"
                value={form.phone}
                editing={editing}
                onChange={(v) => setForm({ ...form, phone: v })}
              />
              <Field
                icon={Folder}
                label="Project"
                value={form.project}
                editing={editing}
                onChange={(v) => setForm({ ...form, project: v })}
              />
            </div>
          </CardContent>
        </Card>

        {/* KPI cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard icon={CheckCircle2} value={String(tasksCompleted)} label="Tasks Completed" />
          <KpiCard icon={ListTodo} value={String(inProgress.length)} label="In Progress" />
          <KpiCard icon={Activity} value={form.status} label="Current Status" />
          <KpiCard icon={Clock} value="2m ago" label="Last Login" />
        </div>

        {/* Working on today */}
        <Card className="rounded-[18px] border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Working on today</CardTitle>
            <div className="text-xs text-muted-foreground">{today}</div>
          </CardHeader>
          <CardContent>
            <div className="rounded-[12px] border border-border bg-muted/40 px-4 py-3 text-sm">
              {form.workingOnToday}
            </div>
          </CardContent>
        </Card>

        {/* In Progress Tasks table */}
        <Card className="rounded-[18px] border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">In Progress Tasks</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-border">
                  <TableHead>Task</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {inProgress.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      No in-progress tasks.
                    </TableCell>
                  </TableRow>
                )}
                {inProgress.map((t) => (
                  <TableRow
                    key={t.id}
                    className="cursor-pointer border-border hover:bg-accent/40"
                    onClick={() => {
                      window.location.href = `/admin/tasks/${t.id}`;
                    }}
                  >
                    <TableCell className="text-sm font-medium">{t.title}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{t.project}</TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                          priorityTone(t.priority),
                        )}
                      >
                        {t.priority}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                          taskStatusTone(t.status),
                        )}
                      >
                        {t.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{t.due}</TableCell>
                    <TableCell>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Productivity analytics */}
        <Card className="rounded-[18px] border-border">
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-semibold">Productivity Analytics</CardTitle>
            <Tabs value={range} onValueChange={(v) => setRange(v as ProductivityRange)}>
              <TabsList className="rounded-[12px]">
                <TabsTrigger value="week" className="rounded-[10px]">
                  Week
                </TabsTrigger>
                <TabsTrigger value="month" className="rounded-[10px]">
                  Month
                </TabsTrigger>
                <TabsTrigger value="year" className="rounded-[10px]">
                  Year
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent className="h-[260px] pl-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={prodData} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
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
                <Bar dataKey="value" fill="var(--foreground)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Activity feed */}
        <Card className="rounded-[18px] border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Activity Feed</CardTitle>
          </CardHeader>
          <CardContent>
            {activity.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                No recent activity.
              </div>
            ) : (
              <ul className="space-y-3">
                {activity.map((a) => {
                  const Icon = a.icon;
                  return (
                    <li key={a.id} className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm">{a.text}</div>
                        <div className="text-xs text-muted-foreground">{a.time}</div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Past Tasks table */}
        {past.length > 0 && (
          <Card className="rounded-[18px] border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Past Tasks</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead>Task</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {past.map((t) => (
                    <TableRow
                      key={t.id}
                      className="cursor-pointer border-border hover:bg-accent/40"
                      onClick={() => {
                        window.location.href = `/admin/tasks/${t.id}`;
                      }}
                    >
                      <TableCell className="text-sm font-medium">{t.title}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{t.project}</TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                            priorityTone(t.priority),
                          )}
                        >
                          {t.priority}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                            taskStatusTone(t.status),
                          )}
                        >
                          {t.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </PageShell>
  );
}
