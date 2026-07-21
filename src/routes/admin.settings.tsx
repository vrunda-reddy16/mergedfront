import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Sun, Moon, ShieldCheck, Smartphone, Lock, Fingerprint, Monitor } from "lucide-react";
import { PageShell } from "@/components/admin/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/settings")({
  component: SettingsPage,
});

type Toggle = { id: string; icon: React.ElementType; title: string; desc: string; value: boolean };

function ToggleRow({ item, onChange }: { item: Toggle; onChange: (v: boolean) => void }) {
  const Icon = item.icon;
  return (
    <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0 [&:not(:last-child)]:border-b border-border">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm font-semibold">{item.title}</div>
          <div className="text-xs text-muted-foreground">{item.desc}</div>
        </div>
      </div>
      <Switch checked={item.value} onCheckedChange={onChange} />
    </div>
  );
}

function SettingsPage() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);

  // Read stored theme once on mount. Keep as null until read so we don't
  // clobber the pre-hydration <script> that already applied the class.
  useEffect(() => {
    let stored: "light" | "dark" | null = null;
    try {
      const v = localStorage.getItem("theme");
      if (v === "light" || v === "dark") stored = v;
    } catch {}
    if (stored) {
      setTheme(stored);
    } else {
      setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    }
  }, []);

  useEffect(() => {
    if (theme === null) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("theme", theme);
    } catch {}
  }, [theme]);

  const [prefs, setPrefs] = useState<Toggle[]>([
    {
      id: "digest",
      icon: Monitor,
      title: "Weekly digest email",
      desc: "Send an org-wide summary every Monday.",
      value: true,
    },
    {
      id: "workhours",
      icon: Monitor,
      title: "Enforce work-hours only notifications",
      desc: "Skip alerts between 8pm–8am local.",
      value: false,
    },
  ]);
  const [auth, setAuth] = useState<Toggle[]>([
    {
      id: "2fa",
      icon: ShieldCheck,
      title: "Two-factor authentication",
      desc: "Require 2FA for all admin accounts.",
      value: true,
    },
    {
      id: "device",
      icon: Smartphone,
      title: "Device verification",
      desc: "Prompt when signing in from a new device.",
      value: true,
    },
    {
      id: "sso",
      icon: Lock,
      title: "SSO enforcement",
      desc: "Force SAML SSO for the acme.com domain.",
      value: false,
    },
    {
      id: "passkey",
      icon: Fingerprint,
      title: "Passkey sign-in",
      desc: "Allow WebAuthn passkeys.",
      value: false,
    },
  ]);

  const sessions = [
    { device: "MacBook Pro · Chrome", meta: "Bengaluru, IN · 10.24.1.1", active: true },
    { device: "iPhone 15 · Safari", meta: "Bengaluru, IN · 10.24.1.9", active: false },
  ];

  const setPref = (id: string, v: boolean) =>
    setPrefs((p) => p.map((x) => (x.id === id ? { ...x, value: v } : x)));
  const setAuthT = (id: string, v: boolean) =>
    setAuth((p) => p.map((x) => (x.id === id ? { ...x, value: v } : x)));

  return (
    <PageShell
      title="Settings & Security"
      description="Organization configuration, authentication and session policies."
    >
      <div className="mx-auto grid w-full max-w-4xl gap-6">
        {/* Theme */}
        <Card className="rounded-[18px] border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Theme</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { id: "light" as const, icon: Sun, title: "Light", desc: "Bright interface" },
                { id: "dark" as const, icon: Moon, title: "Dark", desc: "Dim interface" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-[14px] border p-4 text-left transition",
                    theme === t.id
                      ? "border-foreground bg-muted/60"
                      : "border-border hover:bg-accent/40",
                  )}
                >
                  <t.icon className="h-5 w-5" />
                  <div>
                    <div className="text-sm font-semibold">{t.title}</div>
                    <div className="text-xs text-muted-foreground">{t.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Authentication policies */}
        <Card className="rounded-[18px] border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Authentication policies</CardTitle>
          </CardHeader>
          <CardContent>
            {auth.map((item) => (
              <ToggleRow key={item.id} item={item} onChange={(v) => setAuthT(item.id, v)} />
            ))}
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="rounded-[18px] border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Preferences</CardTitle>
          </CardHeader>
          <CardContent>
            {prefs.map((item) => (
              <ToggleRow key={item.id} item={item} onChange={(v) => setPref(item.id, v)} />
            ))}
          </CardContent>
        </Card>

        {/* Active sessions */}
        <Card className="rounded-[18px] border-border">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base font-semibold">Active sessions</CardTitle>
            <Button
              variant="outline"
              className="rounded-[12px]"
              onClick={() => toast.success("All sessions revoked")}
            >
              Revoke all
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {sessions.map((s) => (
              <div
                key={s.device}
                className="flex items-center justify-between rounded-[14px] border border-border px-4 py-3"
              >
                <div>
                  <div className="text-sm font-semibold">{s.device}</div>
                  <div className="text-xs text-muted-foreground">{s.meta}</div>
                </div>
                <div className="flex items-center gap-3">
                  {s.active && (
                    <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      Active now
                    </span>
                  )}
                  <button
                    className="text-sm font-medium hover:underline"
                    onClick={() => toast.success("Signed out")}
                  >
                    Sign out
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button variant="outline" className="rounded-[12px]">
            Cancel
          </Button>
          <Button className="rounded-[12px]" onClick={() => toast.success("Changes saved")}>
            Save changes
          </Button>
        </div>
      </div>
    </PageShell>
  );
}
