import { createFileRoute, Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { Bell } from "lucide-react";

import { AppSidebar } from "@/components/admin/AppSidebar";
import { PageMetaProvider, usePageMeta } from "@/components/admin/PageMeta";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { SidebarInset, SidebarProvider, useSidebar } from "@/components/ui/sidebar";
import { useStore, initialsOf } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  component: AdminShell,
});

function pageTitle(pathname: string): string {
  if (pathname === "/admin" || pathname === "/admin/") return "Dashboard";
  if (pathname === "/admin/users") return "User Management";
  if (pathname === "/admin/users/create") return "Create User";
  if (pathname.startsWith("/admin/users/")) return "Employee Details";
  if (pathname === "/admin/tasks") return "Task Management";
  if (pathname === "/admin/tasks/create") return "Create Task";
  if (pathname.startsWith("/admin/tasks/")) return "Task Details";
  if (pathname === "/admin/chats") return "Chats";
  if (pathname === "/admin/profile") return "Profile";
  if (pathname === "/admin/analytics") return "Analytics";
  if (pathname === "/admin/notifications") return "Notifications";
  if (pathname === "/admin/audit-logs") return "Audit Logs";
  if (pathname === "/admin/settings") return "Settings & Security";
  if (pathname === "/admin/integrations") return "Integrations";
  if (pathname === "/admin/logout") return "Logout";
  if (pathname.startsWith("/admin/meetings/")) return "Meeting Details";
  return "";
}

function AdminHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const title = useMemo(() => pageTitle(pathname), [pathname]);
  const { description } = usePageMeta();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { currentUser } = useStore();
  const admin = currentUser();
  const initials = admin ? initialsOf(admin.name) : "SA";

  return (
    <header className="sticky top-0 z-30 flex items-start justify-between border-b border-border bg-background/90 px-4 py-4 backdrop-blur md:px-8">
      <div className={`min-w-0 flex flex-col gap-0.5 ${collapsed ? "pl-14" : ""}`}>
        <h1 className="truncate text-xl font-bold tracking-tight md:text-2xl">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="icon" className="relative rounded-full">
          <Link to="/admin/notifications" aria-label="Notifications">
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500" />
          </Link>
        </Button>
        <HoverCard openDelay={100} closeDelay={100}>
          <HoverCardTrigger asChild>
            <Link
              to="/admin/profile"
              aria-label="Profile"
              className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Link>
          </HoverCardTrigger>
          <HoverCardContent align="end" className="w-64 rounded-[14px]">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{admin?.name ?? "Super Admin"}</div>
                <div className="truncate text-xs text-muted-foreground">{admin?.email ?? ""}</div>
              </div>
            </div>
            <Link
              to="/admin/profile"
              className="mt-3 inline-flex w-full items-center justify-center rounded-[10px] border border-border bg-background px-3 py-1.5 text-sm font-medium transition hover:bg-accent"
            >
              View profile
            </Link>
          </HoverCardContent>
        </HoverCard>
      </div>
    </header>
  );
}

function AdminShell() {
  const { state, ready, currentUser } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!ready) return;
    if (!state.currentUserId) {
      navigate({ to: "/" });
      return;
    }
    const user = currentUser();
    if (user?.role !== "admin") {
      navigate({ to: user?.role === "employee" && state.clockedInAt ? "/dashboard" : "/gate" });
    }
  }, [ready, state.currentUserId, state.clockedInAt, navigate, currentUser]);

  if (!ready || !state.currentUserId || currentUser()?.role !== "admin") return null;

  return (
    <PageMetaProvider>
      <SidebarProvider defaultOpen={false}>
        <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
          <AppSidebar />
          <SidebarInset className="flex flex-col h-screen min-h-0 overflow-hidden">
            <AdminHeader />
            <div className="flex-1 min-h-0 overflow-auto">
              <Outlet />
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </PageMetaProvider>
  );
}
