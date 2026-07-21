import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Github, MessageSquare, type LucideIcon } from "lucide-react";

import { PageShell } from "@/components/admin/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/integrations")({
  component: IntegrationsPage,
});

type Integration = {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  connected: boolean;
};

const initial: Integration[] = [
  {
    id: "github",
    name: "GitHub",
    description: "Link PRs and issues to tasks.",
    icon: Github,
    connected: true,
  },
  {
    id: "teams",
    name: "Microsoft Teams",
    description: "Notifications and mentions.",
    icon: MessageSquare,
    connected: false,
  },
];

function IntegrationsPage() {
  const [items, setItems] = useState<Integration[]>(initial);
  const connectedCount = items.filter((i) => i.connected).length;

  const toggle = (id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, connected: !i.connected } : i)));
    const item = items.find((i) => i.id === id);
    if (item) toast.success(`${item.name} ${item.connected ? "disconnected" : "connected"}`);
  };

  return (
    <PageShell title="Integrations" description="Connect TaskHub to the tools you already use.">
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Marketplace</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {connectedCount} connected of {items.length}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <Card key={i.id} className="rounded-[18px] border-border">
              <CardContent className="space-y-5 p-5">
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-muted text-foreground">
                    <i.icon className="h-5 w-5" />
                  </div>
                  <span
                    className={cn(
                      "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
                      i.connected
                        ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                        : "bg-background text-muted-foreground border-border",
                    )}
                  >
                    {i.connected ? "Connected" : "Available"}
                  </span>
                </div>
                <div>
                  <div className="text-base font-semibold">{i.name}</div>
                  <p className="mt-1 text-sm text-muted-foreground">{i.description}</p>
                </div>
                <Button
                  onClick={() => toggle(i.id)}
                  variant={i.connected ? "outline" : "default"}
                  className="w-full rounded-[12px]"
                >
                  {i.connected ? "Configure" : "Connect"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
