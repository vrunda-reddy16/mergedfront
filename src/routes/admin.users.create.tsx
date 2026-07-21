import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { PageShell } from "@/components/admin/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users/create")({
  component: CreateUserPage,
});

function CreateUserPage() {
  const navigate = useNavigate();
  const { createEmployee } = useStore();
  const [form, setForm] = useState({
    name: "",
    email: "",
    employeeId: "",
    phone: "",
    password: "",
    role: "",
  });
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.role) {
      setError("Select a role for this user.");
      return;
    }
    const result = createEmployee({
      name: form.name,
      email: form.email,
      empId: form.employeeId,
      phone: form.phone,
      password: form.password,
      role: form.role === "super-admin" ? "admin" : "employee",
      status: "Active",
      project: "—",
      workingOnToday: "",
      title: form.role === "super-admin" ? "Admin" : "Team member",
    });
    if (!result.ok) {
      setError("A user with that email already exists.");
      return;
    }
    setError(null);
    toast.success(`User "${form.name}" created`);
    navigate({ to: "/admin/users" });
  };

  return (
    <PageShell title="Create User" description="Add a new employee to your organization.">
      <div>
        <Button asChild variant="ghost" size="sm" className="rounded-[10px]">
          <Link to="/admin/users">
            <ArrowLeft className="h-4 w-4" /> Back to users
          </Link>
        </Button>
      </div>
      <Card className="rounded-[18px] border-border">
        <CardContent className="p-6">
          <form className="grid gap-5" onSubmit={submit}>
            <div className="grid gap-2">
              <Label htmlFor="name">Employee Name</Label>
              <Input
                id="name"
                required
                value={form.name}
                onChange={set("name")}
                className="rounded-[12px]"
                placeholder="Jane Doe"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email ID</Label>
              <Input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={set("email")}
                className="rounded-[12px]"
                placeholder="jane@enterprise.io"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="empId">Employee ID</Label>
              <Input
                id="empId"
                required
                value={form.employeeId}
                onChange={set("employeeId")}
                className="rounded-[12px]"
                placeholder="EMP-00123"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                required
                value={form.phone}
                onChange={set("phone")}
                className="rounded-[12px]"
                placeholder="+1 555 123 4567"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={form.password}
                onChange={set("password")}
                className="rounded-[12px]"
                placeholder="••••••••"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="role">Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v }))}>
                <SelectTrigger id="role" className="rounded-[12px]">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="super-admin">Super Admin</SelectItem>
                  <SelectItem value="member">Member</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && (
              <p className="text-sm font-medium text-destructive" role="alert">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button asChild type="button" variant="outline" className="rounded-[12px]">
                <Link to="/admin/users">Cancel</Link>
              </Button>
              <Button type="submit" className="rounded-[12px]">
                Create User
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageShell>
  );
}
