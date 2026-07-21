import { Badge } from "@/components/ui/badge";
import type { Priority, Status } from "@/lib/store";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const map: Record<Status, { label: string; cls: string }> = {
    todo: { label: "Todo", cls: "bg-muted text-foreground border-border" },
    in_progress: {
      label: "In Progress",
      cls: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900",
    },
    review: {
      label: "In Progress",
      cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
    },
    completed: {
      label: "Completed",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900",
    },
  };
  const m = map[status];
  return (
    <Badge variant="outline" className={cn("rounded-lg font-normal", m.cls, className)}>
      <span
        className={cn(
          "mr-1.5 h-1.5 w-1.5 rounded-full",
          status === "todo" && "bg-muted-foreground",
          status === "in_progress" && "bg-blue-500",
          status === "review" && "bg-amber-500",
          status === "completed" && "bg-emerald-500",
        )}
      />
      {m.label}
    </Badge>
  );
}

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  const label: Record<Priority, string> = {
    low: "Low",
    medium: "Medium",
    high: "High",
  };
  const map: Record<Priority, string> = {
    low: "text-muted-foreground",
    medium: "text-foreground",
    high: "text-foreground",
  };
  const dot: Record<Priority, string> = {
    low: "bg-muted-foreground/50",
    medium: "bg-foreground/60",
    high: "bg-foreground",
  };
  return (
    <Badge variant="outline" className={cn("rounded-lg font-normal", map[priority], className)}>
      <span className={cn("mr-1.5 h-1.5 w-1.5 rounded-full", dot[priority])} />
      {label[priority]}
    </Badge>
  );
}

export const STATUS_LABELS: Record<Status, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  review: "In Progress",
  completed: "Completed",
};
