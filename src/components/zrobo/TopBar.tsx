import { Flame, Gem, LogIn, Search, Menu, X, Sparkles, Info } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useProgress } from "@/lib/progress";
import { useEffect, useRef, useState } from "react";
import zroboLogo from "@/assets/zrobo-logo.jpeg";
import { NAV_ITEMS } from "./navItems";

export function TopBar({
  customTitle,
  customCategory,
}: {
  customTitle?: string;
  customCategory?: string;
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
      <header className="sticky top-0 z-50 h-16 w-full border-b border-white/[0.07] bg-[#030610]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-full w-full max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
          {/* Left: Brand Identity */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-slate-900/80 text-slate-300 hover:border-cyan-500/40 hover:text-white transition-all"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link to="/" className="group flex items-center gap-3">
              <div className="relative">
                <img
                  src={zroboLogo}
                  alt="ZRobo"
                  className="h-9 w-9 rounded-xl object-cover border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.4)] group-hover:shadow-[0_0_22px_rgba(0,240,255,0.6)] transition-all duration-300"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#030610] animate-pulse" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-lg font-bold tracking-wider text-white">
                    ZROBO
                  </span>
                  <span className="rounded bg-cyan-950/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-400 border border-cyan-500/30">
                    OS
                  </span>
                </div>
                <span className="hidden sm:block text-[11px] font-mono text-slate-400 tracking-tight">
                  Robotics Engineering & Simulation
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Navigation Links with Micro-Icons */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {NAV_ITEMS.map((item) => {
              const active =
                item.to === "/"
                  ? pathname === "/"
                  : pathname === item.to || pathname.startsWith(`${item.to}/`);
              const Icon = item.icon;

              if (item.isPill) {
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold transition-all duration-200 border ${
                      active
                        ? "border-cyan-400 bg-cyan-950/60 text-cyan-200 shadow-[0_0_16px_rgba(6,182,212,0.35)]"
                        : "border-cyan-500/40 bg-cyan-950/30 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-900/40 hover:text-white shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                    }`}
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                    active
                      ? "bg-white/[0.08] text-cyan-400 font-semibold border border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                      : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? "text-cyan-400" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Global Controls & Telemetry */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* About the website CTA */}
            <Link
              to="/about"
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                pathname === "/about"
                  ? "border-cyan-400 bg-cyan-950/70 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.35)]"
                  : "border-cyan-500/30 bg-cyan-950/30 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-900/40 hover:text-white shadow-[0_0_10px_rgba(6,182,212,0.15)]"
              }`}
              title="About the website, learning guide, and the developer"
            >
              <Info className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <span className="hidden sm:inline">About the website</span>
              <span className="sm:hidden">About</span>
            </Link>

            {/* Telemetry Stat Pills */}
            <AnimatedStat icon={<Flame className="h-3.5 w-3.5" />} value={streak} type="amber" label="Streak" />
            <AnimatedStat icon={<Gem className="h-3.5 w-3.5" />} value={gems} type="cyan" label="XP Gems" />

            {/* Auth / Profile CTA */}
            {userId ? (
              <Link
                to="/me"
                className="flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-slate-900/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                title="Open User Panel & Profile Settings"
              >
                {profileAvatar ? (
                  <img
                    src={profileAvatar}
                    alt={profileName}
                    className="h-5 w-5 rounded-full object-cover border border-cyan-400/60"
                  />
                ) : (
                  <div className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-[10px] font-extrabold text-[#030610]">
                    {profileName ? profileName[0].toUpperCase() : "U"}
                  </div>
                )}
                <span className="hidden sm:inline max-w-[100px] truncate">{profileName || "User Panel"}</span>
              </Link>
            ) : (
              <Link
                to="/auth"
                className="btn-neon-primary flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>User Sign In</span>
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
                  className="h-8 w-8 rounded-lg object-cover border border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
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
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                      active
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
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                  pathname === "/about"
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
}: {
  icon: React.ReactNode;
  value: number;
  type: "amber" | "cyan";
  label: string;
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
      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold font-mono border transition-all ${
        isAmber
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
