import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

import { PageShell } from "@/components/admin/PageShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { employees } from "@/lib/admin-data";

export const Route = createFileRoute("/admin/calendar")({
  component: CalendarPage,
});

type ScheduledMeeting = {
  id: string;
  chatId?: string;
  chatName?: string;
  title: string;
  attendees: string[];
  optional: string[];
  startISO: string;
  endISO: string;
  details: string;
  createdAt: string;
};

const STORAGE_KEY = "scheduled_meetings";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function initials(name: string) {
  return name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function toDateInput(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}
function toTimeInput(d: Date) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function CalendarPage() {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [meetings, setMeetings] = useState<ScheduledMeeting[]>([]);
  const [dialogDate, setDialogDate] = useState<Date | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setMeetings(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  function reload() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      setMeetings(raw ? JSON.parse(raw) : []);
    } catch {
      /* ignore */
    }
  }

  const grid = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const weeks = Math.ceil((startOffset + daysInMonth) / 7);
    const gridStart = new Date(first);
    gridStart.setDate(first.getDate() - startOffset);
    return Array.from({ length: weeks * 7 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return d;
    });
  }, [cursor]);
  const weekCount = grid.length / 7;

  const monthLabel = cursor.toLocaleDateString([], { month: "long", year: "numeric" });

  function eventsFor(d: Date) {
    return meetings
      .filter((m) => sameDay(new Date(m.startISO), d))
      .sort((a, b) => a.startISO.localeCompare(b.startISO));
  }

  return (
    <PageShell title="Calendar" description="Plan and schedule meetings." className="p-0 md:p-0">
      <Card className="rounded-none border-0 shadow-none flex-1 min-h-0 flex flex-col">
        <CardContent className="p-0 flex-1 min-h-0 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}
              >
                Today
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <div className="ml-2 text-lg font-semibold">{monthLabel}</div>
            </div>
            <Button size="sm" onClick={() => setDialogDate(new Date())}>
              New meeting
            </Button>
          </div>

          <div
            className="grid grid-cols-7 border-t border-l border-border flex-1 min-h-0"
            style={{ gridTemplateRows: `auto repeat(${weekCount}, minmax(0, 1fr))` }}
          >
            {WEEKDAYS.map((w) => (
              <div
                key={w}
                className="border-r border-b border-border bg-muted/40 px-2 py-1.5 text-xs font-medium text-muted-foreground"
              >
                {w}
              </div>
            ))}
            {grid.map((d, i) => {
              const inMonth = d.getMonth() === cursor.getMonth();
              const isToday = sameDay(d, today);
              const events = eventsFor(d);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setDialogDate(d)}
                  className={cn(
                    "min-h-0 overflow-hidden text-left border-r border-b border-border p-1.5 transition hover:bg-accent/50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-inset flex flex-col",
                    !inMonth && "bg-muted/20 text-muted-foreground",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "text-xs font-medium inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5",
                        isToday && "bg-primary text-primary-foreground",
                      )}
                    >
                      {d.getDate()}
                    </span>
                  </div>
                  <div className="mt-1 space-y-1 min-h-0 flex-1 overflow-hidden">
                    {events.slice(0, 3).map((m) => (
                      <div
                        key={m.id}
                        className="truncate rounded-md bg-primary/15 px-1.5 py-0.5 text-[11px] text-foreground"
                      >
                        {toTimeInput(new Date(m.startISO))} {m.title}
                      </div>
                    ))}
                    {events.length > 3 && (
                      <div className="text-[10px] text-muted-foreground">
                        +{events.length - 3} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {dialogDate && (
        <ScheduleDialog
          date={dialogDate}
          open={!!dialogDate}
          onOpenChange={(o) => !o && setDialogDate(null)}
          onSaved={() => {
            reload();
            setDialogDate(null);
          }}
        />
      )}
    </PageShell>
  );
}

function ScheduleDialog({
  date,
  open,
  onOpenChange,
  onSaved,
}: {
  date: Date;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSaved: () => void;
}) {
  const start = new Date(date);
  start.setHours(new Date().getHours() + 1, 0, 0, 0);
  const end = new Date(start.getTime() + 30 * 60 * 1000);

  const [title, setTitle] = useState("");
  const [attendees, setAttendees] = useState<string[]>([]);
  const [optional, setOptional] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(toDateInput(start));
  const [startTime, setStartTime] = useState(toTimeInput(start));
  const [endDate, setEndDate] = useState(toDateInput(end));
  const [endTime, setEndTime] = useState(toTimeInput(end));
  const [details, setDetails] = useState("");

  function toggleFromList(id: string, list: string[], setList: (v: string[]) => void) {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  function submit() {
    if (!title.trim()) return toast.error("Add a title");
    const startISO = new Date(`${startDate}T${startTime}`).toISOString();
    const endISO = new Date(`${endDate}T${endTime}`).toISOString();
    if (new Date(endISO) <= new Date(startISO)) return toast.error("End must be after start");

    const meeting: ScheduledMeeting = {
      id: `meet-${Date.now()}`,
      title: title.trim(),
      attendees,
      optional,
      startISO,
      endISO,
      details: details.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr: ScheduledMeeting[] = raw ? JSON.parse(raw) : [];
      arr.push(meeting);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch {
      /* ignore */
    }

    toast.success("Meeting scheduled");
    onSaved();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>New meeting</DialogTitle>
          <DialogDescription>
            {date.toLocaleDateString([], {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label className="text-xs">Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add title"
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-xs">Attendees</Label>
            <ScrollArea className="h-24 mt-1 rounded-[10px] border border-border">
              <ul className="p-1">
                {employees.map((e) => {
                  const checked = attendees.includes(e.id);
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => toggleFromList(e.id, attendees, setAttendees)}
                        className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
                      >
                        <Checkbox checked={checked} tabIndex={-1} />
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-[9px] bg-secondary">
                            {initials(e.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate flex-1 text-left">{e.name}</span>
                        <span className="text-[10px] text-muted-foreground">{e.role}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </ScrollArea>
          </div>

          <div>
            <Label className="text-xs">+ Optional attendees</Label>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {employees
                .filter((e) => !attendees.includes(e.id))
                .map((e) => {
                  const checked = optional.includes(e.id);
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => toggleFromList(e.id, optional, setOptional)}
                      className={cn(
                        "text-xs rounded-full px-2.5 py-1 border transition",
                        checked
                          ? "bg-primary/15 border-primary/40"
                          : "bg-background border-border hover:bg-accent",
                      )}
                    >
                      {e.name.split(" ")[0]}
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-end gap-2">
            <div>
              <Label className="text-xs">Start</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-28"
                />
              </div>
            </div>
            <div className="hidden md:block text-muted-foreground pb-2">→</div>
            <div>
              <Label className="text-xs">End</Label>
              <div className="flex gap-2 mt-1">
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-28"
                />
              </div>
            </div>
          </div>

          <div>
            <Label className="text-xs">Details</Label>
            <Textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Type details for this new meeting"
              className="mt-1 min-h-[80px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit}>Schedule</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
