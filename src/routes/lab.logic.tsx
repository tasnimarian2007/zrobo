import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { LabTabs } from "@/components/zrobo/LabTabs";
import { Bug, GitBranch, Gauge, ShieldAlert, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/lab/logic")({
  head: () => ({ meta: [{ title: "Logic Forge — ZRobo" }] }),
  component: LogicLab,
});

type LogLine = { id: number; level: "info" | "warn" | "fatal" | "ok"; text: string };
type Branch = "full" | "slow" | "stop";

function LogicLab() {
  const [distance, setDistance] = useState(75);
  const [danger, setDanger] = useState(20);
  const [caution, setCaution] = useState(50);
  const [logs, setLogs] = useState<LogLine[]>([
    { id: 1, level: "info", text: "[boot] Logic Forge online. Sensor stream nominal." },
  ]);
  const logIdRef = useRef(1);
  const prevBranchRef = useRef<Branch | null>(null);

  const branch: Branch = useMemo(() => {
    if (distance < danger) return "stop";
    if (distance < caution) return "slow";
    return "full";
  }, [distance, danger, caution]);

  const pushLog = (level: LogLine["level"], text: string) => {
    logIdRef.current += 1;
    setLogs((prev) => [...prev.slice(-40), { id: logIdRef.current, level, text }]);
  };

  useEffect(() => {
    if (prevBranchRef.current === branch) return;
    prevBranchRef.current = branch;
    if (branch === "stop") {
      pushLog("fatal", `CRITICAL: Obstacle intercept event triggered at ${distance}cm!`);
    } else if (branch === "slow") {
      pushLog("warn", `caution.zone :: distance=${distance}cm → invoking slowDown()`);
    } else {
      pushLog("ok", `path.clear :: distance=${distance}cm → invoking driveFullSpeed()`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch]);

  // Robot position: wall sits at right (100cm). Map distance 5..100 to x percent 78..6
  const robotX = useMemo(() => {
    const clamped = Math.max(5, Math.min(100, distance));
    return 6 + ((100 - clamped) / 95) * 72;
  }, [distance]);

  const wheelSpeed = branch === "full" ? 0.25 : branch === "slow" ? 0.9 : 0;
  const pivotDeg = branch === "stop" ? -38 : 0;

  const resetForge = () => {
    setDistance(75);
    setDanger(20);
    setCaution(50);
    pushLog("ok", "Parameters restored to baseline. Autonomous rover reset.");
  };

  return (
    <AppShell activeTab="lab">
      <div className="space-y-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card/60 p-6 backdrop-blur-xl shadow-lg">
          <LabTabs current="logic" />
          <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                Lab 03 · Control Flow
              </p>
              <h1 className="font-heading text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
                Conditional Logic Forge
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Manipulate obstacle range thresholds and evaluate real-time branch selection in robotics decision trees.
              </p>
            </div>
            <button
              onClick={resetForge}
              className="self-start sm:self-auto flex items-center gap-2 rounded-xl border border-white/10 bg-background/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground transition hover:border-primary/40 hover:text-foreground hover:shadow-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Parameters
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* LEFT COLUMN: Controls & Logic Trace */}
          <div className="space-y-6 lg:col-span-4">
            {/* Controls */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                <span className="grid h-5 w-5 place-items-center rounded border border-primary">
                  <Gauge className="h-3 w-3" />
                </span>
                Sensor Telemetry & Triggers
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                    Current Distance
                  </span>
                  <span className="font-mono text-base font-extrabold text-primary">
                    {distance} cm
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={distance}
                  onChange={(e) => setDistance(parseInt(e.target.value, 10))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-secondary"
                  style={{
                    background: `linear-gradient(90deg, color-mix(in oklab, var(--primary) 70%, transparent) 0%, color-mix(in oklab, var(--primary) 70%, transparent) ${distance}%, color-mix(in oklab, var(--muted) 70%, transparent) ${distance}%)`,
                  }}
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <ThresholdField
                  label="Critical Danger"
                  accent="#ef4444"
                  icon={<ShieldAlert className="h-3 w-3" />}
                  value={danger}
                  onChange={(v) => setDanger(Math.max(0, Math.min(caution - 1, v)))}
                />
                <ThresholdField
                  label="Caution Warning"
                  accent="#f59e0b"
                  icon={<Gauge className="h-3 w-3" />}
                  value={caution}
                  onChange={(v) => setCaution(Math.max(danger + 1, Math.min(100, v)))}
                />
              </div>
            </div>

            {/* Console */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                  <span className="grid h-5 w-5 place-items-center rounded border border-primary">
                    <Bug className="h-3 w-3" />
                  </span>
                  Logic Trace
                </div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {logs.length} events
                </span>
              </div>
              <div className="max-h-56 overflow-y-auto rounded-lg border border-border bg-background/80 p-3 font-mono text-[11px] leading-relaxed">
                {logs.map((l) => (
                  <p
                    key={l.id}
                    className="py-0.5"
                    style={{
                      color:
                        l.level === "fatal"
                          ? "#ef4444"
                          : l.level === "warn"
                            ? "#f59e0b"
                            : l.level === "ok"
                              ? "#22c55e"
                              : "var(--muted-foreground)",
                    }}
                  >
                    <span className="text-muted-foreground/60">{String(l.id).padStart(3, "0")}</span>{" "}
                    {l.text}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Arena + Code Window */}
          <div className="space-y-6 lg:col-span-8">
            <Arena robotX={robotX} wheelSpeed={wheelSpeed} pivotDeg={pivotDeg} branch={branch} />
            <CodeWindow branch={branch} danger={danger} caution={caution} />
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function ThresholdField({
  label,
  accent,
  icon,
  value,
  onChange,
}: {
  label: string;
  accent: string;
  icon: React.ReactNode;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label
      className="rounded-xl border bg-background/50 p-2"
      style={{ borderColor: `color-mix(in oklab, ${accent} 50%, transparent)` }}
    >
      <span
        className="mb-1 flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.25em]"
        style={{ color: accent }}
      >
        {icon}
        {label}
      </span>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value || "0", 10))}
          className="w-full rounded-md border border-border bg-background px-2 py-1 font-mono text-sm font-bold text-foreground outline-none focus:border-primary"
        />
        <span className="text-[10px] font-bold text-muted-foreground">cm</span>
      </div>
    </label>
  );
}

function CodeWindow({
  branch,
  danger,
  caution,
}: {
  branch: Branch;
  danger: number;
  caution: number;
}) {
  const lineStyle = (active: boolean, color: string, flash = false) => ({
    borderLeft: `3px solid ${active ? color : "transparent"}`,
    background: active ? `color-mix(in oklab, ${color} 18%, transparent)` : "transparent",
    boxShadow: active ? `inset 0 0 18px color-mix(in oklab, ${color} 35%, transparent)` : "none",
    animation: active && flash ? "logic-flash 0.7s ease-in-out infinite" : "none",
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-[#0b1020] shadow-lg">
      <div className="flex items-center gap-1.5 border-b border-white/10 bg-black/40 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
        <span className="ml-2 font-mono text-[10px] text-white/50">navigator.ino</span>
      </div>
      <pre className="font-mono text-[11px] leading-6 text-slate-200">
        <CodeLine n={1}>
          <span className="text-purple-400">void</span> <span className="text-sky-300">loop</span>(){" "}
          {"{"}
        </CodeLine>
        <CodeLine n={2} indent={2}>
          <span className="text-purple-400">int</span> distance ={" "}
          <span className="text-amber-300">readSonar</span>();
        </CodeLine>
        <CodeLine n={3} indent={2} style={lineStyle(branch === "stop", "#ef4444", true)}>
          <span className="text-pink-400">if</span> (distance &lt;{" "}
          <span className="text-amber-300">{danger}</span>) {"{"}{" "}
          <span className="text-emerald-300">stopAndPivot</span>(); {"}"}
        </CodeLine>
        <CodeLine n={4} indent={2} style={lineStyle(branch === "slow", "#f59e0b")}>
          <span className="text-pink-400">else if</span> (distance &lt;{" "}
          <span className="text-amber-300">{caution}</span>) {"{"}{" "}
          <span className="text-emerald-300">slowDown</span>(); {"}"}
        </CodeLine>
        <CodeLine n={5} indent={2} style={lineStyle(branch === "full", "#22c55e")}>
          <span className="text-pink-400">else</span> {"{"}{" "}
          <span className="text-emerald-300">driveFullSpeed</span>(); {"}"}
        </CodeLine>
        <CodeLine n={6}>{"}"}</CodeLine>
      </pre>
      <style>{`@keyframes logic-flash { 0%,100% { filter: brightness(1); } 50% { filter: brightness(1.6); } }`}</style>
    </div>
  );
}

function CodeLine({
  n,
  indent = 0,
  style,
  children,
}: {
  n: number;
  indent?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div className="flex pr-3 transition" style={style}>
      <span className="w-8 select-none border-r border-white/10 px-2 text-right text-white/30">
        {n}
      </span>
      <span className="pl-3" style={{ paddingLeft: `${12 + indent * 8}px` }}>
        {children}
      </span>
    </div>
  );
}

function Arena({
  robotX,
  wheelSpeed,
  pivotDeg,
  branch,
}: {
  robotX: number;
  wheelSpeed: number;
  pivotDeg: number;
  branch: Branch;
}) {
  const accent = branch === "stop" ? "#ef4444" : branch === "slow" ? "#f59e0b" : "#22c55e";
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-[#070b16] p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">
          Sim Arena
        </p>
        <span
          className="rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest"
          style={{ background: `color-mix(in oklab, ${accent} 20%, transparent)`, color: accent }}
        >
          {branch === "stop" ? "STOP · PIVOT" : branch === "slow" ? "SLOW" : "FULL SPEED"}
        </span>
      </div>

      <div
        className="relative h-56 overflow-hidden rounded-lg border border-white/5"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          backgroundColor: "#050810",
        }}
      >
        {/* Lane */}
        <div className="absolute left-0 right-12 top-1/2 h-12 -translate-y-1/2 border-y border-dashed border-white/15" />

        {/* Wall */}
        <div
          className="absolute right-0 top-0 h-full w-10"
          style={{
            background:
              "repeating-linear-gradient(45deg,#f97316,#f97316 8px,#7c2d12 8px,#7c2d12 16px)",
            boxShadow: "-10px 0 30px rgba(249,115,22,0.35)",
          }}
        />

        {/* Pivot path (only when stop) */}
        {branch === "stop" && (
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path
              d={`M ${robotX + 6} 50 Q ${robotX + 14} 30 ${robotX - 6} 18`}
              fill="none"
              stroke="#ef4444"
              strokeWidth="0.6"
              strokeDasharray="2 2"
              vectorEffect="non-scaling-stroke"
              style={{ filter: "drop-shadow(0 0 6px #ef4444)" }}
            />
          </svg>
        )}

        {/* Robot */}
        <div
          className="absolute top-1/2 transition-all duration-300"
          style={{
            left: `${robotX}%`,
            transform: `translate(-50%, -50%) rotate(${pivotDeg}deg)`,
            transformOrigin: "center",
          }}
        >
          <svg width="64" height="44" viewBox="0 0 64 44">
            <defs>
              <linearGradient id="chassis" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={accent} />
                <stop offset="1" stopColor="#0ea5e9" />
              </linearGradient>
            </defs>
            {/* wheels */}
            <g
              style={{
                animation: wheelSpeed > 0 ? `wheel-spin ${wheelSpeed}s linear infinite` : "none",
                transformOrigin: "10px 8px",
              }}
            >
              <rect x="4" y="2" width="12" height="6" rx="2" fill="#1f2937" stroke="#475569" />
              <line x1="10" y1="2" x2="10" y2="8" stroke="#94a3b8" strokeWidth="1" />
            </g>
            <g
              style={{
                animation: wheelSpeed > 0 ? `wheel-spin ${wheelSpeed}s linear infinite` : "none",
                transformOrigin: "54px 8px",
              }}
            >
              <rect x="48" y="2" width="12" height="6" rx="2" fill="#1f2937" stroke="#475569" />
              <line x1="54" y1="2" x2="54" y2="8" stroke="#94a3b8" strokeWidth="1" />
            </g>
            <g
              style={{
                animation: wheelSpeed > 0 ? `wheel-spin ${wheelSpeed}s linear infinite` : "none",
                transformOrigin: "10px 38px",
              }}
            >
              <rect x="4" y="34" width="12" height="6" rx="2" fill="#1f2937" stroke="#475569" />
              <line x1="10" y1="34" x2="10" y2="40" stroke="#94a3b8" strokeWidth="1" />
            </g>
            <g
              style={{
                animation: wheelSpeed > 0 ? `wheel-spin ${wheelSpeed}s linear infinite` : "none",
                transformOrigin: "54px 38px",
              }}
            >
              <rect x="48" y="34" width="12" height="6" rx="2" fill="#1f2937" stroke="#475569" />
              <line x1="54" y1="34" x2="54" y2="40" stroke="#94a3b8" strokeWidth="1" />
            </g>
            {/* body */}
            <rect x="14" y="8" width="36" height="28" rx="5" fill="url(#chassis)" stroke={accent} />
            {/* sensor eye facing right */}
            <circle cx="48" cy="22" r="3" fill="#fff" />
            <circle cx="49" cy="22" r="1.4" fill={accent} />
            {/* beam */}
            <line
              x1="52"
              y1="22"
              x2="62"
              y2="22"
              stroke={accent}
              strokeWidth="1.2"
              strokeDasharray="2 2"
              style={{ filter: `drop-shadow(0 0 4px ${accent})` }}
            />
          </svg>
        </div>

        {/* Distance label */}
        <div
          className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-1 font-mono text-[10px]"
          style={{ color: accent, border: `1px solid ${accent}` }}
        >
          d = {Math.round(((100 - robotX) / 72) * 95 + 5)}cm · danger&lt;
          {branch === "stop" ? "Δ" : "·"}&gt;
        </div>
      </div>

      <style>{`@keyframes wheel-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
