import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  CheckSquare,
  Users,
  Flag,
  Clock,
  Plane,
  PartyPopper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar — TaskHub" },
      { name: "description", content: "Task deadlines, attendance, and meetings." },
    ],
  }),
  component: CalendarPage,
});

type ItemKind = "tasks" | "meetings" | "deadlines" | "attendance" | "leave" | "holidays";

const CATEGORIES: { key: ItemKind; label: string; icon: any; dot: string; pill: string }[] = [
  {
    key: "tasks",
    label: "Tasks",
    icon: CheckSquare,
    dot: "bg-foreground",
    pill: "bg-foreground text-background",
  },
  {
    key: "meetings",
    label: "Meetings",
    icon: Users,
    dot: "bg-emerald-500",
    pill: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  {
    key: "deadlines",
    label: "Deadlines",
    icon: Flag,
    dot: "bg-rose-500",
    pill: "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300",
  },
  {
    key: "attendance",
    label: "Attendance",
    icon: Clock,
    dot: "bg-sky-500",
    pill: "bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-300",
  },
  {
    key: "leave",
    label: "Leave",
    icon: Plane,
    dot: "bg-amber-500",
    pill: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
  },
  {
    key: "holidays",
    label: "Holidays",
    icon: PartyPopper,
    dot: "bg-violet-500",
    pill: "bg-violet-100 text-violet-800 dark:bg-violet-950/40 dark:text-violet-300",
  },
];
const CAT_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.key, c])) as Record<
  ItemKind,
  (typeof CATEGORIES)[number]
>;

interface Item {
  id: string;
  date: Date;
  label: string;
  kind: ItemKind;
  taskId?: string;
  time?: string;
}

function CalendarPage() {
  const { state, currentUser } = useStore();
  const user = currentUser()!;
  const navigate = useNavigate();
  const [view, setView] = useState<"month" | "week" | "day" | "agenda">("month");
  const [previousView, setPreviousView] = useState<"month" | "week">("month");
  const [cursor, setCursor] = useState(new Date());
  const allItems = useMemo<Item[]>(() => {
    const arr: Item[] = [];
    state.tasks
      .filter((t) => t.assigneeId === user.id)
      .forEach((t) => {
        const d = new Date(t.dueDate);
        arr.push({
          id: `t-${t.id}`,
          date: d,
          label: t.title,
          kind: "deadlines",
          taskId: t.id,
          time: "5:00 PM",
        });
      });
    state.events.forEach((e) => {
      const d = new Date(e.date);
      const kind: ItemKind = e.kind === "meeting" ? "meetings" : "attendance";
      arr.push({
        id: `e-${e.id}`,
        date: d,
        label: e.title,
        kind,
        time: kind === "meetings" ? "2:30 PM" : "9:00 AM",
      });
    });
    // Seeded leave & holidays around the current month
    const monthStart = startOfMonth(cursor);
    arr.push({ id: "lv1", date: addDays(monthStart, 9), label: "PTO — Priya", kind: "leave" });
    arr.push({
      id: "hd1",
      date: addDays(monthStart, 11),
      label: "Public holiday — Founders' Day",
      kind: "holidays",
    });
    arr.push({
      id: "tk1",
      date: addDays(monthStart, 10),
      label: "Kanban polish",
      kind: "tasks",
      time: "12:00 PM",
    });
    return arr;
  }, [state, user.id, cursor]);

  const items = allItems;

  const shift = (dir: number) => {
    if (view === "month") setCursor(addMonths(cursor, dir));
    else if (view === "week") setCursor(addDays(cursor, dir * 7));
    else if (view === "day") setCursor(addDays(cursor, dir));
    else setCursor(addMonths(cursor, dir));
  };

  const upcoming = useMemo(() => {
    const now = new Date();
    return [...allItems]
      .filter((i) => i.date >= new Date(now.getFullYear(), now.getMonth(), now.getDate()))
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 6);
  }, [allItems]);

  const openItem = (i: Item) => {
    if (i.taskId) navigate({ to: "/tasks/$taskId", params: { taskId: i.taskId } });
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Workspace Calendar</h1>
          <p className="text-sm text-muted-foreground">
            Tasks, meetings, deadlines and time off — in one view.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl h-9"
            onClick={() => setCursor(new Date())}
          >
            Today
          </Button>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl h-9 w-9"
              onClick={() => shift(-1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="px-3 text-sm font-medium min-w-[140px] text-center">
              {format(cursor, view === "month" || view === "agenda" ? "MMMM yyyy" : "PPP")}
            </div>
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl h-9 w-9"
              onClick={() => shift(1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Tabs value={view} onValueChange={(v) => setView(v as any)}>
            <TabsList className="rounded-xl">
              <TabsTrigger value="month" className="rounded-lg">
                Month
              </TabsTrigger>
              <TabsTrigger value="week" className="rounded-lg">
                Week
              </TabsTrigger>
              <TabsTrigger value="day" className="rounded-lg">
                Day
              </TabsTrigger>
              <TabsTrigger value="agenda" className="rounded-lg">
                Agenda
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
        <aside className="space-y-4">
          <Card className="rounded-[18px]">
            <CardContent className="p-4">
              <MiniMonth cursor={cursor} setCursor={setCursor} items={allItems} />
            </CardContent>
          </Card>

          <Card className="rounded-[18px]">
            <CardContent className="p-4 space-y-3">
              <div className="text-[11px] font-semibold tracking-wider text-muted-foreground">
                UPCOMING
              </div>
              <div className="space-y-3">
                {upcoming.map((i) => (
                  <button
                    key={i.id}
                    onClick={() => openItem(i)}
                    className="block w-full text-left group"
                  >
                    <div className="text-[11px] text-muted-foreground">
                      {format(i.date, "EEE, MMM d")} {i.time && <>· {i.time}</>}
                    </div>
                    <div className="text-sm font-medium group-hover:underline">{i.label}</div>
                    <Badge
                      variant="outline"
                      className={cn(
                        "mt-1 rounded-full text-[10px] font-normal border-transparent",
                        CAT_MAP[i.kind].pill,
                      )}
                    >
                      {CAT_MAP[i.kind].label}
                    </Badge>
                  </button>
                ))}
                {upcoming.length === 0 && (
                  <p className="text-xs text-muted-foreground">Nothing coming up.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </aside>

        <Card className="rounded-[18px]">
          <CardContent className="p-4">
            {view === "month" && (
              <MonthView
                cursor={cursor}
                items={items}
                onOpen={openItem}
                onSelectDay={(d) => {
                  setPreviousView("month");
                  setCursor(d);
                  setView("day");
                }}
              />
            )}
            {view === "week" && (
              <WeekView
                cursor={cursor}
                items={items}
                onOpen={openItem}
                onSelectDay={(d) => {
                  setPreviousView("week");
                  setCursor(d);
                  setView("day");
                }}
              />
            )}
            {view === "day" && (
              <DayView
                cursor={cursor}
                items={items}
                onOpen={openItem}
                onBack={() => setView(previousView)}
                backLabel={previousView === "month" ? "Back to month" : "Back to week"}
              />
            )}
            {view === "agenda" && <AgendaView cursor={cursor} items={items} onOpen={openItem} />}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MiniMonth({
  cursor,
  setCursor,
  items,
}: {
  cursor: Date;
  setCursor: (d: Date) => void;
  items: Item[];
}) {
  const start = startOfWeek(startOfMonth(cursor));
  const end = endOfWeek(endOfMonth(cursor));
  const days: Date[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);
  return (
    <div>
      <div className="text-sm font-semibold text-center mb-2">{format(cursor, "MMMM yyyy")}</div>
      <div className="grid grid-cols-7 text-[10px] text-muted-foreground text-center mb-1">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
        {days.map((d) => {
          const has = items.some((i) => isSameDay(i.date, d));
          const isCursor = isSameDay(d, cursor);
          return (
            <button
              key={d.toISOString()}
              onClick={() => setCursor(d)}
              className={cn(
                "relative h-7 w-7 mx-auto rounded-full flex items-center justify-center",
                !isSameMonth(d, cursor) && "text-muted-foreground/40",
                isCursor && "bg-foreground text-background font-medium",
              )}
            >
              {format(d, "d")}
              {has && !isCursor && (
                <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-foreground" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MonthView({
  cursor,
  items,
  onOpen,
  onSelectDay,
}: {
  cursor: Date;
  items: Item[];
  onOpen: (i: Item) => void;
  onSelectDay: (d: Date) => void;
}) {
  const start = startOfWeek(startOfMonth(cursor));
  const end = endOfWeek(endOfMonth(cursor));
  const days: Date[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);
  return (
    <div>
      <div className="grid grid-cols-7 text-[11px] font-medium text-muted-foreground border-b pb-2 mb-1">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="px-2 uppercase tracking-wider">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 rounded-lg overflow-hidden border border-foreground/15">
        {days.map((d, idx) => {
          const dayItems = items.filter((i) => isSameDay(i.date, d));
          const isToday = isSameDay(d, new Date());
          const isLastCol = (idx + 1) % 7 === 0;
          const isLastRow = idx >= days.length - 7;
          return (
            <div
              key={d.toISOString()}
              onClick={() => onSelectDay(d)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectDay(d);
                }
              }}
              className={cn(
                "h-[120px] bg-background p-2 text-xs border-r border-b border-border cursor-pointer hover:bg-muted/40 focus:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors",
                !isSameMonth(d, cursor) && "bg-muted/30",
                isLastCol && "border-r-0",
                isLastRow && "border-b-0",
              )}
            >
              <div
                className={cn(
                  "mb-1.5 text-[13px] font-medium tracking-tight text-sky-600 dark:text-sky-400",
                  !isSameMonth(d, cursor) && "text-muted-foreground/60",
                  isToday &&
                    "inline-flex h-6 w-6 items-center justify-center rounded-full bg-foreground text-background",
                )}
              >
                {format(d, "d")}
              </div>
              <div className="space-y-0.5">
                {dayItems.slice(0, 3).map((i) => (
                  <button
                    key={i.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpen(i);
                    }}
                    className={cn(
                      "block w-full text-left rounded px-1.5 py-0.5 truncate text-[11px]",
                      CAT_MAP[i.kind].pill,
                    )}
                  >
                    {i.time ? `${i.time} · ${i.label}` : i.label}
                  </button>
                ))}
                {dayItems.length > 3 && (
                  <div className="text-[10px] text-muted-foreground px-1">
                    +{dayItems.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WeekView({
  cursor,
  items,
  onOpen,
  onSelectDay,
}: {
  cursor: Date;
  items: Item[];
  onOpen: (i: Item) => void;
  onSelectDay: (d: Date) => void;
}) {
  const start = startOfWeek(cursor);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return (
    <div className="grid grid-cols-7 gap-2">
      {days.map((d) => {
        const dayItems = items.filter((i) => isSameDay(i.date, d));
        return (
          <div
            key={d.toISOString()}
            onClick={() => onSelectDay(d)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectDay(d);
              }
            }}
            className={cn(
              "rounded-xl border p-3 min-h-[240px] cursor-pointer hover:bg-muted/40 focus:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors",
              isSameDay(d, new Date()) && "ring-1 ring-foreground",
            )}
          >
            <div className="text-xs text-muted-foreground">{format(d, "EEE")}</div>
            <div className="text-lg font-semibold">{format(d, "d")}</div>
            <div className="mt-2 space-y-1">
              {dayItems.map((i) => (
                <button
                  key={i.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpen(i);
                  }}
                  className={cn(
                    "block w-full text-left rounded-md px-2 py-1 text-xs truncate",
                    CAT_MAP[i.kind].pill,
                  )}
                >
                  {i.time ? `${i.time} · ${i.label}` : i.label}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DayView({
  cursor,
  items,
  onOpen,
  onBack,
  backLabel,
}: {
  cursor: Date;
  items: Item[];
  onOpen: (i: Item) => void;
  onBack: () => void;
  backLabel: string;
}) {
  const dayItems = items.filter((i) => isSameDay(i.date, cursor));
  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <Button variant="outline" size="sm" className="rounded-xl h-8 gap-1" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" /> {backLabel}
        </Button>
        <div className="text-lg font-semibold">{format(cursor, "EEEE, MMMM d")}</div>
      </div>
      <div className="space-y-2">
        {dayItems.length === 0 && (
          <p className="text-sm text-muted-foreground">Nothing scheduled.</p>
        )}
        {dayItems.map((i) => (
          <button
            key={i.id}
            onClick={() => onOpen(i)}
            className="flex w-full items-center gap-3 rounded-xl border p-3 text-left hover:bg-muted/40"
          >
            <span className={cn("inline-block h-2 w-2 rounded-full", CAT_MAP[i.kind].dot)} />
            <span className="text-sm font-medium flex-1">{i.label}</span>
            <span className="text-xs text-muted-foreground">{CAT_MAP[i.kind].label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function AgendaView({
  cursor,
  items,
  onOpen,
}: {
  cursor: Date;
  items: Item[];
  onOpen: (i: Item) => void;
}) {
  const start = startOfMonth(cursor);
  const end = endOfMonth(cursor);
  const list = items
    .filter((i) => i.date >= start && i.date <= end)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  return (
    <div className="divide-y">
      {list.length === 0 && (
        <p className="text-sm text-muted-foreground p-4">Nothing this month.</p>
      )}
      {list.map((i) => (
        <button
          key={i.id}
          onClick={() => onOpen(i)}
          className="flex w-full items-center gap-4 py-3 text-left hover:bg-muted/30 px-2 rounded-md"
        >
          <div className="w-20 text-xs text-muted-foreground">{format(i.date, "EEE, MMM d")}</div>
          <span className={cn("inline-block h-2 w-2 rounded-full", CAT_MAP[i.kind].dot)} />
          <span className="text-sm font-medium flex-1">{i.label}</span>
          <Badge
            variant="outline"
            className={cn("rounded-full text-[10px] border-transparent", CAT_MAP[i.kind].pill)}
          >
            {CAT_MAP[i.kind].label}
          </Badge>
        </button>
      ))}
    </div>
  );
}
