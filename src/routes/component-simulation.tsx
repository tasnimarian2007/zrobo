import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import ComponentSimulationApp from "@/features/component-simulation/App";

export const Route = createFileRoute("/component-simulation")({
  head: () => ({ meta: [{ title: "Component Simulation — ZRobo" }] }),
  component: ComponentSimulationRoutePage,
});

function ComponentSimulationRoutePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <AppShell>
      {mounted ? (
        <div className="px-2 py-2 sm:px-3 sm:py-3">
          <ComponentSimulationApp />
        </div>
      ) : (
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
          Loading Component Simulation...
        </div>
      )}
    </AppShell>
  );
}
