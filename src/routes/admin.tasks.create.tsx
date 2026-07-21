import { useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Paperclip, X, AtSign } from "lucide-react";
import { PageShell } from "@/components/admin/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { employees } from "@/lib/admin-data";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/tasks/create")({
  component: CreateTaskPage,
});

function CreateTaskPage() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [form, setForm] = useState({
    name: "",
    role: "",
    assignedBy: "Super Admin",
    description: "",
  });

  const mentionSuggestions = useMemo(() => {
    const last = form.description.split(/\s/).pop() ?? "";
    if (!last.startsWith("@") || last.length < 2) return [];
    const q = last.slice(1).toLowerCase();
    return employees.filter((e) => e.name.toLowerCase().includes(q)).slice(0, 5);
  }, [form.description]);

  const insertMention = (name: string) => {
    const parts = form.description.split(/(\s)/);
    for (let i = parts.length - 1; i >= 0; i--) {
      if (parts[i].startsWith("@")) {
        parts[i] = `@${name.replace(/\s/g, "")}`;
        break;
      }
    }
    setForm({ ...form, description: parts.join("") + " " });
  };

  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    e.target.value = "";
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Task "${form.name || "New task"}" created`);
    navigate({ to: "/admin/tasks" });
  };

  return (
    <PageShell title="New Task" description="Create a new task and assign it to a team member.">
      <div>
        <Button asChild variant="ghost" size="sm" className="rounded-[10px]">
          <Link to="/admin/tasks">
            <ArrowLeft className="h-4 w-4" /> Back to tasks
          </Link>
        </Button>
      </div>
      <Card className="rounded-[18px] border-border">
        <CardContent className="p-6">
          <form className="grid gap-5" onSubmit={submit}>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="name">Task Name</Label>
                <Input
                  id="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-[12px]"
                  placeholder="e.g. Ship analytics beta"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="role">Role</Label>
                <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                  <SelectTrigger id="role" className="rounded-[12px]">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Backend Engineer">Backend Engineer</SelectItem>
                    <SelectItem value="Frontend Engineer">Frontend Engineer</SelectItem>
                    <SelectItem value="Design Lead">Design Lead</SelectItem>
                    <SelectItem value="Team Lead">Team Lead</SelectItem>
                    <SelectItem value="Architect">Architect</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="assignedBy">Assigned By</Label>
                <Input
                  id="assignedBy"
                  value={form.assignedBy}
                  onChange={(e) => setForm({ ...form, assignedBy: e.target.value })}
                  className="rounded-[12px]"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description" className="flex items-center gap-1">
                Description{" "}
                <span className="text-xs text-muted-foreground">
                  (use <AtSign className="inline h-3 w-3" /> to mention teammates)
                </span>
              </Label>
              <Textarea
                id="description"
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="min-h-[140px] rounded-[12px]"
                placeholder="Describe the task. Type @ to mention teammates."
              />
              {mentionSuggestions.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {mentionSuggestions.map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => insertMention(s.name)}
                      className="rounded-[10px] border border-border bg-secondary px-2 py-1 text-xs hover:bg-accent"
                    >
                      @{s.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-2">
              <Label>File Attachments</Label>
              <div className="flex items-center gap-2">
                <input ref={fileRef} type="file" multiple hidden onChange={onFiles} />
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-[12px]"
                  onClick={() => fileRef.current?.click()}
                >
                  <Paperclip className="h-4 w-4" /> Attach files
                </Button>
                <span className="text-xs text-muted-foreground">
                  {files.length} file(s) attached
                </span>
              </div>
              {files.length > 0 && (
                <ul className="grid gap-1">
                  {files.map((f, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between rounded-[10px] border border-border bg-muted/40 px-3 py-2 text-xs"
                    >
                      <span className="truncate">
                        {f.name} · {(f.size / 1024).toFixed(1)} KB
                      </span>
                      <button
                        type="button"
                        onClick={() => setFiles(files.filter((_, j) => j !== i))}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button asChild type="button" variant="outline" className="rounded-[12px]">
                <Link to="/admin/tasks">Cancel</Link>
              </Button>
              <Button type="submit" className="rounded-[12px]">
                Create Task
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageShell>
  );
}
