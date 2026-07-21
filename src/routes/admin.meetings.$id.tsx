import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { PageShell } from "@/components/admin/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { meetingsById } from "@/lib/admin-data";

export const Route = createFileRoute("/admin/meetings/$id")({
  loader: ({ params }) => {
    const meeting = meetingsById[params.id];
    if (!meeting) throw notFound();
    return { meeting };
  },
  component: MeetingDetailPage,
  notFoundComponent: () => (
    <PageShell title="Meeting not found" description="This meeting doesn't exist or was removed." />
  ),
});

function MeetingDetailPage() {
  const { meeting } = Route.useLoaderData();
  return (
    <PageShell title={meeting.title} description={meeting.project}>
      <div>
        <Button asChild variant="ghost" size="sm" className="rounded-[10px]">
          <Link to="/admin">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Link>
        </Button>
      </div>
      <Card className="rounded-[18px] border-border">
        <CardContent className="space-y-4 p-6">
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" /> {meeting.when}
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="h-4 w-4" /> Hosted by {meeting.host}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Agenda
            </div>
            <p className="mt-1 text-sm leading-relaxed">{meeting.agenda}</p>
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
