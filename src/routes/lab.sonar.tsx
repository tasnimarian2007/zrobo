import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { LabTabs } from "@/components/zrobo/LabTabs";
import { Radar, Gauge, Timer, ShieldAlert, Bug, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/lab/sonar")({
  head: () => ({ meta: [{ title: "Sonar Sweep — ZRobo" }] }),
  component: SonarLab,
});

type LogLine = { id: number; level: "info" | "warn" | "echo" | "crit"; text: string };

const MEDIA = {
  air: { label: "Standard Air", v: 343 },
  water: { label: "Water", v: 1482 },
  cold: { label: "Frozen Cold Air", v: 331 },
} as const;
type MediumKey = keyof typeof MEDIA;

// Radar geometry: viewBox is -100..100 on both axes. Sensor is at (0,0).
// 1 unit = 1 cm. Max useful range = 100 cm.
const MAX_CM = 100;

function SonarLab() {
  const [obj, setObj] = useState<{ x: number; y: number }>({ x: 42, y: -28 });
  const [medium, setMedium] = useState<MediumKey>("air");
  const [sweep, setSweep] = useState(0); // degrees, 0 = +x axis, CW
  const [logs, setLogs] = useState<LogLine[]>([
    { id: 1, level: "info", text: "[boot] HC-SR04 acoustic array calibrated. Sweep initiated." },
  ]);
  const [flare, setFlare] = useState(0); // opacity fade counter
  const logIdRef = useRef(1);
  const lastSweepRef = useRef(0);
  const lastFlareRef = useRef(0);

  // Sweep animation (~60 deg/sec).
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = t - last;
      last = t;
      setSweep((prev) => (prev + dt * 0.06) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Distance + acoustic time-of-flight.
  const distanceCm = useMemo(() => Math.hypot(obj.x, obj.y), [obj]);
  const speed = MEDIA[medium].v;
  // Time = (D * 2) / S. Convert cm→m: D/100. Output in microseconds.
  const timeUs = useMemo(() => {
    const dMeters = distanceCm / 100;
    return ((dMeters * 2) / speed) * 1_000_000;
  }, [distanceCm, speed]);

  const targetAngle = useMemo(() => {
    // Convert math coords (y up) to screen-aligned CW from +x.
    const a = Math.atan2(-obj.y, obj.x) * (180 / Math.PI);
    return (a + 360) % 360;
  }, [obj]);

  // Detect needle crossing the target angle.
  useEffect(() => {
    const prev = lastSweepRef.current;
    lastSweepRef.current = sweep;
    const crossed =
      prev <= sweep
        ? targetAngle > prev && targetAngle <= sweep
        : targetAngle > prev || targetAngle <= sweep;
    if (crossed) {
      setFlare(1);
      const now = performance.now();
      if (now - lastFlareRef.current > 350) {
        lastFlareRef.current = now;
        logIdRef.current += 1;
        const isCrit = distanceCm < 30;
        setLogs((p) => [
          ...p.slice(-40),
          {
            id: logIdRef.current,
            level: isCrit ? "crit" : "echo",
            text: isCrit
              ? `ECHO RECOVERY: Return pulse locked at ${timeUs.toFixed(1)}µs. Target mapped inside critical zone boundary limits.`
              : `echo.return :: t=${timeUs.toFixed(1)}µs · d=${distanceCm.toFixed(1)}cm · θ=${targetAngle.toFixed(0)}°`,
          },
        ]);
      }
    }
  }, [sweep, targetAngle, distanceCm, timeUs]);

  // Flare fade.
  useEffect(() => {
    if (flare <= 0) return;
    const id = setTimeout(() => setFlare((f) => Math.max(0, f - 0.08)), 40);
    return () => clearTimeout(id);
  }, [flare]);

  const handleRadarClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 200 - 100;
    const py = ((e.clientY - rect.top) / rect.height) * 200 - 100;
    // Clamp to radar circle.
    const r = Math.hypot(px, py);
    if (r > 95) {
      const k = 95 / r;
      setObj({ x: px * k, y: py * k });
    } else {
      setObj({ x: px, y: py });
    }
  };

  const critical = distanceCm < 30;
  const hazardPct = Math.max(0, Math.min(100, 100 - (distanceCm / MAX_CM) * 100));

  // Needle endpoint.
  const rad = (sweep * Math.PI) / 180;
  const nx = Math.cos(rad) * 95;
  const ny = Math.sin(rad) * 95;

  const resetSonar = () => {
    setObj({ x: 42, y: -28 });
    setMedium("air");
    setLogs((prev) => [
      ...prev,
      { id: logIdRef.current + 1, level: "info", text: "Array recalibrated to default baseline (Air 343m/s)." },
    ]);
  };

  return (
    <AppShell activeTab="lab">
      <div className="space-y-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card/60 p-6 backdrop-blur-xl shadow-lg">
          <LabTabs current="sonar" />
          <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                Lab 04 · Acoustic ToF
              </p>
              <h1 className="font-heading text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
                Sonar Sweep Range Finder
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Explore acoustic time-of-flight physics with ultrasonic pulses. Click anywhere on the radar scope to position echo targets.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-xl border border-white/10 bg-background/50 px-3 py-1.5 font-mono text-xs text-muted-foreground">
                Sensor: <span className="font-bold text-foreground">HC-SR04</span>
              </span>
              <button
                onClick={resetSonar}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-background/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground transition hover:border-primary/40 hover:text-foreground hover:shadow-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Target
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* LEFT: Controls, Telemetry & Console */}
          <div className="space-y-6 lg:col-span-5">

                    {/* Medium selector */}
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Acoustic Medium
          </label>
          <select
            value={medium}
            onChange={(e) => setMedium(e.target.value as MediumKey)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-mono text-foreground outline-none focus:border-primary"
          >
            {(Object.keys(MEDIA) as MediumKey[]).map((k) => (
              <option key={k} value={k}>
                {MEDIA[k].label} ({MEDIA[k].v} m/s)
              </option>
            ))}
          </select>
        </section>

            {/* Telemetry */}
        <section
          className="rounded-2xl border bg-card p-5 shadow-sm transition"
          style={{
            borderColor: critical ? "#ef4444" : "var(--border)",
            boxShadow: critical ? "0 0 18px rgba(239,68,68,0.45)" : "none",
          }}
        >
          <Metric icon={Timer} label="Pulse Round-Trip" value={`${timeUs.toFixed(1)} µs`} />
          <Metric
            icon={Gauge}
            label="Target Range"
            value={`${distanceCm.toFixed(1)} cm`}
            crit={critical}
          />
          <div className="col-span-2">
            <div className="mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                <ShieldAlert className="h-3 w-3" /> Proximity Hazard
              </span>
              <span
                className="font-mono text-[10px]"
                style={{ color: critical ? "#ef4444" : "var(--muted-foreground)" }}
              >
                {hazardPct.toFixed(0)}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full transition-all"
                style={{
                  width: `${hazardPct}%`,
                  background: critical
                    ? "linear-gradient(90deg,#ef4444,#fca5a5)"
                    : hazardPct > 50
                      ? "linear-gradient(90deg,#f59e0b,#fde68a)"
                      : "linear-gradient(90deg,#22c55e,#86efac)",
                }}
              />
            </div>
          </div>
        </section>

            {/* Console */}
        <section className="rounded-2xl border border-border bg-card p-5 font-mono text-[11px] shadow-sm">
          <div className="mb-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <Bug className="h-3 w-3" /> Telemetry Console
          </div>
          <div className="max-h-44 space-y-0.5 overflow-y-auto">
            {logs.slice(-12).map((l) => (
              <div
                key={l.id}
                style={{
                  color:
                    l.level === "crit"
                      ? "#ef4444"
                      : l.level === "warn"
                        ? "#f59e0b"
                        : l.level === "echo"
                          ? "#ff8a1a"
                          : "#86efac",
                }}
              >
                <span className="opacity-50">{String(l.id).padStart(3, "0")} ›</span> {l.text}
              </div>
            ))}
          </div>
        </section>
          </div>

          <div className="lg:col-span-7">
            {/* Radar */}
        <section
          className="rounded-3xl border bg-card/60 p-6 shadow-xl transition"
          style={{
            borderColor: critical ? "#ef4444" : "var(--border)",
            boxShadow: critical
              ? "0 0 24px rgba(239,68,68,0.55), inset 0 0 20px rgba(239,68,68,0.25)"
              : "none",
            animation: critical ? "pulse 1s ease-in-out infinite" : "none",
          }}
        >
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Radar Scope · click to place target
          </p>
          <svg
            viewBox="-100 -100 200 200"
            onClick={handleRadarClick}
            className="aspect-square w-full cursor-crosshair rounded-2xl shadow-inner"
            style={{ background: "radial-gradient(circle, #021e10 0%, #000000 80%)" }}
          >
            {/* Range rings */}
            {[25, 50, 75, 95].map((r) => (
              <circle
                key={r}
                cx={0}
                cy={0}
                r={r}
                fill="none"
                stroke="#0e7b42"
                strokeWidth={0.4}
                opacity={0.75}
              />
            ))}
            {/* Crosshair */}
            <line x1={-95} y1={0} x2={95} y2={0} stroke="#0e7b42" strokeWidth={0.3} opacity={0.6} />
            <line x1={0} y1={-95} x2={0} y2={95} stroke="#0e7b42" strokeWidth={0.3} opacity={0.6} />
            {/* Sweep cone */}
            <defs>
              <radialGradient id="sweepGrad" cx="0" cy="0" r="1">
                <stop offset="0%" stopColor="#22ff88" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#22ff88" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g transform={`rotate(${sweep})`}>
              {/* Wide glow underlay sweep */}
              <line
                x1={0}
                y1={0}
                x2={95}
                y2={0}
                stroke="#22ff88"
                strokeWidth={3.5}
                opacity={0.3}
                style={{ filter: "drop-shadow(0 0 5px #22ff88)" }}
              />
              <path
                d={`M 0 0 L 95 0 A 95 95 0 0 0 ${Math.cos(-0.75) * 95} ${Math.sin(-0.75) * 95} Z`}
                fill="url(#sweepGrad)"
                opacity="0.8"
              />
              {/* Primary sharp sweep line */}
              <line
                x1={0}
                y1={0}
                x2={95}
                y2={0}
                stroke="#22ff88"
                strokeWidth={1.2}
                style={{ filter: "drop-shadow(0 0 2px #22ff88)" }}
              />
            </g>
            {/* Critical ring */}
            <circle
              cx={0}
              cy={0}
              r={30}
              fill="none"
              stroke="#ef4444"
              strokeWidth={0.4}
              strokeDasharray="2 2"
              opacity={0.6}
            />
            {/* Target dot */}
            <circle
              cx={obj.x}
              cy={obj.y}
              r={2.2}
              fill="#94a3b8"
              stroke="#cbd5e1"
              strokeWidth={0.4}
            />
            {/* Expanding Echo Ripples */}
            {flare > 0 && (
              <g opacity={flare}>
                <circle
                  cx={obj.x}
                  cy={obj.y}
                  r={2.8}
                  fill="#ffb066"
                  style={{ filter: "drop-shadow(0 0 4px #ff8a1a)" }}
                />
                <circle
                  cx={obj.x}
                  cy={obj.y}
                  r={3 + (1 - flare) * 18}
                  fill="none"
                  stroke="#ff8a1a"
                  strokeWidth={0.8}
                  opacity={flare * 0.8}
                />
                {flare < 0.7 && (
                  <circle
                    cx={obj.x}
                    cy={obj.y}
                    r={3 + (0.7 - flare) * 22}
                    fill="none"
                    stroke="#ff8a1a"
                    strokeWidth={0.5}
                    opacity={flare * 0.4}
                  />
                )}
              </g>
            )}
            {/* Sensor node */}
            <circle
              cx={0}
              cy={0}
              r={2.2}
              fill="#22ff88"
              style={{ filter: "drop-shadow(0 0 3px #22ff88)" }}
            />
            {/* Needle tip */}
            <circle cx={nx} cy={ny} r={1.2} fill="#22ff88" />
          </svg>
        </section>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  crit,
}: {
  icon: typeof Timer;
  label: string;
  value: string;
  crit?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-2">
      <div className="mb-1 flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div
        className="font-mono text-sm font-extrabold"
        style={{ color: crit ? "#ef4444" : "var(--foreground)" }}
      >
        {value}
      </div>
    </div>
  );
}
