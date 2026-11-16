import { Link } from "@tanstack/react-router";
import { Zap, Activity, GitBranch, Radar, Cog, Cpu, Workflow } from "lucide-react";

type Tab = {
  key: "circuit" | "pwm" | "logic" | "sonar" | "hbridge" | "benchmark" | "gates" | "arm";
  label: string;
  sub: string;
  to: string;
  icon: typeof Zap;
};

const TABS: Tab[] = [
  { key: "circuit", label: "Circuit Bench", sub: "Lab 01 · Ohm's Law", to: "/lab", icon: Zap },
  { key: "pwm", label: "PWM Synth", sub: "Lab 02 · Duty Cycle", to: "/lab/pwm", icon: Activity },
  {
    key: "logic",
    label: "Logic Forge",
    sub: "Lab 03 · Control Flow",
    to: "/lab/logic",
    icon: GitBranch,
  },
  { key: "sonar", label: "Sonar Sweep", sub: "Lab 04 · HC-SR04", to: "/lab/sonar", icon: Radar },
  {
    key: "hbridge",
    label: "H-Bridge Drive",
    sub: "Lab 05 · Gearbox",
    to: "/lab/hbridge",
    icon: Cog,
  },
  {
    key: "benchmark",
    label: "MCU Benchmark",
    sub: "Lab 06 · Compute",
    to: "/lab/benchmark",
    icon: Cpu,
  },
  { key: "gates", label: "Gate Sandbox", sub: "Lab 07 · Logic Gates", to: "/lab/gates", icon: Workflow },
  { key: "arm", label: "Robotic Arm", sub: "Lab 08 · Kinematics", to: "/lab/arm", icon: Cog },
];

export function LabTabs({ current }: { current: Tab["key"] }) {
  return (
    <nav className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none rounded-2xl border border-white/[0.08] bg-[#0A1226]/80 backdrop-blur-xl p-2 shadow-lg">
      {TABS.map((t) => {
        const active = t.key === current;
        const Icon = t.icon;
        return (
          <Link
            key={t.key}
            to={t.to}
            className={`relative flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs transition-all duration-200 whitespace-nowrap shrink-0 select-none ${
              active
                ? "border border-cyan-400/50 bg-cyan-950/50 text-white font-semibold shadow-[0_0_16px_rgba(6,182,212,0.25)]"
                : "border border-transparent text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
            }`}
          >
            <span
              className={`grid h-7 w-7 place-items-center rounded-lg border text-xs transition-all duration-200 ${
                active
                  ? "border-cyan-400/60 bg-cyan-900/40 text-cyan-300 shadow-[0_0_10px_rgba(0,240,255,0.4)]"
                  : "border-white/10 bg-slate-900/60 text-slate-400"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="leading-tight text-left">
              <p
                className={`text-[9px] font-mono font-bold uppercase tracking-wider ${
                  active ? "text-cyan-400" : "text-slate-500"
                }`}
              >
                {t.sub}
              </p>
              <p className={active ? "text-white font-semibold" : "text-slate-300"}>
                {t.label}
              </p>
            </div>

            {/* Cyan bottom active glow pill */}
            {active && (
              <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00F0FF]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
