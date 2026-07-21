import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { AppLayout } from "@/components/app-layout";
import { useStore } from "@/lib/store";
import { ShortcutsProvider } from "@/components/shortcuts";

export const Route = createFileRoute("/_app")({
  component: AppShell,
});

function AppShell() {
  const { state, ready, currentUser } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!ready) return;
    if (!state.currentUserId) navigate({ to: "/" });
    else if (currentUser()?.role === "admin") navigate({ to: "/admin" });
    else if (!state.clockedInAt) navigate({ to: "/gate" });
  }, [ready, state.currentUserId, state.clockedInAt, navigate, currentUser]);

  if (!ready || !state.currentUserId || !state.clockedInAt || currentUser()?.role === "admin")
    return null;

  return (
    <AppLayout>
      <Outlet />
      <ShortcutsProvider />
    </AppLayout>
  );
}
