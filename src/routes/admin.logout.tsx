import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/admin/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/logout")({
  component: LogoutPage,
});

function LogoutPage() {
  const { logout } = useStore();
  const navigate = useNavigate();

  const confirmLogout = () => {
    logout();
    navigate({ to: "/" });
  };

  return (
    <PageShell title="Log out" description="End your admin console session.">
      <Card className="rounded-[18px] border-border">
        <CardContent className="flex items-center justify-between p-6">
          <p className="text-sm text-muted-foreground">
            You'll need to sign in again to access the admin console.
          </p>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" className="rounded-[12px]">
              <Link to="/admin">Cancel</Link>
            </Button>
            <Button className="rounded-[12px]" onClick={confirmLogout}>
              Log out
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
