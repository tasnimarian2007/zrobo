import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import ZCircuitStudioApp from "@/features/z-circuit/ZCircuitStudioApp";

export const Route = createFileRoute("/z-circuit")({
  head: () => ({ meta: [{ title: "Z Circuit Simulation — ZRobo" }] }),
  component: ZCircuitRoutePage,
});

function ZCircuitRoutePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <AppShell>
      {mounted ? (
        <div className="px-2 py-2 sm:px-3 sm:py-3">
          <ZCircuitStudioApp />
        </div>
      ) : (
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
          Loading Z Circuit Simulation...
        </div>
      )}
    </AppShell>
  );
}
