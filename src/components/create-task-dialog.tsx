import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Paperclip, X, ChevronDown, Check } from "lucide-react";
import { useStore, initialsOf, type Priority } from "@/lib/store";
import { toast } from "sonner";

export function CreateTaskDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const { state, currentUser, createTask } = useStore();
  const user = currentUser()!;
  const today = new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeIds, setAssigneeIds] = useState<string[]>([user.id]);
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState(today);
  const [files, setFiles] = useState<File[]>([]);

  const reset = () => {
    setTitle("");
    setDescription("");
    setAssigneeIds([user.id]);
    setPriority("medium");
    setDueDate(today);
    setFiles([]);
  };

  const submit = () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (assigneeIds.length === 0) {
      toast.error("Select at least one assignee");
      return;
    }
    assigneeIds.forEach((aid) => {
      createTask({
        title: title.trim(),
        description: description.trim(),
        assigneeId: aid,
        assignerId: user.id,
        priority,
        startDate: new Date().toISOString(),
        dueDate: new Date(dueDate).toISOString(),
      });
    });
    toast.success(
      assigneeIds.length > 1 ? `Task created for ${assigneeIds.length} people` : "Task created",
    );
    reset();
    onOpenChange(false);
  };

  const toggleAssignee = (id: string) => {
    setAssigneeIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };
  const selectedNames = state.employees.filter((e) => assigneeIds.includes(e.id));

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) reset();
        onOpenChange(o);
      }}
    >
      <DialogContent className="rounded-[22px] max-w-lg">
        <DialogHeader>
          <DialogTitle>New Task</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Task Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl h-11"
              placeholder="What needs to be done?"
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-xl min-h-[90px]"
              placeholder="Add more context…"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Assign To</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="h-11 w-full rounded-xl border bg-background px-3 text-left flex items-center gap-2 text-sm hover:bg-muted/40"
                  >
                    <div className="flex-1 flex items-center gap-1 flex-wrap min-w-0">
                      {selectedNames.length === 0 && (
                        <span className="text-muted-foreground">Select assignees…</span>
                      )}
                      {selectedNames.slice(0, 2).map((e) => (
                        <span
                          key={e.id}
                          className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-xs"
                        >
                          <Avatar className="h-4 w-4 border">
                            <AvatarFallback className="text-[8px]">
                              {initialsOf(e.name)}
                            </AvatarFallback>
                          </Avatar>
                          {e.name.split(" ")[0]}
                        </span>
                      ))}
                      {selectedNames.length > 2 && (
                        <span className="text-xs text-muted-foreground">
                          +{selectedNames.length - 2}
                        </span>
                      )}
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-[280px] p-1 rounded-xl">
                  <div className="max-h-64 overflow-auto">
                    {state.employees.map((e) => {
                      const checked = assigneeIds.includes(e.id);
                      return (
                        <button
                          type="button"
                          key={e.id}
                          onClick={() => toggleAssignee(e.id)}
                          className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted/60 text-left"
                        >
                          <Checkbox
                            checked={checked}
                            className="rounded-[4px] pointer-events-none"
                          />
                          <Avatar className="h-6 w-6 border">
                            <AvatarFallback className="text-[9px]">
                              {initialsOf(e.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-xs font-medium truncate">{e.name}</span>
                            <span className="text-[10px] text-muted-foreground truncate">
                              {e.email}
                            </span>
                          </div>
                          {checked && <Check className="h-3.5 w-3.5 text-foreground" />}
                        </button>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Due Date</Label>
            <Input
              type="date"
              value={dueDate}
              min={today}
              onChange={(e) => setDueDate(e.target.value)}
              className="rounded-xl h-11"
            />
          </div>
          <div className="space-y-2">
            <Label>Attachments</Label>
            <label className="flex items-center gap-2 rounded-xl border border-dashed h-11 px-3 cursor-pointer hover:bg-muted/40 text-sm text-muted-foreground">
              <Paperclip className="h-4 w-4" />
              <span>Add files</span>
              <input
                type="file"
                multiple
                className="hidden"
                onChange={(e) => setFiles([...files, ...Array.from(e.target.files ?? [])])}
              />
            </label>
            {files.length > 0 && (
              <div className="space-y-1">
                {files.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-1.5 text-xs"
                  >
                    <span className="truncate">{f.name}</span>
                    <button onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="rounded-xl" onClick={submit}>
            Create Task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
