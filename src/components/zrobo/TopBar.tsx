import { Flame, Gem, LogIn, Search, Menu, X, Sparkles, Info, BookOpen, Sun, Moon } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useProgress } from "@/lib/progress";
import { useEffect, useRef, useState } from "react";
import zroboLogo from "@/assets/zrobo-logo.jpeg";
import { NAV_ITEMS } from "./navItems";

export function TopBar({
  customTitle,
  customCategory,
  lightTheme = false,
  onToggleTheme,
}: {
  customTitle?: string;
  customCategory?: string;
  lightTheme?: boolean;
  onToggleTheme?: () => void;
}) {
  const { gems, streak, userId } = useProgress();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [profileName, setProfileName] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("zrobo:profile_name") || "User Panel";
    }
    return "User Panel";
  });
  const [profileAvatar, setProfileAvatar] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("zrobo:profile_avatar") || "";
    }
    return "";
  });

  useEffect(() => {
    const syncProfile = () => {
      if (typeof window !== "undefined") {
        setProfileName(localStorage.getItem("zrobo:profile_name") || "User Panel");
        setProfileAvatar(localStorage.getItem("zrobo:profile_avatar") || "");
      }
    };
    window.addEventListener("zrobo:profile_updated", syncProfile);
    return () => window.removeEventListener("zrobo:profile_updated", syncProfile);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-50 h-16 w-full border-b backdrop-blur-xl transition-colors duration-300 ${lightTheme
            ? "border-slate-200/80 bg-white/90 text-slate-800 shadow-[0_2px_20px_rgba(15,23,42,0.04)]"
            : "border-white/[0.07] bg-[#030610]/80"
          }`}
      >
        <div className="mx-auto flex h-full w-full max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
          {/* Left: Brand Identity */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className={`lg:hidden grid h-9 w-9 place-items-center rounded-lg border transition-all ${lightTheme
                  ? "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 hover:text-blue-600"
                  : "border-white/10 bg-slate-900/80 text-slate-300 hover:border-cyan-500/40 hover:text-white"
                }`}
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link to="/" className="group flex items-center gap-3">
              <div className="relative">
                <img
                  src={zroboLogo}
                  alt="ZRobo"
                  className={`h-9 w-auto rounded-lg object-contain bg-white px-1.5 py-0.5 border transition-all duration-300 ${lightTheme
                      ? "border-blue-500/40 shadow-[0_2px_10px_rgba(37,99,235,0.2)]"
                      : "border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.4)] group-hover:shadow-[0_0_22px_rgba(0,240,255,0.6)]"
                    }`}
                />
                <span
                  className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 animate-pulse ${lightTheme ? "ring-white" : "ring-[#030610]"
                    }`}
                />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`font-display text-lg font-bold tracking-wider ${lightTheme ? "text-slate-900" : "text-white"
                      }`}
                  >
                    ZROBO
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold border ${lightTheme
                        ? "bg-blue-50 text-blue-600 border-blue-200"
                        : "bg-cyan-950/80 text-cyan-400 border-cyan-500/30"
                      }`}
                  >
                    OS
                  </span>
                </div>
                <span
                  className={`hidden sm:block text-[11px] font-mono tracking-tight ${lightTheme ? "text-slate-500" : "text-slate-400"
                    }`}
                >
                  Robotics Engineering & Simulation
                </span>
              </div>
            </Link>
          </div>

          {/* Right: Global Controls & Telemetry (About + User Panel stay at top) */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Optional Light/Dark Theme Switcher */}
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className={`grid h-8 w-8 place-items-center rounded-full border transition-all ${lightTheme
                    ? "border-slate-200 bg-slate-100/80 text-amber-500 hover:bg-slate-200/80"
                    : "border-white/10 bg-slate-900/80 text-cyan-300 hover:border-cyan-400"
                  }`}
                title={lightTheme ? "Switch to Dark Cyber Mode" : "Switch to Light Mode"}
                aria-label="Toggle theme"
              >
                {lightTheme ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            )}

            {/* Technical Docs CTA */}
            <Link
              to="/docs"
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 ${lightTheme
                  ? pathname === "/docs"
                    ? "border-blue-400 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:text-blue-600"
                  : pathname === "/docs"
                    ? "border-cyan-400 bg-cyan-950/70 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.35)]"
                    : "border-cyan-500/30 bg-cyan-950/30 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-900/40 hover:text-white shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                }`}
              title="Technical Whitepaper & Architecture Docs"
            >
              <BookOpen className={`h-3.5 w-3.5 shrink-0 ${lightTheme ? "text-blue-600" : "text-cyan-400"}`} />
              <span className="hidden md:inline">Docs</span>
            </Link>

            {/* About the website CTA */}
            <Link
              to="/about"
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 ${lightTheme
                  ? pathname === "/about"
                    ? "border-blue-400 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:text-blue-600"
                  : pathname === "/about"
                    ? "border-cyan-400 bg-cyan-950/70 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.35)]"
                    : "border-cyan-500/30 bg-cyan-950/30 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-900/40 hover:text-white shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                }`}
              title="About the website, learning guide, and the developer"
            >
              <Info className={`h-3.5 w-3.5 shrink-0 ${lightTheme ? "text-blue-600" : "text-cyan-400"}`} />
              <span className="hidden sm:inline">About the website</span>
              <span className="sm:hidden">About</span>
            </Link>

            {/* Telemetry Stat Pills */}
            <AnimatedStat icon={<Flame className="h-3.5 w-3.5" />} value={streak} type="amber" label="Streak" lightTheme={lightTheme} />
            <AnimatedStat icon={<Gem className="h-3.5 w-3.5" />} value={gems} type="cyan" label="XP Gems" lightTheme={lightTheme} />

            {/* Auth / Profile CTA */}
            {userId ? (
              <Link
                to="/me"
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all ${lightTheme
                    ? "border-slate-200 bg-white text-slate-800 hover:border-blue-400 shadow-sm"
                    : "border-cyan-500/30 bg-slate-900/80 text-slate-200 hover:border-cyan-400 hover:text-white shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                  }`}
                title="Open User Panel & Profile Settings"
              >
                {profileAvatar ? (
                  <img
                    src={profileAvatar}
                    alt={profileName}
                    className={`h-5 w-5 rounded-full object-cover border ${lightTheme ? "border-blue-400" : "border-cyan-400/60"
                      }`}
                  />
                ) : (
                  <div
                    className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-extrabold ${lightTheme
                        ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white"
                        : "bg-gradient-to-br from-cyan-400 to-blue-600 text-[#030610]"
                      }`}
                  >
                    {profileName ? profileName[0].toUpperCase() : "U"}
                  </div>
                )}
                <span className="hidden sm:inline max-w-[100px] truncate">{profileName || "User Panel"}</span>
              </Link>
            ) : (
              <Link
                to="/auth"
                className={
                  lightTheme
                    ? "flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-1.5 text-xs font-bold text-white shadow-[0_4px_14px_rgba(37,99,235,0.35)] hover:brightness-110 transition-all"
                    : "btn-neon-primary flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold"
                }
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Get Started</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-80 max-w-[85%] h-full flex flex-col z-10 bg-[#060B19] border-r border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <img
                  src={zroboLogo}
                  alt="ZRobo"
                  className="h-8 w-auto rounded-lg object-contain bg-white px-1.5 py-0.5 border border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
                />
                <div>
                  <div className="font-display text-sm font-bold tracking-wider text-white">
                    ZROBO <span className="text-cyan-400">OS</span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400">Command Center</div>
                </div>
              </div>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-cyan-500/40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Nav list */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.to === "/"
                    ? pathname === "/"
                    : pathname === item.to || pathname.startsWith(`${item.to}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${active
                        ? "bg-cyan-950/50 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-white border border-transparent"
                      }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? "text-cyan-400" : "text-slate-400"}`} />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto text-[9px] font-mono px-2 py-0.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 text-cyan-300">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              <Link
                to="/about"
                onClick={() => setMobileDrawerOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${pathname === "/about"
                    ? "bg-cyan-950/50 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-white border border-transparent"
                  }`}
              >
                <Info className="h-4 w-4 shrink-0 text-cyan-400" />
                <span>About the website</span>
                <span className="ml-auto text-[9px] font-mono px-2 py-0.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 text-cyan-300">
                  Dev
                </span>
              </Link>
            </nav>

            {/* Footer Telemetry */}
            <div className="p-4 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                System Online
              </span>
              <span className="text-cyan-400 font-bold">ZROBO v3.0</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AnimatedStat({
  icon,
  value,
  type,
  label,
  lightTheme = false,
}: {
  icon: React.ReactNode;
  value: number;
  type: "amber" | "cyan";
  label: string;
  lightTheme?: boolean;
}) {
  const [display, setDisplay] = useState(0);
  const prevRef = useRef(0);

  useEffect(() => {
    const from = prevRef.current;
    const to = value;
    if (from === to) {
      setDisplay(to);
      return;
    }
    const steps = Math.min(Math.abs(to - from), 20);
    const stepTime = 400 / Math.max(steps, 1);
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const progress = step / steps;
      setDisplay(Math.round(from + (to - from) * progress));
      if (step >= steps) {
        clearInterval(interval);
        setDisplay(to);
        prevRef.current = to;
      }
    }, stepTime);
    return () => clearInterval(interval);
  }, [value]);

  const isAmber = type === "amber";

  return (
    <div
      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold font-mono border transition-all ${lightTheme
          ? isAmber
            ? "border-amber-200 bg-amber-50 text-amber-700"
            : "border-blue-200 bg-blue-50 text-blue-700"
          : isAmber
            ? "border-amber-500/30 bg-amber-950/30 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.15)]"
            : "border-cyan-500/30 bg-cyan-950/30 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.15)]"
        }`}
      title={`${label}: ${display}`}
    >
      {icon}
      <span className="min-w-[1.2em] text-center">{display}</span>
    </div>
  );
}
