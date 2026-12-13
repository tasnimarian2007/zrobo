import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { GridBackground } from "@/components/zrobo/GridBackground";
import { PageTransition } from "@/components/zrobo/PageTransition";
import { ZRoboIntroPopup, triggerZRoboIntroAfterAuth } from "@/components/zrobo/ZRoboIntroPopup";
import { supabase } from "@/integrations/supabase/client";
import { recordActiveTime } from "@/lib/telemetry";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ZRobo — Learn Robotics in 3D" },
      {
        name: "description",
        content:
          "Interactive robotics learning with 3D simulations, circuit playground, debugging tools, and AI tutor.",
      },
      { name: "author", content: "ZRobo" },
      { property: "og:title", content: "ZRobo — Learn Robotics in 3D" },
      {
        property: "og:description",
        content:
          "Interactive robotics learning with 3D simulations, circuit playground, and AI tutor.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthListener />
      <TelemetryTracker />
      <ZRoboIntroPopup />
      <GridBackground />
      <PageTransition>
        <Outlet />
      </PageTransition>
      <Toaster theme="dark" position="top-center" />
    </QueryClientProvider>
  );
}

function AuthListener() {
  const router = useRouter();
  const qc = useQueryClient();
  useEffect(() => {
    try {
      const { data } = supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_IN") {
          triggerZRoboIntroAfterAuth();
          router.invalidate();
          qc.invalidateQueries();
        } else if (event === "SIGNED_OUT") {
          router.invalidate();
          qc.invalidateQueries();
        }
      });
      return () => data?.subscription?.unsubscribe?.();
    } catch {
      // Safe fallback if auth provider is offline
      return () => {};
    }
  }, [router, qc]);
  return null;
}

function TelemetryTracker() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    recordActiveTime(window.location.pathname, 1);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        recordActiveTime(window.location.pathname, 10);
      }
    }, 10000);

    return () => window.clearInterval(interval);
  }, []);

  return null;
}
