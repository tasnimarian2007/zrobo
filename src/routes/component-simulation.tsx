import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";

const LazyComponentSimulationApp = lazy(() => import("@/features/component-simulation/App"));

export const Route = createFileRoute("/component-simulation")({
  head: () => ({ meta: [{ title: "Component Simulation — ZRobo" }] }),
  component: ComponentSimulationRoutePage,
});

function ComponentSimulationRoutePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fallback = (
    <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
      Loading Component Simulation...
    </div>
  );

  return (
    <AppShell>
      {mounted ? (
        <Suspense fallback={fallback}>
          <div className="px-2 py-2 sm:px-3 sm:py-3">
            <LazyComponentSimulationApp />
          </div>
        </Suspense>
      ) : (
        fallback
      )}
    </AppShell>
  );
}
