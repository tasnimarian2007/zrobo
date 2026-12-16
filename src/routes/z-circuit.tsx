import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";

const LazyZCircuitStudioApp = lazy(() => import("@/features/z-circuit/ZCircuitStudioApp"));

export const Route = createFileRoute("/z-circuit")({
  head: () => ({ meta: [{ title: "Z Circuit Simulation — ZRobo" }] }),
  component: ZCircuitRoutePage,
});

function ZCircuitRoutePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fallback = (
    <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
      Loading Z Circuit Simulation...
    </div>
  );

  return (
    <AppShell>
      {mounted ? (
        <Suspense fallback={fallback}>
          <div className="px-2 py-2 sm:px-3 sm:py-3">
            <LazyZCircuitStudioApp />
          </div>
        </Suspense>
      ) : (
        fallback
      )}
    </AppShell>
  );
}
