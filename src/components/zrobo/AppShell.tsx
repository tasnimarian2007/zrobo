import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useProgress } from "@/lib/progress";
import { TopBar } from "./TopBar";
import { SidebarNav } from "./SidebarNav";
import { BottomNav } from "./BottomNav";

interface AppShellProps {
  children: React.ReactNode;
  customTitle?: string;
  customCategory?: string;
  hideTopBar?: boolean;
  hideBottomNav?: boolean;
  activeTab?: string;
  lightTheme?: boolean;
  onToggleTheme?: () => void;
  fullBleed?: boolean;
}

export function AppShell({
  children,
  customTitle,
  customCategory,
  hideTopBar = false,
  hideBottomNav = false,
  lightTheme = false,
  onToggleTheme,
  fullBleed = false,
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
    <div
      className={`relative min-h-screen w-full font-sans transition-colors duration-300 ${lightTheme
        ? "bg-gradient-to-b from-[#F5F8FF] via-[#FFFFFF] to-[#EEF4FF] text-slate-900"
        : "text-foreground bg-[#030610]"
        }`}
    >
      {/* ── Background Layer ── */}
      {lightTheme ? (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute -top-32 right-[-10%] h-[700px] w-[700px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 65%)",
              filter: "blur(60px)",
            }}
          />
          <div
            className="absolute bottom-[-10%] left-[-5%] h-[500px] w-[600px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(96,165,250,0.08) 0%, transparent 70%)",
              filter: "blur(60px)",
            }}
          />
        </div>
      ) : (
        <div
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-cyber-grid"
          aria-hidden="true"
        >
          {/* Ambient Top Glow Spotlight (pure radial gradient, no GPU blur pass) */}
          <div
            className="absolute -top-1/4 left-1/2 -translate-x-1/2 h-[750px] w-[1100px] rounded-full"
            style={{
              background: "radial-gradient(ellipse at center, rgba(0,240,255,0.06) 0%, rgba(59,130,246,0.03) 40%, transparent 70%)",
            }}
          />

          {/* Ambient Bottom Right Glow */}
          <div
            className="absolute -bottom-20 -right-20 h-[600px] w-[700px] rounded-full"
            style={{
              background: "radial-gradient(ellipse at center, rgba(139,92,246,0.05) 0%, transparent 65%)",
            }}
          />

          {/* HUD Corner Tech Accents */}
          <div className="absolute top-20 left-6 w-8 h-8 border-l border-t border-cyan-500/20" />
          <div className="absolute top-20 right-6 w-8 h-8 border-r border-t border-cyan-500/20" />
          <div className="absolute bottom-6 left-6 w-8 h-8 border-l border-b border-cyan-500/20" />
          <div className="absolute bottom-6 right-6 w-8 h-8 border-r border-b border-cyan-500/20" />
        </div>
      )}

      {/* ── Main Content Container ── */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-cyan-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950 focus:shadow-lg focus:outline-none"
        >
          Skip to main content
        </a>
        {!hideTopBar && (
          <TopBar
            customTitle={customTitle}
            customCategory={customCategory}
            lightTheme={lightTheme}
            onToggleTheme={onToggleTheme}
          />
        )}

        <div className="flex flex-1 min-w-0">
          {!hideTopBar && <SidebarNav lightTheme={lightTheme} />}

          <main
            id="main-content"
            tabIndex={-1}
            className={`flex-1 min-w-0 w-full focus:outline-none ${
              fullBleed
                ? "p-0"
                : `px-4 sm:px-6 lg:px-8 pt-6 lg:py-8 ${hideBottomNav ? "pb-6" : "pb-24 md:pb-8"}`
            }`}
          >
            <div className={`w-full page-enter ${fullBleed ? "" : "max-w-screen-2xl mx-auto"}`}>
              {children}
            </div>
          </main>
        </div>

        {!hideBottomNav && <BottomNav />}
      </div>
    </div>
  );
}
