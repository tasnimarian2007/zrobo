import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { LabTabs } from "@/components/zrobo/LabTabs";
import { Cog, Gauge, Zap, Bug, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/lab/hbridge")({
  head: () => ({ meta: [{ title: "H-Bridge Drive — ZRobo" }] }),
  component: HBridgeLab,
});

type LogLine = { id: number; level: "info" | "fwd" | "rev" | "idle"; text: string };

function HBridgeLab() {
  const [speed, setSpeed] = useState(60); // -100..100
  const [driver, setDriver] = useState(15); // input teeth
  const [driven, setDriven] = useState(45); // output teeth
  const [logs, setLogs] = useState<LogLine[]>([
    { id: 1, level: "info", text: "[boot] H-Bridge driver online. Awaiting PWM signal." },
  ]);
  const logIdRef = useRef(1);
  const prevDirRef = useRef<"fwd" | "rev" | "idle" | null>(null);

  const dir: "fwd" | "rev" | "idle" = speed > 0 ? "fwd" : speed < 0 ? "rev" : "idle";
  const ratio = driven / driver;
  const outputRpm = useMemo(() => {
    // Assume 100% PWM ~ 300 RPM at motor shaft. Divide by ratio for output.
    const motorRpm = (Math.abs(speed) / 100) * 300;
    return motorRpm / ratio;
  }, [speed, ratio]);
  const torqueX = ratio;

  // Driver/driven gear visuals (animated rotation).
  const [driverAngle, setDriverAngle] = useState(0);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = t - last;
      last = t;
      // 100% speed = 360°/sec on driver.
      setDriverAngle((a) => a + (speed / 100) * dt * 0.36);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed]);

  // Driven gear rotates opposite, scaled by tooth ratio.
  const drivenAngle = -driverAngle * (driver / driven);

  // Log direction changes + periodic telemetry.
  useEffect(() => {
    if (prevDirRef.current === dir) return;
    prevDirRef.current = dir;
    logIdRef.current += 1;
    setLogs((p) => [
      ...p.slice(-40),
      dir === "fwd"
        ? {
            id: logIdRef.current,
            level: "fwd",
            text: `Q1+Q4 CLOSED · electron flow L→R · motor CW @ ${speed}% PWM`,
          }
        : dir === "rev"
          ? {
              id: logIdRef.current,
              level: "rev",
              text: `Q2+Q3 CLOSED · electron flow R→L · motor CCW @ ${speed}% PWM`,
            }
          : {
              id: logIdRef.current,
              level: "idle",
              text: `all transistors OPEN · motor coasting · 0 RPM`,
            },
    ]);
  }, [dir, speed]);

  // Telemetry tick.
  useEffect(() => {
    const id = setInterval(() => {
      if (dir === "idle") return;
      logIdRef.current += 1;
      setLogs((p) => [
        ...p.slice(-40),
        {
          id: logIdRef.current,
          level: dir,
          text: `drivetrain :: ratio=${ratio.toFixed(2)}:1 · output=${outputRpm.toFixed(1)} RPM · torque=${torqueX.toFixed(2)}x`,
        },
      ]);
    }, 1500);
    return () => clearInterval(id);
  }, [dir, ratio, outputRpm, torqueX]);

  const resetDrivetrain = () => {
    setSpeed(60);
    setDriver(15);
    setDriven(45);
    setLogs((prev) => [
      ...prev,
      { id: logIdRef.current + 1, level: "info", text: "Drivetrain parameters reset to factory calibration." },
    ]);
  };

  return (
    <AppShell activeTab="lab">
      <div className="space-y-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card/60 p-6 backdrop-blur-xl shadow-lg">
          <LabTabs current="hbridge" />
          <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                Lab 05 · Drivetrain
              </p>
              <h1 className="font-heading text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
                H-Bridge & Gear Ratio Sim
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Control bidirectional motor drive via dual full-bridge transistor switching and simulate mechanical torque multiplication.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-xl border border-white/10 bg-background/50 px-3 py-1.5 font-mono text-xs text-muted-foreground">
                Driver IC: <span className="font-bold text-foreground">L298N</span>
              </span>
              <button
                onClick={resetDrivetrain}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-background/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground transition hover:border-primary/40 hover:text-foreground hover:shadow-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Bench
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* LEFT: Controls, Telemetry & Console */}
          <div className="space-y-6 lg:col-span-5">
            {/* Controls */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                <span className="grid h-5 w-5 place-items-center rounded border border-primary">
                  <Cog className="h-3 w-3" />
                </span>
                Motor & Transmission Controls
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    PWM Drive Speed
                  </label>
                  <span
                    className="font-mono text-sm font-bold"
                    style={{
                      color:
                        dir === "fwd"
                          ? "#22c55e"
                          : dir === "rev"
                            ? "#ef4444"
                            : "var(--muted-foreground)",
                    }}
                  >
                    {speed > 0 ? "+" : ""}
                    {speed}%
                  </span>
                </div>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-full accent-primary h-2 cursor-pointer appearance-none rounded-full bg-secondary"
                />
                <div className="mt-1 flex justify-between text-[9px] font-mono text-muted-foreground">
                  <span className="text-red-400">REV -100%</span>
                  <span>BRAKE (0%)</span>
                  <span className="text-emerald-400">FWD +100%</span>
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    Driver Gear (Motor Shaft)
                  </label>
                  <span className="font-mono text-xs font-bold text-primary">{driver}T</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={50}
                  value={driver}
                  onChange={(e) => setDriver(Number(e.target.value))}
                  className="w-full accent-primary h-2 cursor-pointer appearance-none rounded-full bg-secondary"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    Driven Gear (Wheel Output)
                  </label>
                  <span className="font-mono text-xs font-bold text-sky-400">{driven}T</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={driven}
                  onChange={(e) => setDriven(Number(e.target.value))}
                  className="w-full accent-primary h-2 cursor-pointer appearance-none rounded-full bg-secondary"
                />
              </div>
            </div>

            {/* Telemetry */}
            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <Metric icon={Cog} label="Gear Ratio" value={`${ratio.toFixed(2)}:1`} />
              <Metric icon={Gauge} label="Output Speed" value={`${outputRpm.toFixed(0)} RPM`} />
              <Metric icon={Zap} label="Torque Mult." value={`${torqueX.toFixed(2)}x`} />
            </div>

            {/* Console */}
            <div className="rounded-2xl border border-border bg-card p-5 font-mono text-[11px] shadow-sm">
              <div className="mb-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.25em] text-primary">
                <span className="flex items-center gap-2">
                  <Bug className="h-3.5 w-3.5" /> Drivetrain Telemetry Console
                </span>
                <span className="text-muted-foreground">{logs.length} events</span>
              </div>
              <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-border bg-background/80 p-3 leading-relaxed">
                {logs.slice(-20).map((l) => (
                  <div
                    key={l.id}
                    style={{
                      color:
                        l.level === "fwd"
                          ? "#22c55e"
                          : l.level === "rev"
                            ? "#ef4444"
                            : l.level === "idle"
                              ? "#94a3b8"
                              : "#86efac",
                    }}
                  >
                    <span className="text-muted-foreground/60">{String(l.id).padStart(3, "0")} ›</span> {l.text}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Visual Simulation */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-border bg-card/80 p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-primary">
                  Dual Bench Simulation · Active Switching & Mechanical Meshing
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  State: <span className="font-bold uppercase text-foreground">{dir}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <HBridgeSchematic dir={dir} angle={driverAngle} />
                <GearTrain
                  driver={driver}
                  driven={driven}
                  driverAngle={driverAngle}
                  drivenAngle={drivenAngle}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function HBridgeSchematic({ dir, angle }: { dir: "fwd" | "rev" | "idle"; angle: number }) {
  const q1q4 = dir === "fwd";
  const q2q3 = dir === "rev";
  return (
    <div className="rounded-xl border border-border bg-card/60 p-2">
      <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        H-Bridge
      </p>
      <svg viewBox="0 0 100 100" className="aspect-square w-full">
        {/* Rails */}
        <line x1={10} y1={10} x2={90} y2={10} stroke="#475569" strokeWidth={1} />
        <line x1={10} y1={90} x2={90} y2={90} stroke="#475569" strokeWidth={1} />
        <text x={50} y={8} textAnchor="middle" fontSize={5} fill="#94a3b8">
          +V
        </text>
        <text x={50} y={98} textAnchor="middle" fontSize={5} fill="#94a3b8">
          GND
        </text>

        {/* Transistors */}
        <Switch x={25} y={25} label="Q1" closed={q1q4} />
        <Switch x={75} y={25} label="Q2" closed={q2q3} />
        <Switch x={25} y={75} label="Q3" closed={q2q3} />
        <Switch x={75} y={75} label="Q4" closed={q1q4} />

        {/* Motor circle */}
        <circle cx={50} cy={50} r={11} fill="#0f172a" stroke="#22ff88" strokeWidth={0.8} />
        <g transform={`translate(50 50) rotate(${dir === "rev" ? -angle : angle})`}>
          <line x1={-7} y1={0} x2={7} y2={0} stroke="#22ff88" strokeWidth={1.2} />
          <line x1={0} y1={-7} x2={0} y2={7} stroke="#22ff88" strokeWidth={1.2} opacity={0.6} />
        </g>
        <text x={50} y={52} textAnchor="middle" fontSize={4} fill="#22ff88" fontWeight="bold">
          M
        </text>

        {/* Wire connections to motor */}
        <line x1={32} y1={50} x2={40} y2={50} stroke="#475569" strokeWidth={0.6} />
        <line x1={60} y1={50} x2={68} y2={50} stroke="#475569" strokeWidth={0.6} />
        <line x1={25} y1={30} x2={25} y2={70} stroke="#475569" strokeWidth={0.6} />
        <line x1={75} y1={30} x2={75} y2={70} stroke="#475569" strokeWidth={0.6} />
        <line x1={25} y1={50} x2={32} y2={50} stroke="#475569" strokeWidth={0.6} />
        <line x1={68} y1={50} x2={75} y2={50} stroke="#475569" strokeWidth={0.6} />

        {/* Electron stream */}
        {dir !== "idle" && (
          <>
            {[0, 1, 2].map((i) => (
              <circle key={i} r={1.2} fill="#facc15" opacity={0.9}>
                <animateMotion
                  dur="0.9s"
                  begin={`${i * 0.3}s`}
                  repeatCount="indefinite"
                  path={
                    dir === "fwd"
                      ? "M 25 50 L 32 50 M 32 50 L 68 50 M 68 50 L 75 50"
                      : "M 75 50 L 68 50 M 68 50 L 32 50 M 32 50 L 25 50"
                  }
                />
              </circle>
            ))}
          </>
        )}
      </svg>
    </div>
  );
}

function Switch({ x, y, label, closed }: { x: number; y: number; label: string; closed: boolean }) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={5}
        fill="#0f172a"
        stroke={closed ? "#facc15" : "#475569"}
        strokeWidth={0.8}
      />
      <line
        x1={x - 3}
        y1={y}
        x2={x + 3}
        y2={closed ? y : y - 3}
        stroke={closed ? "#facc15" : "#94a3b8"}
        strokeWidth={1}
        style={{
          filter: closed ? "drop-shadow(0 0 2px #facc15)" : "none",
        }}
      />
      <text
        x={x}
        y={y + 10}
        textAnchor="middle"
        fontSize={4}
        fill={closed ? "#facc15" : "#94a3b8"}
        fontWeight="bold"
      >
        {label}
      </text>
    </g>
  );
}

function GearTrain({
  driver,
  driven,
  driverAngle,
  drivenAngle,
}: {
  driver: number;
  driven: number;
  driverAngle: number;
  drivenAngle: number;
}) {
  // Scale radii from teeth count. 10T → r=10, 100T → r=38.
  const rD = 8 + (driver / 50) * 16;
  const rN = 8 + (driven / 100) * 32;
  const cxD = 8 + rD;
  const cxN = cxD + rD + rN; // meshed
  const cy = 50;
  return (
    <div className="rounded-xl border border-border bg-card/60 p-2">
      <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        Gear Train
      </p>
      <svg viewBox="0 0 100 100" className="aspect-square w-full">
        <Gear cx={cxD} cy={cy} r={rD} teeth={driver} angle={driverAngle} color="#22ff88" />
        <Gear cx={cxN} cy={cy} r={rN} teeth={driven} angle={drivenAngle} color="#60a5fa" />
        <text x={cxD} y={cy + rD + 6} textAnchor="middle" fontSize={4} fill="#22ff88">
          {driver}T
        </text>
        <text x={cxN} y={cy + rN + 6} textAnchor="middle" fontSize={4} fill="#60a5fa">
          {driven}T
        </text>
      </svg>
    </div>
  );
}

function Gear({
  cx,
  cy,
  r,
  teeth,
  angle,
  color,
}: {
  cx: number;
  cy: number;
  r: number;
  teeth: number;
  angle: number;
  color: string;
}) {
  const toothCount = Math.min(24, Math.max(8, Math.round(teeth / 2)));
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${angle})`}>
      <circle r={r} fill="none" stroke={color} strokeWidth={1} />
      <circle r={r * 0.35} fill="none" stroke={color} strokeWidth={0.6} opacity={0.6} />
      {Array.from({ length: toothCount }).map((_, i) => {
        const a = (i / toothCount) * Math.PI * 2;
        const x1 = Math.cos(a) * r;
        const y1 = Math.sin(a) * r;
        const x2 = Math.cos(a) * (r + 2);
        const y2 = Math.sin(a) * (r + 2);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.2} />;
      })}
      {/* Spoke marker */}
      <line x1={0} y1={0} x2={r * 0.85} y2={0} stroke={color} strokeWidth={0.8} />
    </g>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Cog; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-2">
      <div className="mb-1 flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div className="font-mono text-sm font-extrabold">{value}</div>
    </div>
  );
}
