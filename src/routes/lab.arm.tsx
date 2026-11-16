import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { LabTabs } from "@/components/zrobo/LabTabs";
import { Cog, Gauge, Activity, Bug, Sparkles, AlertCircle, GripHorizontal, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/lab/arm")({
  head: () => ({ meta: [{ title: "Robotic Arm Kinematics — ZRobo" }] }),
  component: RoboticArmLab,
});

type LogLine = { id: number; text: string; level: "info" | "warn" | "ok" | "crit" };

function RoboticArmLab() {
  const [baseAngle, setBaseAngle] = useState(0); // degrees, -90 to 90
  const [shoulderAngle, setShoulderAngle] = useState(45); // degrees, 0 to 120
  const [elbowAngle, setElbowAngle] = useState(-30); // degrees, -90 to 90
  const [gripperClosed, setGripperClosed] = useState(false);

  const [objX, setObjX] = useState(250);
  const [objY, setObjY] = useState(178); // Sitting on floor (y=185 is floor level, block height=14, so center=178)
  const [grabbed, setGrabbed] = useState(false);

  const [logs, setLogs] = useState<LogLine[]>([
    { id: 1, text: "Robotic Arm Controller online. Joints calibrated.", level: "info" },
  ]);
  const logIdRef = useRef(1);
  const consoleRef = useRef<HTMLDivElement>(null);

  const pushLog = (level: LogLine["level"], text: string) => {
    logIdRef.current += 1;
    setLogs((prev) => [...prev.slice(-45), { id: logIdRef.current, text, level }]);
  };

  // Dimensions of the 2D arm model inside SVG
  const x1 = 120; // Shoulder base coordinates
  const y1 = 185;
  const L1 = 70; // Shoulder to elbow link length
  const L2 = 55; // Elbow to wrist link length

  // Trigonometry mapping for joint positions
  const radShoulder = (shoulderAngle * Math.PI) / 180;
  const radElbow = ((shoulderAngle + elbowAngle) * Math.PI) / 180;

  const x2 = x1 + L1 * Math.cos(radShoulder);
  const y2 = y1 - L1 * Math.sin(radShoulder);

  const x3 = x2 + L2 * Math.cos(radElbow);
  const y3 = y2 - L2 * Math.sin(radElbow);

  // 3D Forward Kinematics
  const link1LenCm = 25; // 25cm
  const link2LenCm = 20; // 20cm
  const baseOffsetZCm = 10; // 10cm base height

  const radBase = (baseAngle * Math.PI) / 180;

  // Projected horizontal reach R in cm
  const reachCm = useMemo(() => {
    return link1LenCm * Math.cos(radShoulder) + link2LenCm * Math.cos(radElbow);
  }, [radShoulder, radElbow]);

  const fwdX = useMemo(() => (reachCm * Math.cos(radBase)).toFixed(1), [reachCm, radBase]);
  const fwdY = useMemo(() => (reachCm * Math.sin(radBase)).toFixed(1), [reachCm, radBase]);
  const fwdZ = useMemo(() => {
    const height =
      link1LenCm * Math.sin(radShoulder) + link2LenCm * Math.sin(radElbow) + baseOffsetZCm;
    return height.toFixed(1);
  }, [radShoulder, radElbow]);

  // Torque loading calculations (Shoulder Joint Torque = link1_torque + link2_torque)
  const massLink1 = 0.5; // kg
  const massLink2 = grabbed ? 0.75 : 0.3; // kg (increases significantly when holding target block)

  const torque = useMemo(() => {
    const g = 9.81;
    const len1 = 0.25; // meters
    const len2 = 0.2; // meters

    // Joint Torque calculation
    const t =
      len1 * Math.cos(radShoulder) * massLink1 * g +
      (len1 * Math.cos(radShoulder) + len2 * Math.cos(radElbow)) * massLink2 * g;
    return t; // N·m
  }, [radShoulder, radElbow, massLink2]);

  // Simulated Current Draw
  const shoulderCurrent = useMemo(() => {
    const idleCurrent = 0.12; // 120mA idle
    const scaleFactor = 0.38; // Amps/N-m torque
    return idleCurrent + scaleFactor * Math.abs(torque);
  }, [torque]);

  // Snapping and Grab Physics Loop
  useEffect(() => {
    if (grabbed) {
      if (!gripperClosed) {
        // Drop block
        setGrabbed(false);
        setObjY(178); // snap to floor center
        setObjX(x3);
        pushLog("warn", "Claw opened. Object released. Applying gravity drop physics.");
      } else {
        // Move block with claw
        setObjX(x3);
        setObjY(y3 + 6); // hold slightly below claw center
      }
    } else {
      if (gripperClosed) {
        const dx = x3 - objX;
        const dy = y3 - objY;
        const dist = Math.hypot(dx, dy);
        if (dist < 18) {
          setGrabbed(true);
          setObjX(x3);
          setObjY(y3 + 6);
          pushLog("ok", "Pick Success! Target block locked in gripper.");
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x3, y3, gripperClosed, grabbed]);

  // Log slider changes
  const lastState = useRef({ base: baseAngle, shoulder: shoulderAngle, elbow: elbowAngle });
  useEffect(() => {
    const tid = setTimeout(() => {
      const state = lastState.current;
      if (
        state.base === baseAngle &&
        state.shoulder === shoulderAngle &&
        state.elbow === elbowAngle
      )
        return;
      lastState.current = { base: baseAngle, shoulder: shoulderAngle, elbow: elbowAngle };
      pushLog(
        "info",
        `Joint state update: Base=${baseAngle}°, Shoulder=${shoulderAngle}°, Elbow=${elbowAngle}°`,
      );
    }, 250);
    return () => clearTimeout(tid);
  }, [baseAngle, shoulderAngle, elbowAngle]);

  // Handle direct floor positioning
  const handleSvgFloorClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (grabbed) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 400;
    const clickY = ((e.clientY - rect.top) / rect.height) * 230;

    // If clicking close to the ground line (y=185), relocate block
    if (clickY > 165 && clickY < 210 && clickX > 60 && clickX < 360) {
      setObjX(clickX);
      setObjY(178);
      pushLog("info", `Target block repositioned to X = ${clickX.toFixed(0)}px`);
    }
  };

  // Auto scroll console
  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [logs]);

  // Warnings for high current
  const criticalLoad = shoulderCurrent > 0.45;

  return (
    <AppShell activeTab="lab">
      <div className="space-y-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card/60 p-6 backdrop-blur-xl shadow-lg">
          <LabTabs current="arm" />
          <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                Lab 08 · Kinematics
              </p>
              <h1 className="font-heading text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
                Robotic Arm Simulator
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Model a 3-DOF robotic arm. Adjust joints to compute forward 3D kinematics coordinates and test payload pickup torque loads.
              </p>
            </div>
            <button
              onClick={() => {
                setBaseAngle(0);
                setShoulderAngle(45);
                setElbowAngle(-30);
                setGripperClosed(false);
                setObjX(250);
                setObjY(178);
                setGrabbed(false);
                pushLog("ok", "System reset. Arm returned to home angles.");
              }}
              className="self-start sm:self-auto flex items-center gap-1.5 rounded-xl border border-white/10 bg-background/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground transition hover:border-primary/40 hover:text-foreground hover:shadow-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Arm
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* LEFT PANEL — Joint Sliders */}
          <div className="lg:col-span-4">
          <div
            className="h-full rounded-2xl border border-border bg-card p-4"
            style={{ boxShadow: "var(--shadow-neon-cyan)" }}
          >
            <PanelHeader
              icon={<Cog className="h-3.5 w-3.5" />}
              label="Joint Controls"
              accent="primary"
            />
            <p className="mt-2 text-xs text-muted-foreground leading-snug">
              Calibrate joint servo angles and grasp operations to manipulate coordinates.
            </p>

            <div className="mt-4 space-y-4">
              <JointSlider
                label="Base Angle (Azimuth)"
                min={-90}
                max={90}
                unit="°"
                value={baseAngle}
                color="var(--neon-cyan)"
                onChange={setBaseAngle}
              />
              <JointSlider
                label="Shoulder Joint"
                min={0}
                max={120}
                unit="°"
                value={shoulderAngle}
                color="var(--neon-amber)"
                onChange={setShoulderAngle}
              />
              <JointSlider
                label="Elbow Joint"
                min={-90}
                max={90}
                unit="°"
                value={elbowAngle}
                color="var(--neon-magenta)"
                onChange={setElbowAngle}
              />

              {/* Gripper Card */}
              <div
                className="flex items-center justify-between rounded-xl border bg-background/45 p-3 transition"
                style={{
                  borderColor: gripperClosed ? "var(--neon-lime)" : "var(--border)",
                  boxShadow: gripperClosed ? "0 0 10px rgba(40, 255, 100, 0.25)" : "none",
                }}
              >
                <div className="leading-tight">
                  <span className="font-mono text-xs font-extrabold text-foreground block">
                    Claw Gripper
                  </span>
                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
                    {gripperClosed ? "Closed" : "Open"}
                  </span>
                </div>
                <button
                  onClick={() => setGripperClosed(!gripperClosed)}
                  className="rounded-lg border-2 py-1 px-4 font-mono text-xs font-extrabold transition-all"
                  style={{
                    borderColor: gripperClosed ? "var(--neon-lime)" : "var(--border)",
                    background: gripperClosed
                      ? "color-mix(in oklab, var(--neon-lime) 14%, transparent)"
                      : "transparent",
                    color: gripperClosed ? "var(--neon-lime)" : "var(--muted-foreground)",
                    boxShadow: gripperClosed ? "0 0 10px var(--neon-lime)" : "none",
                  }}
                >
                  {gripperClosed ? "RELEASE" : "GRASP"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER PANEL — SVG Visual Schematic */}
        <div className="md:col-span-5">
          <div
            className="relative overflow-hidden rounded-2xl border border-border bg-card p-4"
            style={{
              boxShadow: criticalLoad ? "var(--shadow-neon-magenta)" : "var(--shadow-neon-cyan)",
            }}
          >
            <div className="flex items-center justify-between">
              <PanelHeader
                icon={<Sparkles className="h-3.5 w-3.5" />}
                label="Visual Simulator"
                accent="primary"
              />
              <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                Click floor to place target
              </span>
            </div>

            <div className="relative mt-3 rounded-xl border border-border bg-background/50 p-1">
              <svg
                viewBox="0 0 400 230"
                className="relative w-full"
                style={{ maxHeight: 280 }}
                onClick={handleSvgFloorClick}
              >
                <defs>
                  <radialGradient id="armGlow">
                    <stop offset="0%" stopColor="var(--neon-cyan)" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="var(--neon-cyan)" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="targetGlow">
                    <stop offset="0%" stopColor="var(--neon-amber)" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="var(--neon-amber)" stopOpacity="0" />
                  </radialGradient>
                  <pattern id="armGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path
                      d="M 20 0 L 0 0 0 20"
                      fill="none"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="0.5"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#armGrid)" rx="8" />

                {/* Ground floor line */}
                <line
                  x1="20"
                  y1="185"
                  x2="380"
                  y2="185"
                  stroke="oklch(0.28 0.05 270)"
                  strokeWidth="2.5"
                />

                {/* Wires glowing along link 1 & 2 */}
                <path
                  d={`M ${x1} ${y1} L ${x2} ${y2}`}
                  fill="none"
                  stroke="var(--neon-cyan)"
                  strokeWidth="3.5"
                  opacity={0.4 + 0.3 * Math.sin(radShoulder)}
                  style={{ filter: "drop-shadow(0 0 4px var(--neon-cyan))" }}
                />
                <path
                  d={`M ${x2} ${y2} L ${x3} ${y3}`}
                  fill="none"
                  stroke="var(--neon-magenta)"
                  strokeWidth="2.5"
                  opacity={0.4 + 0.3 * Math.sin(radElbow)}
                  style={{ filter: "drop-shadow(0 0 4px var(--neon-magenta))" }}
                />

                {/* Shoulder Base */}
                <rect
                  x="100"
                  y="185"
                  width="40"
                  height="15"
                  fill="oklch(0.24 0.04 270)"
                  stroke="var(--border)"
                  strokeWidth="1.5"
                  rx="3"
                />
                <line x1="120" y1="185" x2="120" y2="178" stroke="var(--border)" strokeWidth="4" />

                {/* Target block */}
                <g
                  transform={`translate(${objX - 7}, ${objY - 7})`}
                  className="select-none pointer-events-none"
                >
                  {grabbed ? (
                    <circle
                      cx="7"
                      cy="7"
                      r="10"
                      fill="url(#targetGlow)"
                      className="animate-pulse"
                    />
                  ) : (
                    <rect
                      x="0"
                      y="0"
                      width="14"
                      height="14"
                      rx="2"
                      fill="var(--card)"
                      stroke="var(--neon-amber)"
                      strokeWidth="1.5"
                      style={{ filter: "drop-shadow(0 0 5px var(--neon-amber))" }}
                    />
                  )}
                  {grabbed && (
                    <rect
                      x="0"
                      y="0"
                      width="14"
                      height="14"
                      rx="2"
                      fill="var(--neon-lime)"
                      stroke="var(--neon-lime)"
                      strokeWidth="1"
                    />
                  )}
                </g>

                {/* Link 1 (Shoulder to Elbow link body) */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="oklch(0.97 0.02 220)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="oklch(0.18 0.04 270)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Link 2 (Elbow to Wrist link body) */}
                <line
                  x1={x2}
                  y1={y2}
                  x2={x3}
                  y2={y3}
                  stroke="oklch(0.97 0.02 220)"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <line
                  x1={x2}
                  y1={y2}
                  x2={x3}
                  y2={y3}
                  stroke="oklch(0.18 0.04 270)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Shoulder Pivot joint */}
                <circle
                  cx={x1}
                  cy={y1}
                  r="7.5"
                  fill="var(--card)"
                  stroke="var(--neon-cyan)"
                  strokeWidth="2"
                />
                <circle cx={x1} cy={y1} r="2.5" fill="var(--neon-cyan)" />

                {/* Elbow Pivot joint */}
                <circle
                  cx={x2}
                  cy={y2}
                  r="6"
                  fill="var(--card)"
                  stroke="var(--neon-magenta)"
                  strokeWidth="1.8"
                />
                <circle cx={x2} cy={y2} r="2" fill="var(--neon-magenta)" />

                {/* Wrist Pivot & Claw Gripper */}
                <g
                  transform={`translate(${x3}, ${y3}) rotate(${-((shoulderAngle + elbowAngle) * 180) / Math.PI})`}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="4.5"
                    fill="oklch(0.18 0.04 270)"
                    stroke="var(--border)"
                    strokeWidth="1"
                  />
                  {/* Upper Claw Claw */}
                  <path
                    d={gripperClosed ? "M 0 0 C 4 -3, 8 -3, 12 -1" : "M 0 0 C 4 -6, 8 -6, 12 -4"}
                    stroke={grabbed ? "var(--neon-lime)" : "var(--neon-cyan)"}
                    strokeWidth="2.2"
                    fill="none"
                    strokeLinecap="round"
                  />
                  {/* Lower Claw Claw */}
                  <path
                    d={gripperClosed ? "M 0 0 C 4 3, 8 3, 12 1" : "M 0 0 C 4 6, 8 6, 12 4"}
                    stroke={grabbed ? "var(--neon-lime)" : "var(--neon-cyan)"}
                    strokeWidth="2.2"
                    fill="none"
                    strokeLinecap="round"
                  />
                </g>

                {/* Azimuth Radar Scope overlay */}
                <g transform="translate(355, 40)">
                  <circle r="18" fill="none" stroke="oklch(0.3 0.04 270)" strokeWidth="1" />
                  <circle r="18" fill="rgba(40, 240, 100, 0.03)" />
                  <path
                    d="M -13 -13 A 18 18 0 0 1 13 -13 L 0 0 Z"
                    fill="none"
                    stroke="oklch(0.4 0.04 270)"
                    strokeWidth="0.5"
                    strokeDasharray="1.5 1.5"
                  />
                  <line
                    x1="0"
                    y1="0"
                    x2={Math.sin(radBase) * 16}
                    y2={-Math.cos(radBase) * 16}
                    stroke="var(--neon-cyan)"
                    strokeWidth="2"
                    style={{ filter: "drop-shadow(0 0 3px var(--neon-cyan))" }}
                  />
                  <circle cx="0" cy="0" r="1.5" fill="var(--neon-cyan)" />
                  <text
                    y="25"
                    textAnchor="middle"
                    fill="var(--muted-foreground)"
                    className="font-mono text-[7px] font-bold uppercase tracking-wider"
                  >
                    Base angle
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL — Kinematics Telemetry & Load */}
        <div className="md:col-span-3">
          <div
            className="h-full rounded-2xl border border-border bg-card p-4"
            style={{ boxShadow: "var(--shadow-neon-magenta)" }}
          >
            <PanelHeader
              icon={<Activity className="h-3.5 w-3.5" />}
              label="Arm Telemetry"
              accent="secondary"
            />
            <p className="mt-2 text-[10px] text-muted-foreground leading-snug">
              Calculated coordinates solved in real-time using Forward Kinematics.
            </p>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-border bg-background/50 p-2.5">
                <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                  Coordinates (X, Y, Z)
                </span>
                <div className="mt-1 font-mono text-base font-extrabold flex justify-between tracking-wide">
                  <span className="text-[color:var(--neon-cyan)]">
                    X: {fwdX} <span className="text-[10px] text-muted-foreground">cm</span>
                  </span>
                  <span className="text-[color:var(--neon-cyan)]">
                    Y: {fwdY} <span className="text-[10px] text-muted-foreground">cm</span>
                  </span>
                  <span className="text-[color:var(--neon-cyan)]">
                    Z: {fwdZ} <span className="text-[10px] text-muted-foreground">cm</span>
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-background/50 p-2.5">
                <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                  Servo Current Load
                </span>
                <div
                  className="mt-1 font-mono text-2xl font-extrabold flex items-baseline gap-1"
                  style={{ color: criticalLoad ? "var(--destructive)" : "var(--neon-lime)" }}
                >
                  {shoulderCurrent.toFixed(3)}
                  <span className="text-xs text-muted-foreground font-bold">A</span>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-background/50 p-2.5">
                <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                  Shoulder Torque
                </span>
                <div className="mt-1 font-mono text-sm font-extrabold text-foreground flex items-baseline gap-1">
                  {Math.abs(torque).toFixed(2)}
                  <span className="text-[10px] text-muted-foreground">N·m</span>
                </div>
              </div>
            </div>

            {criticalLoad && (
              <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-destructive/50 bg-destructive/10 p-2 text-[9px] text-destructive leading-snug animate-pulse">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                  <strong>OVERCURRENT LOAD TRIGGERED:</strong> High shoulder gravity torque. Engage
                  elbow counterbalance or release block!
                </span>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM PANEL — Telemetry Diagnostics Console */}
        <div className="md:col-span-12">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <PanelHeader
                icon={<Bug className="h-3.5 w-3.5" />}
                label="Diagnostics Logger"
                accent="lime"
              />
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {logs.length} events
              </span>
            </div>
            <div
              ref={consoleRef}
              className="mt-2 max-h-40 overflow-auto rounded-lg border border-border bg-background/70 p-3 font-mono text-[11px] leading-relaxed"
            >
              {logs.map((l) => (
                <div key={l.id} className="flex gap-2">
                  <span className="text-muted-foreground/60">{String(l.id).padStart(3, "0")}</span>
                  <span
                    style={{
                      color:
                        l.level === "ok"
                          ? "var(--neon-lime)"
                          : l.level === "warn"
                            ? "var(--neon-amber)"
                            : l.level === "crit"
                              ? "var(--destructive)"
                              : "var(--neon-cyan)",
                    }}
                  >
                    {l.level === "ok"
                      ? "OK   >"
                      : l.level === "warn"
                        ? "WARN >"
                        : l.level === "crit"
                          ? "FAULT>"
                          : "INFO >"}
                  </span>
                  <span className="flex-1 text-foreground/90">{l.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        </section>
      </div>
    </AppShell>
  );
}

function JointSlider({
  label,
  min,
  max,
  unit,
  value,
  color,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  unit: string;
  value: number;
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
          {value}
          <span className="ml-0.5 text-xs text-muted-foreground">{unit}</span>
        </span>
      </div>
      <div
        className="relative mt-2 h-2 rounded-full"
        style={{ background: "color-mix(in oklab, var(--border) 70%, transparent)" }}
      >
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 10px ${color}` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value, 10))}
          className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-white"
        />
      </div>
      <div className="mt-1 flex justify-between text-[8px] font-mono text-muted-foreground/60">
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
