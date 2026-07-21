import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import logoUrl from "../assets/taskhub-logo.png";
import { Clock, Unlock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { useStore, useClockTimer, initialsOf } from "@/lib/store";

export const Route = createFileRoute("/gate")({
  component: Gate,
});

function Gate() {
  const { state, ready, currentUser, clockIn, clockOut } = useStore();
  const timer = useClockTimer();
  const navigate = useNavigate();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!state.currentUserId) navigate({ to: "/" });
    else if (currentUser()?.role === "admin") navigate({ to: "/admin" });
  }, [ready, state.currentUserId, navigate, currentUser]);

  if (!ready) return null;
  if (!state.currentUserId) return <Navigate to="/" />;
  if (currentUser()?.role === "admin") return null;

  const user = currentUser()!;
  const clockedIn = !!state.clockedInAt;
  const dateStr = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  const timeStr = now.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
  const lastClockIn = state.clockedInAt
    ? new Date(state.clockedInAt).toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
      })
    : "—";

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center gap-2.5 mb-8">
          <img src={logoUrl} alt="TaskHub logo" className="h-9 w-9 rounded-full object-cover" />
          <span className="text-lg font-semibold tracking-tight">TaskHub</span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {/* Profile */}
          <div className="md:col-span-2 rounded-[18px] border bg-card p-6">
            <h2 className="text-sm font-semibold">Profile</h2>
            <div className="mt-5 flex items-center gap-5">
              <Avatar className="h-16 w-16 border">
                <AvatarFallback className="text-base">{initialsOf(user.name)}</AvatarFallback>
              </Avatar>
              <div>
                <div className="text-lg font-semibold tracking-tight">{user.name}</div>
                <div className="text-sm text-muted-foreground">Product Engineering</div>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-y-5 gap-x-8">
              <Field label="Current Date" value={dateStr} />
              <Field label="Current Time" value={timeStr} />
              <Field label="Attendance Status" value={clockedIn ? "Working" : "Off duty"} />
              <Field label="Last Clock-In" value={lastClockIn} />
            </div>
          </div>

          {/* Attendance */}
          <div className="rounded-[18px] border bg-card p-6 flex flex-col">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4" /> Attendance
            </h2>
            <div className="mt-5 rounded-xl border p-4 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Clock In</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {clockedIn ? "You're on the clock" : "Toggle to start your day"}
                </div>
              </div>
              <Switch checked={clockedIn} onCheckedChange={(v) => (v ? clockIn() : clockOut())} />
            </div>
            <p className="mt-5 text-sm text-muted-foreground leading-relaxed">
              {clockedIn
                ? "Workspace unlocked. You can now continue to your dashboard."
                : "Clock in to unlock your workspace."}
            </p>
          </div>

          {/* Attendance Summary */}
          <div className="md:col-span-3 rounded-[18px] border bg-card p-6">
            <h2 className="text-sm font-semibold">Attendance Summary</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <StatCard label="Today's Working Hours" value={timer} />
              <StatCard label="Last Clock-In" value={lastClockIn} />
              <StatCard label="Current Session" value={clockedIn ? timer : "—"} />
            </div>
          </div>

          {/* Unlock banner */}
          <div className="md:col-span-3 rounded-[18px] border bg-card p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Unlock className="h-5 w-5" />
              <div>
                <div className="text-sm font-semibold">
                  {clockedIn ? "Workspace unlocked" : "Workspace locked"}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {clockedIn
                    ? "You can now continue to your dashboard."
                    : "Clock in above to unlock your dashboard."}
                </div>
              </div>
            </div>
            <Button
              onClick={() => navigate({ to: "/dashboard" })}
              disabled={!clockedIn}
              className="h-10 rounded-xl"
            >
              Go To Dashboard <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border p-4">
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}
