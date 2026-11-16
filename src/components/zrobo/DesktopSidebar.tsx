import { Link, useRouterState } from "@tanstack/react-router";
import {
  Compass,
  Cpu,
  Layers,
  Box,
  Bot,
  User,
  PanelLeftClose,
  PanelLeft,
  Flame,
  Gem,
  Sparkles,
  ChevronRight,
  Activity,
  Workflow,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import zroboLogo from "@/assets/zrobo-logo.jpeg";
import { useProgress } from "@/lib/progress";

import { NAV_ITEMS } from "./navItems";

const BADGE_STYLES = {
  blue:    "border-blue-400/40 bg-blue-500/10 text-blue-300",
  cyan:    "border-cyan-400/40 bg-cyan-500/10 text-cyan-300",
  emerald: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  amber:   "border-amber-500/40 bg-amber-500/10 text-amber-400",
};

interface DesktopSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeTab?: string;
}

export function DesktopSidebar({ collapsed, onToggleCollapse }: DesktopSidebarProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { streak, gems } = useProgress();

  return (
    <aside
      className={`fixed top-0 left-0 bottom-0 z-40 hidden lg:flex flex-col transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        collapsed ? "w-[72px]" : "w-[220px]"
      }`}
      style={{
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border-subtle)",
        boxShadow: "2px 0 24px rgba(0,0,0,0.4)",
      }}
      aria-label="Primary navigation"
    >
      {/* ── Brand Header ── */}
      <div
        className="flex items-center justify-between p-4 border-b"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <Link to="/" className="flex items-center gap-3 group min-w-0">
          <div className="relative shrink-0">
            <img
              src={zroboLogo}
              alt="ZRobo"
              className="h-9 w-9 rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
              style={{
                border: "1px solid rgba(59,130,246,0.4)",
                boxShadow: "0 0 12px rgba(59,130,246,0.25)",
              }}
            />
            {/* Status indicator */}
            <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{ background: "var(--status-success)" }} />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-[1.5px]"
                style={{ background: "var(--status-success)", borderColor: "var(--bg-secondary)" }} />
            </span>
          </div>

          {!collapsed && (
            <div className="flex flex-col min-w-0 transition-opacity duration-200">
              <span className="text-sm font-extrabold tracking-widest font-display"
                style={{
                  background: "linear-gradient(135deg, #60A5FA, #93C5FD, #BAE6FD)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}>
                ZROBO
              </span>
              <span className="text-[9px] uppercase tracking-[0.22em] font-mono"
                style={{ color: "var(--text-muted)" }}>
                Robotics OS v2.4
              </span>
            </div>
          )}
        </Link>

        <button
          onClick={onToggleCollapse}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="grid h-7 w-7 place-items-center rounded-lg border border-border/80 bg-card/60 text-muted-foreground transition-all duration-150 hover:border-primary/50 hover:text-blue-400 hover:bg-secondary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ml-1 shrink-0"
        >
          {collapsed
            ? <PanelLeft className="h-3.5 w-3.5" />
            : <PanelLeftClose className="h-3.5 w-3.5" />
          }
        </button>
      </div>

      {/* ── System Status ── */}
      {!collapsed ? (
        <div
          className="mx-3 mt-3 px-3 py-2 rounded-xl flex items-center justify-between transition-colors"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <div className="flex items-center gap-2">
            <Activity className="h-3 w-3 animate-pulse" style={{ color: "var(--status-success)" }} />
            <span className="text-[9px] font-mono uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Core Status:
            </span>
          </div>
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
            style={{
              color: "var(--status-success)",
              background: "rgba(52,211,153,0.1)",
              border: "1px solid rgba(52,211,153,0.25)",
            }}>
            Online · 100%
          </span>
        </div>
      ) : (
        <div className="flex justify-center py-3">
          <span className="h-2 w-2 rounded-full ring-4 ring-emerald-500/20"
            style={{
              background: "var(--status-success)",
              boxShadow: "0 0 8px rgba(52,211,153,0.5)",
            }}
            title="Core Online"
          />
        </div>
      )}

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon;

          return (
            <Link
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-2.5 py-2 transition-all duration-150 ease-out group select-none active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--bg-secondary)] ${
                collapsed ? "justify-center" : ""
              } ${
                active
                  ? "border border-blue-500/35 bg-blue-500/10 shadow-[0_0_16px_rgba(59,130,246,0.1)] text-white font-medium"
                  : "border border-transparent text-slate-400 hover:text-white hover:bg-white/[0.04] hover:border-white/[0.06]"
              }`}
            >
              {/* Active left bar */}
              {active && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-primary shadow-[0_0_8px_rgba(59,130,246,0.8)] transition-all duration-200"
                />
              )}

              {/* Icon */}
              <div
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-all duration-150 ${
                  active
                    ? "border-blue-400/50 bg-blue-500/20 text-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.25)]"
                    : "border-border/60 bg-card/60 text-muted-foreground group-hover:border-primary/40 group-hover:text-blue-300 group-hover:bg-secondary/70"
                }`}
              >
                <Icon className="h-3.5 w-3.5 transition-transform duration-150 group-hover:scale-105" />
              </div>

              {/* Label + sublabel */}
              {!collapsed && (
                <div className="flex-1 min-w-0 flex items-center justify-between">
                  <div className="truncate">
                    <p className="text-xs font-semibold leading-tight"
                      style={{ color: active ? "var(--text-primary)" : "var(--text-secondary)" }}>
                      {item.label}
                    </p>
                    <p className="text-[10px] truncate font-normal"
                      style={{ color: "var(--text-muted)" }}>
                      {item.sublabel}
                    </p>
                  </div>

                  {item.badge && (
                    <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border shrink-0 ml-1 ${
                      BADGE_STYLES[item.badgeTone ?? "blue"]
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* ── Bottom Metrics Panel ── */}
      <div
        className="p-3"
        style={{ borderTop: "1px solid var(--border-subtle)" }}
      >
        {!collapsed ? (
          <div
            className="rounded-xl p-3 space-y-2.5"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                Cadet Metrics
              </span>
              <span className="text-[9px] font-bold font-mono" style={{ color: "var(--accent-blue-bright)" }}>
                LVL 02
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold"
                style={{
                  background: "rgba(251,191,36,0.08)",
                  border: "1px solid rgba(251,191,36,0.25)",
                  color: "#FBBF24",
                }}>
                <Flame className="h-3.5 w-3.5" />
                <span className="font-mono">{streak}d</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold"
                style={{
                  background: "rgba(59,130,246,0.08)",
                  border: "1px solid rgba(59,130,246,0.25)",
                  color: "var(--accent-blue-bright)",
                }}>
                <Gem className="h-3.5 w-3.5" />
                <span className="font-mono">{gems}</span>
              </div>
            </div>

            <Link
              to="/tutor"
              className="w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[10px] font-semibold transition-all duration-150"
              style={{
                background: "rgba(59,130,246,0.08)",
                border: "1px solid rgba(59,130,246,0.2)",
                color: "var(--accent-blue-bright)",
              }}
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" /> AI Co-pilot
              </span>
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div
              className="grid h-8 w-8 place-items-center rounded-lg border"
              title={`Streak: ${streak} days`}
              style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.25)", color: "#FBBF24" }}
            >
              <Flame className="h-4 w-4" />
            </div>
            <div
              className="grid h-8 w-8 place-items-center rounded-lg"
              title={`Gems: ${gems}`}
              style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.25)", color: "var(--accent-blue-bright)" }}
            >
              <Gem className="h-4 w-4" />
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
