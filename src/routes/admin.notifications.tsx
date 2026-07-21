import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/admin/PageShell";
import { Card, CardContent } from "@/components/ui/card";
import { notifications } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/notifications")({
  component: NotificationsPage,
});

function NotificationsPage() {
  return (
    <PageShell title="Notifications" description="All your alerts in one place.">
      <Card className="rounded-[18px] border-border">
        <CardContent className="space-y-2.5 p-4">
          {notifications.map((n) => {
            const commonClass =
              "flex items-start gap-3 rounded-[14px] border border-border p-3 transition hover:bg-accent/50";
            const inner = (
              <>
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]",
                    n.tone === "warn" && "bg-amber-100 text-amber-700",
                    n.tone === "danger" && "bg-red-100 text-red-700",
                    n.tone === "info" && "bg-secondary text-foreground",
                  )}
                >
                  <n.icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm">{n.text}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">{n.time}</div>
                </div>
              </>
            );
            if (n.kind === "task") {
              return (
                <Link
                  key={n.id}
                  to="/admin/tasks/$id"
                  params={{ id: n.refId }}
                  className={commonClass}
                >
                  {inner}
                </Link>
              );
            }
            if (n.kind === "meeting") {
              return (
                <Link
                  key={n.id}
                  to="/admin/meetings/$id"
                  params={{ id: n.refId }}
                  className={commonClass}
                >
                  {inner}
                </Link>
              );
            }
            return (
              <Link key={n.id} to="/admin/settings" className={commonClass}>
                {inner}
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </PageShell>
  );
}
