import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Search } from "lucide-react";

import { PageShell } from "@/components/admin/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/audit-logs")({
  component: AuditLogsPage,
});

type AuditStatus = "Success" | "Failed";

type AuditEvent = {
  id: string;
  user: string;
  action: string;
  module: string;
  ip: string;
  time: string;
  status: AuditStatus;
};

const events: AuditEvent[] = [
  {
    id: "e1",
    user: "elena@acme.com",
    action: "Updated role",
    module: "Permissions",
    ip: "10.24.1.4",
    time: "2m ago",
    status: "Success",
  },
  {
    id: "e2",
    user: "system",
    action: "Nightly backup",
    module: "Database",
    ip: "internal",
    time: "3h ago",
    status: "Success",
  },
  {
    id: "e3",
    user: "diego@acme.com",
    action: "Failed login",
    module: "Auth",
    ip: "84.19.2.11",
    time: "5h ago",
    status: "Failed",
  },
  {
    id: "e4",
    user: "sana@acme.com",
    action: "Created workspace: Growth",
    module: "Workspaces",
    ip: "10.24.1.9",
    time: "1d ago",
    status: "Success",
  },
  {
    id: "e5",
    user: "admin",
    action: "Rotated API key",
    module: "Integrations",
    ip: "10.24.1.1",
    time: "2d ago",
    status: "Success",
  },
  {
    id: "e6",
    user: "marcus@acme.com",
    action: "Deleted project: Legacy",
    module: "Projects",
    ip: "10.24.1.7",
    time: "3d ago",
    status: "Success",
  },
  {
    id: "e7",
    user: "diego@acme.com",
    action: "Password reset",
    module: "Auth",
    ip: "84.19.2.11",
    time: "3d ago",
    status: "Success",
  },
  {
    id: "e8",
    user: "yuki@acme.com",
    action: "Exported report",
    module: "Analytics",
    ip: "10.24.1.14",
    time: "4d ago",
    status: "Success",
  },
];

function statusTone(s: AuditStatus) {
  return s === "Success"
    ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
    : "bg-red-100 text-red-700 border border-red-200";
}

function AuditLogsPage() {
  const [q, setQ] = useState("");
  const [mod, setMod] = useState("all");
  const [status, setStatus] = useState("all");

  const modules = useMemo(() => Array.from(new Set(events.map((e) => e.module))), []);

  const filtered = events.filter((e) => {
    const matchesQ =
      !q ||
      e.user.toLowerCase().includes(q.toLowerCase()) ||
      e.action.toLowerCase().includes(q.toLowerCase()) ||
      e.module.toLowerCase().includes(q.toLowerCase());
    const matchesMod = mod === "all" || e.module === mod;
    const matchesStatus = status === "all" || e.status === status;
    return matchesQ && matchesMod && matchesStatus;
  });

  const exportCsv = () => {
    const header = ["User", "Action", "Module", "IP", "Time", "Status"];
    const rows = filtered.map((e) => [e.user, e.action, e.module, e.ip, e.time, e.status]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} events`);
  };

  return (
    <PageShell title="Audit Logs" description="A complete record of system-level events.">
      <div className="flex justify-end">
        <Button variant="outline" className="rounded-[12px]" onClick={exportCsv}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <Card className="rounded-[18px] border-border">
        <CardContent className="space-y-4 p-4 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search events..."
                className="rounded-[12px] pl-9"
              />
            </div>
            <Select value={mod} onValueChange={setMod}>
              <SelectTrigger className="w-[170px] rounded-[12px]">
                <SelectValue placeholder="All modules" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All modules</SelectItem>
                {modules.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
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
                <SelectItem value="Success">Success</SelectItem>
                <SelectItem value="Failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Module</TableHead>
                <TableHead>IP</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((e) => (
                <TableRow key={e.id} className="border-border">
                  <TableCell className="font-medium">{e.user}</TableCell>
                  <TableCell>{e.action}</TableCell>
                  <TableCell className="text-muted-foreground">{e.module}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{e.ip}</TableCell>
                  <TableCell className="text-muted-foreground">{e.time}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                        statusTone(e.status),
                      )}
                    >
                      {e.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-10 text-center text-sm text-muted-foreground"
                  >
                    No events match your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageShell>
  );
}
