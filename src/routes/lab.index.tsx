import { createFileRoute } from "@tanstack/react-router";
import { forwardRef, useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { LabTabs } from "@/components/zrobo/LabTabs";
import { Power, Bug, Activity, Gauge, Zap } from "lucide-react";

export const Route = createFileRoute("/lab/")({
  head: () => ({ meta: [{ title: "Circuit Lab — ZRobo" }] }),
  component: LabPage,
});

type LogLine = { id: number; level: "info" | "warn" | "fatal" | "ok"; text: string };

function LabPage() {
  const [power, setPower] = useState(false);
  const [voltage, setVoltage] = useState(5);
  const [resistance, setResistance] = useState(220);
  const [blown, setBlown] = useState(false);
  const [logs, setLogs] = useState<LogLine[]>([
    { id: 1, level: "info", text: "ZRobo Virtual Bench v1.0 ready." },
    { id: 2, level: "info", text: "Awaiting power switch engagement…" },
  ]);
  const logIdRef = useRef(2);
  const consoleRef = useRef<HTMLDivElement>(null);
  const lastWarn = useRef<boolean>(false);

  // Live math
  const rawCurrentA = blown || !power ? 0 : voltage / Math.max(resistance, 0.0001);
  const currentMA = rawCurrentA * 1000;
  const powerMW = voltage * rawCurrentA * 1000;
  const overcurrent = power && !blown && currentMA > 20;
  const critical = power && !blown && currentMA > 100;

  const pushLog = (level: LogLine["level"], text: string) => {
    setLogs((prev) => {
      logIdRef.current += 1;
      const next = [...prev, { id: logIdRef.current, level, text }];
      return next.slice(-80);
    });
  };

  // Side-effects: log transitions and trigger blown state
  useEffect(() => {
    if (critical && !blown) {
      setBlown(true);
      pushLog(
        "fatal",
        "FATAL: Thermal runaway encountered. LED destroyed due to insufficient resistance restriction.",
      );
      pushLog(
        "fatal",
        `Fault snapshot → V=${voltage}V  R=${resistance}Ω  I=${currentMA.toFixed(1)}mA`,
      );
      return;
    }
    if (overcurrent && !lastWarn.current) {
      lastWarn.current = true;
      pushLog("warn", "WARN: Current exceeds 20mA limit. Lifespan degrading.");
    }
    if (!overcurrent && lastWarn.current) {
      lastWarn.current = false;
      pushLog("ok", `Current normalised → ${currentMA.toFixed(1)} mA within tolerance.`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overcurrent, critical]);

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [logs]);

  const togglePower = () => {
    if (blown && !power) return; // can't power on blown LED
    setPower((p) => {
      const next = !p;
      pushLog(
        "info",
        next
          ? `Power rail engaged @ ${voltage}V across ${resistance}Ω.`
          : "Power rail disengaged. Current draw → 0.",
      );
      return next;
    });
  };

  const resetCircuit = () => {
    setBlown(false);
    setPower(false);
    setVoltage(5);
    setResistance(220);
    lastWarn.current = false;
    pushLog("ok", "Circuit reset. New LED installed. Bench cleared.");
  };

  // Brightness scales linearly with current up to 20mA; beyond, it goes white-hot.
  const glow = blown ? 0 : Math.min(1, currentMA / 20);

  return (
    <AppShell activeTab="lab">
      <div className="space-y-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card/60 p-6 backdrop-blur-xl shadow-lg">
          <LabTabs current="circuit" />
          <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                Lab 01 · Ohm's Law
              </p>
              <h1 className="font-heading text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
                Virtual Circuit Bench
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Tune voltage and resistance. Watch <span className="text-primary font-mono font-semibold">I = V/R</span> drive
                the LED in real time.
              </p>
            </div>
            <button
              onClick={resetCircuit}
              className="self-start sm:self-auto rounded-xl border border-white/10 bg-background/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground transition hover:border-primary/40 hover:text-foreground hover:shadow-sm"
            >
              Reset Circuit
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* LEFT — controls */}
          <div className="lg:col-span-3">
            <ControlPanel
              power={power}
              blown={blown}
              voltage={voltage}
              resistance={resistance}
              onPower={togglePower}
              onVoltage={setVoltage}
              onResistance={setResistance}
            />
          </div>

          {/* CENTER — schematic */}
          <div className="lg:col-span-6">
            <SchematicPanel
              power={power}
              blown={blown}
              glow={glow}
              critical={critical}
              voltage={voltage}
              resistance={resistance}
              currentMA={currentMA}
            />
          </div>

          {/* RIGHT — telemetry */}
          <div className="lg:col-span-3">
            <TelemetryPanel
              power={power}
              blown={blown}
              currentMA={currentMA}
              powerMW={powerMW}
              overcurrent={overcurrent}
              critical={critical}
            />
          </div>

          {/* BOTTOM — console */}
          <div className="lg:col-span-12">
            <DebugConsole logs={logs} ref={consoleRef} />
          </div>
        </section>
      </div>
    </AppShell>
  );
}

/* -------------------------- Control Panel -------------------------- */

function ControlPanel({
  power,
  blown,
  voltage,
  resistance,
  onPower,
  onVoltage,
  onResistance,
}: {
  power: boolean;
  blown: boolean;
  voltage: number;
  resistance: number;
  onPower: () => void;
  onVoltage: (v: number) => void;
  onResistance: (v: number) => void;
}) {
  return (
    <div
      className="h-full rounded-2xl border border-border bg-card p-4"
      style={{ boxShadow: "var(--shadow-neon-cyan)" }}
    >
      <PanelHeader icon={<Gauge className="h-3.5 w-3.5" />} label="Controls" accent="primary" />

      {/* Power switch */}
      <div className="mt-4 rounded-xl border border-border bg-background/40 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Main Rail
          </span>
          <span
            className="rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest"
            style={{
              color: power ? "var(--neon-lime)" : "var(--muted-foreground)",
              background: power
                ? "color-mix(in oklab, var(--neon-lime) 12%, transparent)"
                : "transparent",
              border: `1px solid ${power ? "var(--neon-lime)" : "var(--border)"}`,
            }}
          >
            {power ? "ON" : "OFF"}
          </span>
        </div>
        <button
          onClick={onPower}
          disabled={blown && !power}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border-2 py-3 font-extrabold uppercase tracking-widest transition disabled:opacity-50"
          style={{
            borderColor: power ? "var(--neon-lime)" : "var(--border)",
            background: power
              ? "color-mix(in oklab, var(--neon-lime) 14%, transparent)"
              : "transparent",
            color: power ? "var(--neon-lime)" : "var(--foreground)",
            boxShadow: power ? "var(--shadow-neon-lime)" : "none",
          }}
          aria-label="Toggle power"
        >
          <Power className="h-5 w-5" />
          <span className="text-xs">{power ? "Cut Power" : "Engage"}</span>
        </button>
      </div>

      {/* Sliders */}
      <div className="mt-4 space-y-4">
        <NeonSlider
          label="Voltage"
          unit="V"
          value={voltage}
          min={0}
          max={12}
          step={0.1}
          color="var(--neon-amber)"
          onChange={onVoltage}
        />
        <NeonSlider
          label="Resistance"
          unit="Ω"
          value={resistance}
          min={1}
          max={1000}
          step={1}
          color="var(--neon-cyan)"
          onChange={onResistance}
        />
      </div>
    </div>
  );
}

function NeonSlider({
  label,
  unit,
  value,
  min,
  max,
  step,
  color,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  color: string;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <div className="flex items-baseline justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
        <span className="font-mono text-sm font-bold text-foreground">
          {value.toFixed(unit === "V" ? 1 : 0)}
          <span className="ml-0.5 text-xs text-muted-foreground">{unit}</span>
        </span>
      </div>
      <div
        className="relative mt-2 h-2 rounded-full"
        style={{ background: "color-mix(in oklab, var(--border) 70%, transparent)" }}
      >
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 12px ${color}` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-white"
          style={{ ["--thumb-shadow" as never]: `0 0 10px ${color}` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[9px] font-mono text-muted-foreground/70">
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>
    </label>
  );
}

/* -------------------------- Schematic Panel -------------------------- */

function SchematicPanel({
  power,
  blown,
  glow,
  critical,
  voltage,
  resistance,
  currentMA,
}: {
  power: boolean;
  blown: boolean;
  glow: number;
  critical: boolean;
  voltage: number;
  resistance: number;
  currentMA: number;
}) {
  const ledColor = blown ? "oklch(0.55 0 0)" : "var(--neon-amber)";
  const wireAlive = power && !blown;
  // current animation speed
  const dashDur = wireAlive ? Math.max(0.4, 2 - Math.min(currentMA, 80) / 40) : 0;

  return (
    <div
      className="relative h-full overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#0A1226]/85 backdrop-blur-xl p-4 hud-corner-box shadow-[0_0_30px_rgba(6,182,212,0.12)]"
      style={{ boxShadow: critical ? "0 0 25px rgba(244,63,94,0.35)" : "0 0 25px rgba(0,240,255,0.2)" }}
    >
      <div className="flex items-center justify-between">
        <PanelHeader icon={<Zap className="h-3.5 w-3.5" />} label="Schematic" accent="primary" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          NODE-A / GND
        </span>
      </div>

      <div className="relative mt-2 rounded-xl bg-background/40 p-2">
        {/* grid */}
        <div
          className="pointer-events-none absolute inset-0 rounded-xl opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <svg viewBox="0 0 400 230" className="relative w-full" style={{ maxHeight: 280 }}>
          <defs>
            <radialGradient id="ledGlow">
              <stop
                offset="0%"
                stopColor={ledColor}
                stopOpacity={0.95 * glow + (critical ? 0.2 : 0)}
              />
              <stop offset="60%" stopColor={ledColor} stopOpacity={0.25 * glow} />
              <stop offset="100%" stopColor={ledColor} stopOpacity={0} />
            </radialGradient>
            <linearGradient id="wireGrad" x1="0" x2="1">
              <stop offset="0%" stopColor="var(--neon-cyan)" />
              <stop offset="100%" stopColor="var(--neon-amber)" />
            </linearGradient>
          </defs>

          {/* Closed loop wires */}
          <g
            fill="none"
            stroke="url(#wireGrad)"
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={wireAlive ? 1 : 0.35}
          >
            <polyline points="80,170 80,90 160,90" />
            <polyline points="240,90 320,90 320,170" />
            <line x1="80" y1="170" x2="320" y2="170" />
          </g>

          {/* Animated current flow */}
          {wireAlive && (
            <>
              <g
                fill="none"
                stroke="var(--neon-lime)"
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray="4 12"
                opacity={0.65}
              >
                <polyline points="80,170 80,90 160,90">
                  <animate
                    attributeName="stroke-dashoffset"
                    from="0"
                    to="-40"
                    dur={`${dashDur}s`}
                    repeatCount="indefinite"
                  />
                </polyline>
                <polyline points="240,90 320,90 320,170">
                  <animate
                    attributeName="stroke-dashoffset"
                    from="0"
                    to="-40"
                    dur={`${dashDur}s`}
                    repeatCount="indefinite"
                  />
                </polyline>
                <line x1="320" y1="170" x2="80" y2="170">
                  <animate
                    attributeName="stroke-dashoffset"
                    from="0"
                    to="-40"
                    dur={`${dashDur}s`}
                    repeatCount="indefinite"
                  />
                </line>
              </g>
              {/* Discrete flowing electron packets */}
              <circle
                r="3.5"
                fill="var(--neon-lime)"
                style={{
                  offsetPath: 'path("M 80,170 L 80,90 L 320,90 L 320,170 Z")',
                  animation: `electron-flow ${dashDur * 3.5}s linear infinite`,
                  filter: "drop-shadow(0 0 5px var(--neon-lime))",
                }}
              />
              <circle
                r="3.5"
                fill="var(--neon-lime)"
                style={{
                  offsetPath: 'path("M 80,170 L 80,90 L 320,90 L 320,170 Z")',
                  animation: `electron-flow ${dashDur * 3.5}s linear infinite`,
                  animationDelay: `${(dashDur * 3.5) / 3}s`,
                  filter: "drop-shadow(0 0 5px var(--neon-lime))",
                }}
              />
              <circle
                r="3.5"
                fill="var(--neon-lime)"
                style={{
                  offsetPath: 'path("M 80,170 L 80,90 L 320,90 L 320,170 Z")',
                  animation: `electron-flow ${dashDur * 3.5}s linear infinite`,
                  animationDelay: `${((dashDur * 3.5) / 3) * 2}s`,
                  filter: "drop-shadow(0 0 5px var(--neon-lime))",
                }}
              />
            </>
          )}

          {/* Battery (left side, vertical) */}
          <g transform="translate(60,200)">
            <rect
              x="0"
              y="-30"
              width="40"
              height="30"
              rx="3"
              fill="var(--card)"
              stroke="var(--neon-amber)"
              strokeWidth={1.5}
            />
            <rect x="14" y="-36" width="12" height="6" fill="var(--neon-amber)" />
            <text
              x="20"
              y="-12"
              textAnchor="middle"
              fill="var(--neon-amber)"
              fontSize="10"
              fontWeight="700"
              fontFamily="monospace"
            >
              {voltage.toFixed(1)}V
            </text>
            <text
              x="20"
              y="-2"
              textAnchor="middle"
              fill="var(--muted-foreground)"
              fontSize="6"
              fontFamily="monospace"
            >
              BATTERY
            </text>
            {/* terminals */}
            <text
              x="-4"
              y="-30"
              textAnchor="end"
              fill="var(--neon-lime)"
              fontSize="9"
              fontWeight="700"
            >
              +
            </text>
            <text
              x="-4"
              y="0"
              textAnchor="end"
              fill="var(--destructive)"
              fontSize="9"
              fontWeight="700"
            >
              −
            </text>
          </g>

          {/* Resistor (top middle, zigzag) */}
          <g transform="translate(160,90)">
            <rect
              x="-2"
              y="-14"
              width="84"
              height="28"
              rx="4"
              fill="var(--card)"
              stroke="var(--neon-cyan)"
              strokeWidth={1.5}
            />
            <polyline
              points="6,0 16,-10 28,10 40,-10 52,10 64,-10 74,0"
              fill="none"
              stroke="var(--neon-cyan)"
              strokeWidth={2}
            />
            <text
              x="40"
              y="-20"
              textAnchor="middle"
              fill="var(--neon-cyan)"
              fontSize="10"
              fontWeight="700"
              fontFamily="monospace"
            >
              {resistance}Ω
            </text>
            <text
              x="40"
              y="26"
              textAnchor="middle"
              fill="var(--muted-foreground)"
              fontSize="6"
              fontFamily="monospace"
            >
              R1
            </text>
          </g>

          {/* LED (right side) */}
          <g transform="translate(320,135)">
            {/* glow halo */}
            {!blown && (
              <circle r="44" fill="url(#ledGlow)">
                {power && glow > 0 && (
                  <animate
                    attributeName="r"
                    values="38;48;38"
                    dur="1.4s"
                    repeatCount="indefinite"
                  />
                )}
              </circle>
            )}
            {/* explosion ring */}
            {critical && (
              <>
                <circle
                  r="20"
                  fill="none"
                  stroke="var(--destructive)"
                  strokeWidth={3}
                  opacity={0.8}
                >
                  <animate
                    attributeName="r"
                    from="14"
                    to="60"
                    dur="0.8s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="0.9"
                    to="0"
                    dur="0.8s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle r="20" fill="none" stroke="var(--neon-amber)" strokeWidth={2}>
                  <animate
                    attributeName="r"
                    from="10"
                    to="80"
                    dur="0.8s"
                    begin="0.3s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="0.7"
                    to="0"
                    dur="0.8s"
                    begin="0.3s"
                    repeatCount="indefinite"
                  />
                </circle>
              </>
            )}
            {/* bulb body */}
            <circle
              r="18"
              fill={
                blown
                  ? "oklch(0.3 0.01 270)"
                  : `color-mix(in oklab, ${ledColor} ${30 + 60 * glow}%, transparent)`
              }
              stroke={blown ? "oklch(0.5 0 0)" : ledColor}
              strokeWidth={2}
            />
            {/* filament / crack */}
            {!blown ? (
              <path
                d="M-8,4 Q-4,-6 0,4 Q4,-6 8,4"
                fill="none"
                stroke={ledColor}
                strokeWidth={1.5}
                opacity={0.4 + 0.6 * glow}
              />
            ) : (
              <g stroke="oklch(0.7 0 0)" strokeWidth={1.5} strokeLinecap="round">
                <line x1="-12" y1="-6" x2="4" y2="10" />
                <line x1="-2" y1="-10" x2="10" y2="6" />
                <line x1="-8" y1="6" x2="6" y2="-2" />
              </g>
            )}
            <text
              x="0"
              y="40"
              textAnchor="middle"
              fill={blown ? "var(--destructive)" : ledColor}
              fontSize="9"
              fontWeight="700"
              fontFamily="monospace"
            >
              {blown ? "BLOWN" : "LED1"}
            </text>
          </g>

          {/* GND symbol */}
          <g transform="translate(200,178)" stroke="var(--muted-foreground)" strokeWidth={1.2}>
            <line x1="-10" y1="0" x2="10" y2="0" />
            <line x1="-6" y1="4" x2="6" y2="4" />
            <line x1="-3" y1="8" x2="3" y2="8" />
          </g>
        </svg>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
        <span>
          V = <span className="text-foreground">{voltage.toFixed(1)}V</span>
        </span>
        <span>
          R = <span className="text-foreground">{resistance}Ω</span>
        </span>
        <span>
          I = V/R = <span className="text-primary">{currentMA.toFixed(2)} mA</span>
        </span>
      </div>
    </div>
  );
}

/* -------------------------- Telemetry Panel -------------------------- */

function TelemetryPanel({
  power,
  blown,
  currentMA,
  powerMW,
  overcurrent,
  critical,
}: {
  power: boolean;
  blown: boolean;
  currentMA: number;
  powerMW: number;
  overcurrent: boolean;
  critical: boolean;
}) {
  const statusText = blown
    ? "CRITICAL: LED Blown out!"
    : !power
      ? "STANDBY"
      : critical
        ? "CRITICAL: LED Blown out!"
        : overcurrent
          ? "STATUS: Hot! (LED Overcurrent)"
          : "STATUS: Nominal";

  const statusColor =
    blown || critical
      ? "var(--destructive)"
      : overcurrent
        ? "var(--neon-amber)"
        : power
          ? "var(--neon-lime)"
          : "var(--muted-foreground)";

  return (
    <div
      className="h-full rounded-2xl border border-border bg-card p-4"
      style={{ boxShadow: "var(--shadow-neon-magenta)" }}
    >
      <PanelHeader
        icon={<Activity className="h-3.5 w-3.5" />}
        label="Telemetry"
        accent="secondary"
      />

      <div className="mt-4 space-y-3">
        <MetricBadge
          label="Current"
          value={currentMA.toFixed(2)}
          unit="mA"
          color="var(--neon-cyan)"
          active={power && !blown}
        />
        <MetricBadge
          label="Power"
          value={powerMW.toFixed(2)}
          unit="mW"
          color="var(--neon-amber)"
          active={power && !blown}
        />
      </div>

      <div
        className="mt-4 rounded-xl border-2 px-3 py-3 text-center"
        style={{
          borderColor: statusColor,
          background: `color-mix(in oklab, ${statusColor} 10%, transparent)`,
          boxShadow: blown || critical ? `0 0 18px ${statusColor}` : "none",
          animation: blown || critical ? "neon-pulse 0.7s ease-in-out infinite" : undefined,
          ["--pulse-color" as never]: statusColor,
        }}
      >
        <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
          Circuit Health
        </p>
        <p
          className="mt-1 text-xs font-extrabold uppercase tracking-wider"
          style={{ color: statusColor }}
        >
          {statusText}
        </p>
      </div>

      <div className="mt-4 rounded-lg border border-border bg-background/40 p-2 text-[10px] font-mono text-muted-foreground">
        <div className="flex justify-between">
          <span>I_max LED</span>
          <span className="text-foreground">20.0 mA</span>
        </div>
        <div className="flex justify-between">
          <span>I_fatal</span>
          <span className="text-destructive">100.0 mA</span>
        </div>
        <div className="flex justify-between">
          <span>Headroom</span>
          <span
            className={
              overcurrent ? "text-[color:var(--neon-amber)]" : "text-[color:var(--neon-lime)]"
            }
          >
            {(20 - currentMA).toFixed(1)} mA
          </span>
        </div>
      </div>
    </div>
  );
}

function MetricBadge({
  label,
  value,
  unit,
  color,
  active,
}: {
  label: string;
  value: string;
  unit: string;
  color: string;
  active: boolean;
}) {
  return (
    <div
      className="rounded-xl border bg-background/50 p-3 transition"
      style={{
        borderColor: active ? color : "var(--border)",
        boxShadow: active ? `0 0 14px color-mix(in oklab, ${color} 55%, transparent)` : "none",
      }}
    >
      <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
        {label}
      </p>
      <p
        className="mt-0.5 font-mono text-2xl font-extrabold leading-none drop-shadow-[0_0_8px_rgba(0,240,255,0.35)]"
        style={{ color: active ? color : "var(--muted-foreground)" }}
      >
        {value}
        <span className="ml-1 text-xs">{unit}</span>
      </p>
    </div>
  );
}

/* -------------------------- Debug Console -------------------------- */

const DebugConsole = forwardRef<HTMLDivElement, { logs: LogLine[] }>(function DebugConsole(
  { logs },
  ref,
) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <PanelHeader icon={<Bug className="h-3.5 w-3.5" />} label="Debug Console" accent="lime" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {logs.length} events
        </span>
      </div>
      <div
        ref={ref}
        className="mt-2 max-h-48 overflow-auto rounded-lg border border-border bg-background/70 p-3 font-mono text-[11px] leading-relaxed"
      >
        {logs.map((l) => (
          <div key={l.id} className="flex gap-2">
            <span className="text-muted-foreground/60">{String(l.id).padStart(3, "0")}</span>
            <span style={{ color: levelColor(l.level) }}>{prefix(l.level)}</span>
            <span className="flex-1 text-foreground/90">{l.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
});

function levelColor(l: LogLine["level"]) {
  switch (l) {
    case "warn":
      return "var(--neon-amber)";
    case "fatal":
      return "var(--destructive)";
    case "ok":
      return "var(--neon-lime)";
    default:
      return "var(--neon-cyan)";
  }
}
function prefix(l: LogLine["level"]) {
  switch (l) {
    case "warn":
      return "WARN >";
    case "fatal":
      return "FATAL>";
    case "ok":
      return "OK   >";
    default:
      return "INFO >";
  }
}

/* -------------------------- Shared bits -------------------------- */

function PanelHeader({
  icon,
  label,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  accent: "primary" | "secondary" | "lime";
}) {
  const color =
    accent === "secondary"
      ? "var(--secondary)"
      : accent === "lime"
        ? "var(--neon-lime)"
        : "var(--primary)";
  return (
    <div
      className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em]"
      style={{ color }}
    >
      <span
        className="grid h-5 w-5 place-items-center rounded border"
        style={{ borderColor: color }}
      >
        {icon}
      </span>
      {label}
    </div>
  );
}
