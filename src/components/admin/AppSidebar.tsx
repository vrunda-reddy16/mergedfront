import { useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  ListChecks,
  UserCircle2,
  BarChart3,
  Bell,
  ScrollText,
  MessageSquare,
  Settings,
  Plug,
  LogOut,
  PanelLeft,
  Calendar as CalendarIcon,
} from "lucide-react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

type NavItem = {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  to: string;
  shortcut: string; // single letter, triggered with Alt+<letter>
};

const workspace: NavItem[] = [
  { title: "Dashboard", icon: LayoutDashboard, to: "/admin", shortcut: "D" },
  { title: "User Management", icon: Users, to: "/admin/users", shortcut: "U" },
  { title: "Task Management", icon: ListChecks, to: "/admin/tasks", shortcut: "T" },
  { title: "Chats", icon: MessageSquare, to: "/admin/chats", shortcut: "C" },
  { title: "Calendar", icon: CalendarIcon, to: "/admin/calendar", shortcut: "K" },
  { title: "Profile", icon: UserCircle2, to: "/admin/profile", shortcut: "P" },
];

const insights: NavItem[] = [
  { title: "Analytics", icon: BarChart3, to: "/admin/analytics", shortcut: "A" },
  { title: "Notifications", icon: Bell, to: "/admin/notifications", shortcut: "N" },
  { title: "Audit Logs", icon: ScrollText, to: "/admin/audit-logs", shortcut: "L" },
];

const system: NavItem[] = [
  { title: "Settings & Security", icon: Settings, to: "/admin/settings", shortcut: "S" },
  { title: "Integrations", icon: Plug, to: "/admin/integrations", shortcut: "I" },
];

const allItems: NavItem[] = [...workspace, ...insights, ...system];

function Tip({ item }: { item: NavItem }) {
  return (
    <span className="flex items-center gap-2">
      <span>{item.title}</span>
      <kbd className="rounded border border-border/60 bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
        Alt+{item.shortcut}
      </kbd>
    </span>
  );
}

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { state, toggleSidebar } = useSidebar();
  const showContents = state === "expanded";

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toUpperCase();
      const match = allItems.find((i) => i.shortcut === key);
      if (match) {
        e.preventDefault();
        navigate({ to: match.to });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [navigate]);

  return (
    <>
      {!showContents && (
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Show sidebar"
          className="fixed left-3 top-3 z-50 grid h-10 w-10 place-items-center rounded-[10px] border border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm transition hover:bg-sidebar-accent"
        >
          <PanelLeft className="h-4 w-4" />
        </button>
      )}
      <div
        style={
          { "--sidebar-width": "4rem", "--sidebar-width-mobile": "4rem" } as React.CSSProperties
        }
        className="contents"
      >
        <Sidebar collapsible="offcanvas" className="border-r border-sidebar-border">
          <SidebarContent className="gap-0 py-1">
            <SidebarGroup className="px-1.5 py-0">
              <SidebarGroupContent>
                <SidebarMenu className="items-center gap-1">
                  <SidebarMenuItem className="w-auto">
                    <SidebarMenuButton
                      onClick={toggleSidebar}
                      tooltip={{
                        children: "Hide sidebar",
                        side: "right",
                        hidden: false,
                        className: "bg-muted text-muted-foreground border border-border",
                      }}
                      className="h-10 w-10 justify-center rounded-[10px] p-0"
                      aria-label="Hide sidebar"
                    >
                      <PanelLeft className="h-4 w-4" />
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {[
              { label: "Workspace", items: workspace },
              { label: "Insights", items: insights },
              { label: "System", items: system },
            ].map((group) => (
              <SidebarGroup key={group.label} className="px-1.5 py-0">
                <SidebarGroupContent>
                  <SidebarMenu className="items-center gap-1">
                    {group.items.map((item) => {
                      const active =
                        item.to === "/admin"
                          ? pathname === "/admin"
                          : pathname === item.to || pathname.startsWith(item.to + "/");
                      return (
                        <SidebarMenuItem key={item.title} className="w-auto">
                          <SidebarMenuButton
                            asChild
                            isActive={active}
                            tooltip={{
                              children: <Tip item={item} />,
                              side: "right",
                              hidden: false,
                              className: "bg-muted text-muted-foreground border border-border",
                            }}
                            className="h-10 w-10 justify-center rounded-[10px] p-0"
                          >
                            <Link to={item.to} aria-label={item.title}>
                              <item.icon className="h-4 w-4" />
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </SidebarContent>

          <SidebarFooter className="items-center pb-3">
            <SidebarMenu className="items-center">
              <SidebarMenuItem className="w-auto">
                <SidebarMenuButton
                  asChild
                  tooltip={{
                    children: "Logout",
                    side: "right",
                    hidden: false,
                    className: "bg-muted text-muted-foreground border border-border",
                  }}
                  className="h-10 w-10 justify-center rounded-[10px] p-0"
                >
                  <Link to="/admin/logout" aria-label="Logout">
                    <LogOut className="h-4 w-4" />
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
      </div>
    </>
  );
}
