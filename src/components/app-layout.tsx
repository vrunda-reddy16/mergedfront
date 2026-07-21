import { type ReactNode, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  MessageSquare,
  Activity,
  Bell,
  User,
  Clock,
  LogOut,
  Trash2,
  CheckCheck,
  Info,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useStore, useClockTimer, initialsOf } from "@/lib/store";
import { formatDistanceToNow, format } from "date-fns";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, shortcut: ["G", "D"] },
  { to: "/tasks", label: "My Tasks", icon: CheckSquare, shortcut: ["G", "T"] },
  { to: "/calendar", label: "Calendar", icon: Calendar, shortcut: ["G", "C"] },
  { to: "/chat", label: "Chat", icon: MessageSquare, shortcut: ["G", "M"] },
  { to: "/activity", label: "Activity Feed", icon: Activity, shortcut: ["G", "A"] },
  { to: "/profile", label: "My Profile", icon: User, shortcut: ["G", "P"] },
] as const;

export function AppLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const {
    state,
    currentUser,
    logout,
    clockOut,
    markNotifRead,
    markAllNotifsRead,
    deleteNotification,
  } = useStore();
  const navigate = useNavigate();
  const user = currentUser();
  const timer = useClockTimer();
  const unread = state.notifications.filter((n) => !n.read).length;
  const [collapsed, setCollapsed] = useState(true);

  if (!user) return null;

  return (
    <TooltipProvider delayDuration={100}>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        {/* Sidebar */}
        <aside
          className={cn(
            "relative shrink-0 border-r bg-sidebar text-sidebar-foreground flex flex-col transition-[width] duration-200",
            collapsed ? "w-3" : "w-14",
          )}
        >
          {/* Collapse toggle - top-left corner */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => setCollapsed((v) => !v)}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="absolute top-3 left-1.5 z-20 h-8 w-8 flex items-center justify-center rounded-full bg-background text-foreground border border-border shadow-sm hover:bg-muted hover:scale-105 active:scale-95 transition-transform"
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-muted text-foreground border-0">
              {collapsed ? "Expand sidebar" : "Collapse sidebar"}
            </TooltipContent>
          </Tooltip>

          <div
            className={cn(
              "flex flex-col flex-1 overflow-hidden transition-opacity duration-200",
              collapsed ? "opacity-0 pointer-events-none" : "opacity-100",
            )}
          >
            <div className="h-11 border-b" />
            <nav className="flex-1 p-2 space-y-1">
              {NAV.map((item) => {
                const active = pathname === item.to || pathname.startsWith(item.to + "/");
                const link = (
                  <Link
                    to={item.to}
                    aria-label={item.label}
                    className={cn(
                      "flex items-center justify-center h-10 w-10 mx-auto rounded-xl transition-colors",
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                  </Link>
                );
                return (
                  <Tooltip key={item.to}>
                    <TooltipTrigger asChild>{link}</TooltipTrigger>
                    <TooltipContent side="right" className="bg-muted text-foreground border-0">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </nav>
            <div className="p-2 border-t">
              <AboutTaskHub collapsed={collapsed} />
            </div>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="h-14 border-b bg-card flex items-center gap-2 px-4">
            {state.clockedInAt && (
              <div className="ml-2 hidden sm:flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-900 px-3 h-8">
                <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]" />
                <span className="text-sm tabular-nums font-medium text-emerald-700 dark:text-emerald-300">
                  {timer}
                </span>
                <span className="text-xs text-emerald-700/80 dark:text-emerald-300/80">
                  clocked in
                </span>
              </div>
            )}

            <div className="ml-auto flex items-center gap-1">
              <NotificationBell
                unread={unread}
                notifications={state.notifications}
                onOpen={(n) => {
                  markNotifRead(n.id);
                  if (n.taskId) {
                    navigate({ to: "/tasks/$taskId", params: { taskId: n.taskId } });
                  }
                  // Remove the notification once it has been opened/checked
                  deleteNotification(n.id);
                }}
                onDelete={deleteNotification}
                onMarkAll={markAllNotifsRead}
              />

              <HoverCard openDelay={100} closeDelay={80}>
                <HoverCardTrigger asChild>
                  <button
                    onClick={() => navigate({ to: "/profile" })}
                    className="ml-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar className="h-9 w-9 border">
                      <AvatarFallback>{initialsOf(user.name)}</AvatarFallback>
                    </Avatar>
                  </button>
                </HoverCardTrigger>
                <HoverCardContent align="end" className="w-72 rounded-[18px]">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12 border">
                      <AvatarFallback>{initialsOf(user.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="font-medium truncate">{user.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                    </div>
                  </div>
                  <Separator className="my-3" />
                  <div className="space-y-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start rounded-xl text-muted-foreground hover:text-foreground"
                      onClick={() => navigate({ to: "/profile" })}
                    >
                      <User className="h-4 w-4" /> My Profile
                    </Button>
                  </div>
                  <Separator className="my-3" />
                  <Button
                    variant="default"
                    size="sm"
                    className="w-full justify-start rounded-xl"
                    onClick={() => {
                      clockOut();
                      navigate({ to: "/gate" });
                    }}
                  >
                    <Clock className="h-4 w-4" /> Clock Out
                  </Button>
                </HoverCardContent>
              </HoverCard>
            </div>
          </header>

          <main className="flex-1 min-w-0 overflow-auto">{children}</main>
        </div>
      </div>
    </TooltipProvider>
  );
}

function NotificationBell({
  unread,
  notifications,
  onOpen,
  onDelete,
  onMarkAll,
}: {
  unread: number;
  notifications: ReturnType<typeof useStore>["state"]["notifications"];
  onOpen: (n: (typeof notifications)[number]) => void;
  onDelete: (id: string) => void;
  onMarkAll: () => void;
}) {
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [selected, setSelected] = useState<(typeof notifications)[number] | null>(null);
  const [open, setOpen] = useState(false);
  const list = tab === "all" ? notifications : notifications.filter((n) => !n.read);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-xl relative">
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-semibold grid place-items-center ring-2 ring-card shadow-sm animate-in fade-in zoom-in">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[380px] rounded-[18px] p-0 overflow-hidden">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <div className="text-sm font-semibold">Notifications</div>
            <div className="text-xs text-muted-foreground">{unread} unread</div>
          </div>
          <button
            onClick={onMarkAll}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all as read
          </button>
        </div>
        <Tabs value={tab} onValueChange={(v) => setTab(v as "all" | "unread")}>
          <div className="px-4">
            <TabsList className="rounded-xl h-8 p-0.5">
              <TabsTrigger value="all" className="rounded-lg text-xs px-3 h-7">
                All
              </TabsTrigger>
              <TabsTrigger value="unread" className="rounded-lg text-xs px-3 h-7">
                Unread
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value={tab} className="m-0">
            <ScrollArea className="max-h-[520px]">
              <div className="p-2 space-y-1.5">
                {list.length === 0 ? (
                  <div className="py-10 text-center text-sm text-muted-foreground">
                    No notifications
                  </div>
                ) : (
                  list.map((n) => (
                    <NotificationRow
                      key={n.id}
                      n={n}
                      onOpen={(nn) => {
                        setOpen(false);
                        onOpen(nn);
                        if (!nn.taskId) setSelected(nn);
                      }}
                      onDelete={onDelete}
                    />
                  ))
                )}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
        <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
          <DialogContent className="rounded-[22px]">
            <DialogHeader>
              <DialogTitle>{selected?.title}</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{selected?.message}</p>
            {selected && (
              <p className="text-xs text-muted-foreground">
                {format(new Date(selected.createdAt), "PPpp")}
              </p>
            )}
          </DialogContent>
        </Dialog>
      </PopoverContent>
    </Popover>
  );
}

function AboutTaskHub({ collapsed }: { collapsed: boolean }) {
  const trigger = (
    <button
      aria-label="About TaskHub"
      className="h-9 w-9 mx-auto grid place-items-center rounded-xl text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground transition-colors"
    >
      <Info className="h-4 w-4" />
    </button>
  );
  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="right" className="bg-muted text-foreground border-0">
          About TaskHub
        </TooltipContent>
      </Tooltip>
      <PopoverContent side="right" align="end" className="w-[340px] rounded-[18px]">
        <div className="space-y-3">
          <div>
            <div className="text-sm font-semibold mb-1">About TaskHub</div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              TaskHub is your team's single workspace for daily work — tasks, calendar, chat and
              activity all in one place. Track what you own, collaborate with teammates in real
              time, and stay on top of deadlines without jumping between tools.
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed mt-2">
              Clock in when you start your day and TaskHub keeps a live record of your session,
              notifications, and progress — so you can focus on the work and let the workspace
              handle the rest.
            </p>
          </div>
          <Separator />
          <div>
            <div className="text-sm font-semibold mb-2">Shortcuts</div>
            <p className="text-xs text-muted-foreground leading-relaxed mb-2">
              TaskHub is built to be driven from the keyboard. Press{" "}
              <kbd className="px-1.5 py-0.5 rounded border bg-muted text-[10px] font-mono">?</kbd>{" "}
              anywhere to see the full cheatsheet, or{" "}
              <kbd className="px-1.5 py-0.5 rounded border bg-muted text-[10px] font-mono">
                Ctrl
              </kbd>
              +<kbd className="px-1.5 py-0.5 rounded border bg-muted text-[10px] font-mono">K</kbd>{" "}
              to open the command palette and jump anywhere in one keystroke.
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Quick navigation uses "G" then a letter —{" "}
              <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px] font-mono">G</kbd>{" "}
              <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px] font-mono">D</kbd>{" "}
              Dashboard,
              <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px] font-mono ml-1">
                G
              </kbd>{" "}
              <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px] font-mono">T</kbd>{" "}
              Tasks,
              <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px] font-mono ml-1">
                G
              </kbd>{" "}
              <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px] font-mono">C</kbd>{" "}
              Calendar. Press{" "}
              <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px] font-mono">N</kbd> to
              create a task,{" "}
              <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px] font-mono">/</kbd> to
              search, and{" "}
              <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px] font-mono">Shift</kbd>
              +<kbd className="px-1 py-0.5 rounded border bg-muted text-[10px] font-mono">O</kbd> to
              clock out.
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function inferNotifKind(title: string): { icon: any; titleClass: string } {
  const t = title.toLowerCase();
  if (t.includes("message") || t.includes("comment") || t.includes("chat"))
    return { icon: MessageSquare, titleClass: "text-orange-600 dark:text-orange-400" };
  if (t.includes("meeting") || t.includes("reminder") || t.includes("calendar"))
    return { icon: Calendar, titleClass: "text-foreground" };
  if (t.includes("task") || t.includes("status"))
    return { icon: CheckSquare, titleClass: "text-foreground" };
  return { icon: Bell, titleClass: "text-foreground" };
}

function NotificationRow({
  n,
  onOpen,
  onDelete,
}: {
  n: {
    id: string;
    title: string;
    message: string;
    createdAt: string;
    read: boolean;
    taskId?: string;
  };
  onOpen: (n: any) => void;
  onDelete: (id: string) => void;
}) {
  const { icon: Ico, titleClass } = inferNotifKind(n.title);
  return (
    <div className="group rounded-xl border bg-card hover:bg-muted/40 transition-colors">
      <button
        onClick={() => onOpen(n)}
        className="w-full text-left flex items-start gap-2.5 px-3 py-2.5"
      >
        <div className="h-7 w-7 rounded-md border bg-background grid place-items-center shrink-0">
          <Ico className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className={cn("text-[13px] font-semibold truncate", titleClass)}>{n.title}</div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] text-muted-foreground">
                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: false })
                  .replace(" minutes", " min")
                  .replace(" minute", " min")
                  .replace(" hours", " h")
                  .replace(" hour", " h")
                  .replace("less than a min", "just now")}{" "}
                {n.title ? "ago" : ""}
              </span>
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  n.read ? "bg-muted-foreground/30" : "bg-foreground",
                )}
              />
            </div>
          </div>
          <div className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{n.message}</div>
        </div>
      </button>
      <div className="flex items-center justify-end gap-1 px-2 pb-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          size="sm"
          variant="ghost"
          className="h-6 rounded-md text-[10px] px-2 gap-1 text-rose-600 hover:text-rose-700"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(n.id);
          }}
        >
          <Trash2 className="h-3 w-3" /> Delete
        </Button>
      </div>
    </div>
  );
}
