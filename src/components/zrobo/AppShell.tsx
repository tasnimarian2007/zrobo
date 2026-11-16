import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useProgress } from "@/lib/progress";
import { TopBar } from "./TopBar";
import { BottomNav } from "./BottomNav";

interface AppShellProps {
  children: React.ReactNode;
  customTitle?: string;
  customCategory?: string;
  hideTopBar?: boolean;
  hideBottomNav?: boolean;
  activeTab?: string;
}

export function AppShell({
  children,
  customTitle,
  customCategory,
  hideTopBar = false,
  hideBottomNav = false,
}: AppShellProps) {
  const { userId, authReady } = useProgress();
  const navigate = useNavigate();

  useEffect(() => {
    if (authReady && !userId) {
      const isGuest =
        typeof window !== "undefined" &&
        sessionStorage.getItem("zrobo:guest_session") === "true";
      if (!isGuest) {
        navigate({ to: "/auth" });
      }
    }
  }, [authReady, userId, navigate]);
  return (
    <div className="relative min-h-screen w-full text-foreground font-sans bg-[#030610]">
      {/* ── Abyssal Cyber-Engineering Background ── */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-cyber-grid"
        aria-hidden="true"
      >
        {/* Ambient Top Glow Spotlight */}
        <div
          className="absolute -top-1/4 left-1/2 -translate-x-1/2 h-[750px] w-[1100px] rounded-full"
          style={{
            background: "radial-gradient(ellipse at center, rgba(0,240,255,0.08) 0%, rgba(59,130,246,0.04) 40%, transparent 70%)",
            filter: "blur(70px)",
          }}
        />

        {/* Ambient Bottom Right Glow */}
        <div
          className="absolute -bottom-20 -right-20 h-[600px] w-[700px] rounded-full"
          style={{
            background: "radial-gradient(ellipse at center, rgba(139,92,246,0.06) 0%, transparent 65%)",
            filter: "blur(90px)",
          }}
        />

        {/* HUD Corner Tech Accents */}
        <div className="absolute top-20 left-6 w-8 h-8 border-l border-t border-cyan-500/20" />
        <div className="absolute top-20 right-6 w-8 h-8 border-r border-t border-cyan-500/20" />
        <div className="absolute bottom-6 left-6 w-8 h-8 border-l border-b border-cyan-500/20" />
        <div className="absolute bottom-6 right-6 w-8 h-8 border-r border-b border-cyan-500/20" />
      </div>

      {/* ── Main Content Container ── */}
      <div className="relative z-10 flex min-h-screen flex-col">
        {!hideTopBar && (
          <TopBar customTitle={customTitle} customCategory={customCategory} />
        )}

        <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="w-full max-w-screen-2xl mx-auto page-enter">
            {children}
          </div>
        </main>

        {!hideBottomNav && <BottomNav />}
      </div>
    </div>
  );
}
