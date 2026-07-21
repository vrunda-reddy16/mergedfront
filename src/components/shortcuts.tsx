import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  MessageSquare,
  Activity,
  User,
  Plus,
  LogOut,
  Keyboard,
  Clock,
} from "lucide-react";
import { CreateTaskDialog } from "@/components/create-task-dialog";
import { useStore } from "@/lib/store";

type ShortcutRow = { keys: string[]; label: string };

const SHORTCUTS: { section: string; items: ShortcutRow[] }[] = [
  {
    section: "General",
    items: [
      { keys: ["Ctrl", "K"], label: "Open command palette" },
      { keys: ["?"], label: "Show keyboard shortcuts" },
      { keys: ["N"], label: "Create new task" },
      { keys: ["/"], label: "Focus search / palette" },
      { keys: ["Esc"], label: "Close dialog / popover" },
    ],
  },
  {
    section: "Navigation (press G then…)",
    items: [
      { keys: ["G", "D"], label: "Go to Dashboard" },
      { keys: ["G", "T"], label: "Go to My Tasks" },
      { keys: ["G", "C"], label: "Go to Calendar" },
      { keys: ["G", "M"], label: "Go to Chat" },
      { keys: ["G", "A"], label: "Go to Activity" },
      { keys: ["G", "P"], label: "Go to My Profile" },
      { keys: ["G", "H"], label: "Go to Home (Dashboard)" },
      { keys: ["["], label: "Back" },
      { keys: ["]"], label: "Forward" },
    ],
  },
  {
    section: "Actions",
    items: [
      { keys: ["Shift", "N"], label: "New chat message" },
      { keys: ["R"], label: "Refresh current page" },
      { keys: ["B"], label: "Open notifications" },
      { keys: ["."], label: "Open profile menu" },
    ],
  },
  {
    section: "Session",
    items: [{ keys: ["Shift", "O"], label: "Clock out" }],
  },
];

function isTypingTarget(el: EventTarget | null): boolean {
  const t = el as HTMLElement | null;
  if (!t) return false;
  const tag = t.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable === true;
}

export function ShortcutsProvider() {
  const navigate = useNavigate();
  const { clockOut } = useStore();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [newTaskOpen, setNewTaskOpen] = useState(false);

  useEffect(() => {
    let gPending = false;
    let gTimer: ReturnType<typeof setTimeout> | null = null;

    const clearG = () => {
      gPending = false;
      if (gTimer) {
        clearTimeout(gTimer);
        gTimer = null;
      }
    };

    const handler = (e: KeyboardEvent) => {
      // Cmd/Ctrl+K always works
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (isTypingTarget(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();

      if (gPending) {
        const map: Record<string, string> = {
          d: "/dashboard",
          t: "/tasks",
          c: "/calendar",
          m: "/chat",
          a: "/activity",
          p: "/profile",
          h: "/dashboard",
        };
        if (map[k]) {
          e.preventDefault();
          navigate({ to: map[k] as any });
        }
        clearG();
        return;
      }

      if (k === "g") {
        gPending = true;
        gTimer = setTimeout(clearG, 1200);
        return;
      }
      if (e.key === "?" || (e.shiftKey && k === "/")) {
        e.preventDefault();
        setHelpOpen(true);
        return;
      }
      if (k === "/") {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }
      if (k === "[") {
        e.preventDefault();
        window.history.back();
        return;
      }
      if (k === "]") {
        e.preventDefault();
        window.history.forward();
        return;
      }
      if (k === "r" && !e.shiftKey) {
        e.preventDefault();
        window.location.reload();
        return;
      }
      if (k === "b") {
        e.preventDefault();
        const btn = document.querySelector<HTMLButtonElement>(
          'button[aria-label="Notifications"], header button:has(> svg.lucide-bell)',
        );
        btn?.click();
        return;
      }
      if (k === ".") {
        e.preventDefault();
        const btn = document.querySelector<HTMLButtonElement>(
          'header button[class*="rounded-full"]',
        );
        btn?.click();
        return;
      }
      if (e.shiftKey && k === "n") {
        e.preventDefault();
        navigate({ to: "/chat" });
        return;
      }
      if (k === "n") {
        e.preventDefault();
        setNewTaskOpen(true);
        return;
      }
      if (e.shiftKey && k === "o") {
        e.preventDefault();
        clockOut();
        navigate({ to: "/gate" });
        return;
      }
    };

    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      if (gTimer) clearTimeout(gTimer);
    };
  }, [navigate, clockOut]);

  const go = (to: string) => {
    setPaletteOpen(false);
    navigate({ to: to as any });
  };

  return (
    <>
      <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Navigate">
            <CommandItem onSelect={() => go("/dashboard")}>
              <LayoutDashboard /> Dashboard
            </CommandItem>
            <CommandItem onSelect={() => go("/tasks")}>
              <CheckSquare /> My Tasks
            </CommandItem>
            <CommandItem onSelect={() => go("/calendar")}>
              <Calendar /> Calendar
            </CommandItem>
            <CommandItem onSelect={() => go("/chat")}>
              <MessageSquare /> Chat
            </CommandItem>
            <CommandItem onSelect={() => go("/activity")}>
              <Activity /> Activity Feed
            </CommandItem>
            <CommandItem onSelect={() => go("/profile")}>
              <User /> My Profile
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem
              onSelect={() => {
                setPaletteOpen(false);
                setNewTaskOpen(true);
              }}
            >
              <Plus /> New task
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setPaletteOpen(false);
                setHelpOpen(true);
              }}
            >
              <Keyboard /> Keyboard shortcuts
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setPaletteOpen(false);
                clockOut();
                navigate({ to: "/gate" });
              }}
            >
              <Clock /> Clock out
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setPaletteOpen(false);
                navigate({ to: "/" });
              }}
            >
              <LogOut /> Go to sign-in
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="rounded-[22px] max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Keyboard className="h-4 w-4" /> Keyboard shortcuts
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-5">
            {SHORTCUTS.map((s) => (
              <div key={s.section}>
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                  {s.section}
                </div>
                <div className="space-y-1.5">
                  {s.items.map((row) => (
                    <div key={row.label} className="flex items-center justify-between text-sm">
                      <span className="text-foreground">{row.label}</span>
                      <div className="flex items-center gap-1">
                        {row.keys.map((k, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md border bg-muted text-[11px] font-mono font-medium"
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <p className="text-[11px] text-muted-foreground pt-2 border-t">
              Shortcuts are disabled while typing in a text field.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <CreateTaskDialog open={newTaskOpen} onOpenChange={setNewTaskOpen} />
    </>
  );
}
