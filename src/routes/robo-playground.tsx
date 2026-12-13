import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/zrobo/AppShell";

const LazyRoboPlayground = lazy(() =>
  import("@/features/robo-playground").then((m) => ({
    default: m.RoboPlaygroundPage,
  }))
);

export const Route = createFileRoute("/robo-playground")({
  head: () => ({
    meta: [
      { title: "Robo Playground — 3D Robotics Simulation | ZRobo OS" },
      {
        name: "description",
        content:
          "Browser-based 3D differential-drive robotics playground with ultrasonic sensor simulation and missions.",
      },
    ],
  }),
  component: RoboPlaygroundRoute,
});

function RoboPlaygroundRoute() {
  return (
    <AppShell
      customTitle="Robo Playground"
      customCategory="3D Simulation Lab"
      activeTab="robo-playground"
      fullBleed
    >
      <Suspense
        fallback={
          <div className="flex h-[calc(100vh-4.5rem)] items-center justify-center bg-[#0a0e17] text-sm font-mono text-slate-300">
            Loading 3D Robotics Playground...
          </div>
        }
      >
        <LazyRoboPlayground />
      </Suspense>
    </AppShell>
  );
}
