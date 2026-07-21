import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Sun,
  Moon,
  Monitor,
  Check,
  Mail,
  MapPin,
  Building2,
  Phone,
  IdCard,
  LogOut,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useStore, initialsOf } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — TaskHub" },
      { name: "description", content: "Manage your profile, theme, and notification preferences." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { state, currentUser, setTheme, setNotifPrefs, logout } = useStore();
  const navigate = useNavigate();
  const user = currentUser()!;

  const themes = [
    { value: "light" as const, label: "Light", desc: "Clean and bright.", icon: Sun },
    { value: "dark" as const, label: "Dark", desc: "Easy on the eyes.", icon: Moon },
    { value: "system" as const, label: "System", desc: "Follows your device.", icon: Monitor },
  ];

  const notifRows = [
    { key: "chat", label: "Email Notifications", desc: "Delivery of updates to your inbox." },
    {
      key: "mentions",
      label: "Push Notifications",
      desc: "Real-time browser and mobile push alerts.",
    },
    {
      key: "taskAssigned",
      label: "Task Assignment Alerts",
      desc: "When a task is assigned to you.",
    },
    { key: "deadlines", label: "Deadline Reminders", desc: "Before a task is due." },
    {
      key: "mentions2",
      label: "Comment Mentions",
      desc: "When someone @mentions you.",
      altKey: "mentions" as const,
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[900px] mx-auto space-y-5">
      <p className="text-sm text-muted-foreground">
        Your personal information, appearance, and account preferences.
      </p>

      {/* Profile Summary */}
      <section className="rounded-[18px] border bg-card p-6">
        <div className="flex flex-wrap items-start gap-6">
          <Avatar className="h-20 w-20 border">
            <AvatarFallback className="text-lg bg-foreground text-background">
              {initialsOf(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="text-lg font-semibold">{user.name}</div>
            <div className="text-sm text-muted-foreground">{user.email}</div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
              <InfoLine icon={IdCard} label="Employee ID" value={user.id.toUpperCase()} />
              <InfoLine icon={Building2} label="Organization" value="Acme Corporation" />
              <InfoLine icon={Mail} label="Official Email" value={user.email} />
              <InfoLine icon={Phone} label="Phone" value="+1 (415) 555-0148" />
              <InfoLine icon={MapPin} label="Location" value="Ashokanagar, Bengaluru" />
            </div>
          </div>
        </div>
      </section>

      {/* Theme */}
      <section className="rounded-[18px] border bg-card p-6">
        <h2 className="text-sm font-semibold">Theme</h2>
        <p className="text-sm text-muted-foreground">Customize how TaskHub looks.</p>
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {themes.map((t) => {
            const active = state.theme === t.value;
            return (
              <button
                key={t.value}
                onClick={() => setTheme(t.value)}
                className={cn(
                  "rounded-xl border p-4 text-left transition-colors relative",
                  active ? "border-foreground bg-card" : "hover:bg-muted/40",
                )}
              >
                <div className="h-8 w-8 rounded-lg border grid place-items-center mb-3">
                  <t.icon className="h-4 w-4" />
                </div>
                <div className="text-sm font-medium">{t.label}</div>
                <div className="text-xs text-muted-foreground">{t.desc}</div>
                {active && <Check className="h-4 w-4 absolute top-3 right-3" />}
              </button>
            );
          })}
        </div>
        <div className="mt-4 text-xs text-muted-foreground">
          Current appearance:{" "}
          <span className="font-semibold text-foreground capitalize">{state.theme}</span>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="rounded-[18px] border bg-card p-6">
        <h2 className="text-sm font-semibold">Notification Preferences</h2>
        <p className="text-sm text-muted-foreground">Choose what you want to be notified about.</p>
        <div className="mt-4 divide-y">
          {notifRows.map((row) => {
            const key = (row as any).altKey ?? row.key;
            const checked = (state.notifPrefs as any)[key] ?? true;
            return (
              <div key={row.key} className="flex items-center justify-between py-4">
                <div>
                  <div className="text-sm font-medium">{row.label}</div>
                  <div className="text-xs text-muted-foreground">{row.desc}</div>
                </div>
                <Switch
                  checked={checked}
                  onCheckedChange={(v) => setNotifPrefs({ ...state.notifPrefs, [key]: v } as any)}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Account Information */}
      <section className="rounded-[18px] border bg-card p-6">
        <h2 className="text-sm font-semibold">Account Information</h2>
        <p className="text-sm text-muted-foreground">Details about your TaskHub account.</p>
        <div className="mt-4 divide-y">
          {[
            { label: "Organization", value: "Acme Corporation" },
            { label: "Workspace", value: "Acme · Product" },
            { label: "Application Version", value: "TaskHub v1.0.0 · Enterprise" },
            { label: "Last Login", value: "Today at 09:12 AM" },
            {
              label: "Current Theme",
              value: `${state.theme[0].toUpperCase()}${state.theme.slice(1)} (${state.theme})`,
            },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between py-3 text-sm">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="font-medium">{row.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Sign out */}
      <section className="rounded-[18px] border bg-card p-6 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">Sign out</h2>
          <p className="text-sm text-muted-foreground">
            End your session and return to the login screen.
          </p>
        </div>
        <Button
          variant="default"
          className="rounded-xl"
          onClick={() => {
            logout();
            navigate({ to: "/" });
          }}
        >
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </section>
    </div>
  );
}

function InfoLine({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="font-medium truncate ml-auto">{value}</span>
    </div>
  );
}
