import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { UserPlus, Search, Download } from "lucide-react";
import { PageShell } from "@/components/admin/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { useStore } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users/")({
  component: UsersPage,
});

function tone(s: string) {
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

function initials(name: string) {
  return name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("");
}

function UsersPage() {
  const { state } = useStore();
  const employees = state.employees.map((e) => ({
    id: e.id,
    name: e.name,
    email: e.email,
    empId: e.empId ?? "—",
    phone: e.phone ?? "—",
    project: e.project ?? "—",
    status: e.status ?? "Active",
    role: e.role,
  }));
  const [q, setQ] = useState("");
  const [role, setRole] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");

  const roles = useMemo(() => ["Member", "Super Admin"], []);
  const statuses = useMemo(() => Array.from(new Set(employees.map((e) => e.status))), [employees]);

  const displayRole = (r: "employee" | "admin") => (r === "admin" ? "Super Admin" : "Member");

  const filtered = employees.filter((u) => {
    const matchesQ =
      !q ||
      u.name.toLowerCase().includes(q.toLowerCase()) ||
      u.email.toLowerCase().includes(q.toLowerCase()) ||
      u.empId.toLowerCase().includes(q.toLowerCase());
    const matchesRole = role === "all" || displayRole(u.role) === role;
    const matchesStatus = status === "all" || u.status === status;
    return matchesQ && matchesRole && matchesStatus;
  });

  const exportCsv = () => {
    const header = ["Employee ID", "Name", "Email", "Phone", "Role", "Project", "Status"];
    const rows = filtered.map((u) => [
      u.empId,
      u.name,
      u.email,
      u.phone,
      displayRole(u.role),
      u.project,
      u.status,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} users`);
  };

  return (
    <PageShell title="User Management" description="Manage all users across your organization.">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search users by name, email, or ID"
            className="rounded-[12px] pl-9"
          />
        </div>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger className="w-[180px] rounded-[12px]">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            {roles.map((r) => (
              <SelectItem key={r} value={r}>
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[160px] rounded-[12px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {statuses.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" className="rounded-[12px]" onClick={exportCsv}>
          <Download className="h-4 w-4" /> Export
        </Button>
        <Button asChild className="rounded-[12px]">
          <Link to="/admin/users/create">
            <UserPlus className="h-4 w-4" /> Create User
          </Link>
        </Button>
      </div>

      <Card className="rounded-[18px] border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((u) => (
                <TableRow
                  key={u.id}
                  className="cursor-pointer border-border hover:bg-accent/40"
                  onClick={() => {
                    window.location.href = `/admin/users/${u.id}`;
                  }}
                >
                  <TableCell>
                    <Link
                      to="/admin/users/$id"
                      params={{ id: u.id }}
                      className="flex items-center gap-3"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-secondary text-xs">
                          {initials(u.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{u.name}</span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell>{displayRole(u.role)}</TableCell>
                  <TableCell className="text-muted-foreground">{u.project}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                        tone(u.status),
                      )}
                    >
                      {u.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-10 text-center text-sm text-muted-foreground"
                  >
                    No users match your filters.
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
