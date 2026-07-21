import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Cache preloaded route data briefly so navigations feel instant.
    defaultPreloadStaleTime: 30_000,
    // Preload on hover/focus AND as links enter the viewport.
    defaultPreload: "viewport",
    defaultPreloadDelay: 0,
    defaultPendingMs: 0,
    defaultPendingMinMs: 0,
  });

  return router;
};
