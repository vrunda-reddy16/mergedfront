import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import logoUrl from "../assets/taskhub-logo.png";
import { CheckSquare, ArrowRight, Users, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const { login } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    const result = login(email, password);
    if (!result.ok) {
      setError(
        result.reason === "wrong-password"
          ? "Incorrect password. Please try again."
          : "No account found with that email.",
      );
      return;
    }
    setError(null);
    if (result.employee.role === "admin") {
      navigate({ to: "/admin" });
    } else {
      navigate({ to: "/gate" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="flex items-center justify-between px-8 lg:px-16 pt-8">
        <div className="flex items-center gap-2.5">
          <img src={logoUrl} alt="TaskHub logo" className="h-9 w-9 rounded-full object-cover" />
          <span className="text-lg font-semibold tracking-tight">TaskHub</span>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              About
            </button>
          </DialogTrigger>
          <DialogContent className="rounded-[22px]">
            <DialogHeader>
              <DialogTitle>About TaskHub</DialogTitle>
              <DialogDescription>
                TaskHub is a minimal enterprise task management platform built for focused teams.
                Track work, coordinate with your team, and stay accountable — without the noise.
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </header>

      <div className="flex-1 grid lg:grid-cols-2 gap-12 px-8 lg:px-16 py-16 lg:py-24 items-center max-w-7xl w-full mx-auto">
        <div className="max-w-xl">
          <h1 className="text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.05]">
            Organize work.
            <br />
            Ship faster.
          </h1>
          <p className="mt-6 text-base text-muted-foreground leading-relaxed max-w-md">
            One focused workspace for your tasks, your team, and your progress.
          </p>
          <ul className="mt-10 space-y-6">
            {[
              {
                icon: CheckSquare,
                title: "Simple tasks",
                desc: "Capture, prioritize, and finish work without the clutter.",
              },
              {
                icon: Users,
                title: "Team collaboration",
                desc: "Share boards, assign owners, and stay aligned.",
              },
              {
                icon: LineChart,
                title: "Progress tracking",
                desc: "See what shipped this week — at a glance.",
              },
            ].map((f) => (
              <li key={f.title} className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-muted grid place-items-center shrink-0">
                  <f.icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{f.title}</div>
                  <div className="text-sm text-muted-foreground mt-0.5">{f.desc}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex justify-center lg:justify-end">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Welcome back. Enter your details to continue.
              </p>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl h-11"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-xl h-11"
                  required
                />
              </div>
              {error && (
                <p className="text-sm font-medium text-destructive" role="alert">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full h-11 rounded-xl">
                Sign in <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </form>
            <p className="mt-6 text-xs text-muted-foreground text-center">
              Internal enterprise workspace. Access is managed by your administrator.
            </p>
          </div>
        </div>
      </div>

      <footer className="px-8 lg:px-16 pb-8 text-xs text-muted-foreground">
        © {new Date().getFullYear()} TaskHub
      </footer>
    </div>
  );
}
