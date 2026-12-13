import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import ZRoboConnectApp from "@/features/zrobo-connect/App";

export const Route = createFileRoute("/connect")({
  head: () => ({ meta: [{ title: "ZRobo Connect — Global Robotics Community" }] }),
  component: ConnectRoutePage,
});

function ConnectRoutePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <AppShell>
      {mounted ? (
        <div className="px-2 py-2 sm:px-4 sm:py-4">
          <ZRoboConnectApp />
        </div>
      ) : (
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
          Loading ZRobo Connect...
        </div>
      )}
    </AppShell>
  );
}
