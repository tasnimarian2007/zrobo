import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { LabTabs } from "@/components/zrobo/LabTabs";
import { TiltCard } from "@/components/zrobo/TiltCard";
import { Workflow, Bug, ToggleLeft, ToggleRight, Sparkles, Check, Info, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/lab/gates")({
  head: () => ({ meta: [{ title: "Logic Gate Sandbox — ZRobo" }] }),
  component: LogicGateLab,
});

type LogLine = { id: number; text: string; level: "info" | "warn" | "ok" };
type Gate1Type = "AND" | "OR" | "XOR" | "NAND";
type Gate2Type = "AND" | "OR" | "XOR" | "NOR";

function computeGate(type: string, in1: number, in2: number): number {
  switch (type) {
    case "AND":
      return in1 && in2 ? 1 : 0;
    case "OR":
      return in1 || in2 ? 1 : 0;
    case "XOR":
      return in1 !== in2 ? 1 : 0;
    case "NAND":
      return !(in1 && in2) ? 1 : 0;
    case "NOR":
      return !(in1 || in2) ? 1 : 0;
    default:
      return 0;
  }
}

function LogicGateLab() {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const [c, setC] = useState(false);
  const [gate1, setGate1] = useState<Gate1Type>("AND");
  const [gate2, setGate2] = useState<Gate2Type>("OR");

  const [logs, setLogs] = useState<LogLine[]>([
    { id: 1, text: "Logic Gate Board initialized. Pin A, B, C nominal.", level: "info" },
  ]);
  const logIdRef = useRef(1);
  const consoleRef = useRef<HTMLDivElement>(null);

  const valA = a ? 1 : 0;
  const valB = b ? 1 : 0;
  const valC = c ? 1 : 0;
  const valG1 = useMemo(() => computeGate(gate1, valA, valB), [gate1, valA, valB]);
  const valOut = useMemo(() => computeGate(gate2, valG1, valC), [gate2, valG1, valC]);

  const pushLog = (level: LogLine["level"], text: string) => {
    logIdRef.current += 1;
    setLogs((prev) => [...prev.slice(-45), { id: logIdRef.current, text, level }]);
  };

  const handleToggleInput = (pin: "A" | "B" | "C") => {
    if (pin === "A") {
      setA((prev) => {
        const next = !prev;
        pushLog("info", `Input A toggled to: [${next ? 1 : 0}]`);
        return next;
      });
    } else if (pin === "B") {
      setB((prev) => {
        const next = !prev;
        pushLog("info", `Input B toggled to: [${next ? 1 : 0}]`);
        return next;
      });
    } else {
      setC((prev) => {
        const next = !prev;
        pushLog("info", `Input C toggled to: [${next ? 1 : 0}]`);
        return next;
      });
    }
  };

  const gate1List: Gate1Type[] = ["AND", "OR", "XOR", "NAND"];
  const cycleGate1 = () => {
    const curIdx = gate1List.indexOf(gate1);
    const nextGate = gate1List[(curIdx + 1) % gate1List.length];
    setGate1(nextGate);
    pushLog("warn", `Gate 1 operator changed to [${nextGate}]`);
  };

  const gate2List: Gate2Type[] = ["AND", "OR", "XOR", "NOR"];
  const cycleGate2 = () => {
    const curIdx = gate2List.indexOf(gate2);
    const nextGate = gate2List[(curIdx + 1) % gate2List.length];
    setGate2(nextGate);
    pushLog("warn", `Gate 2 operator changed to [${nextGate}]`);
  };

  // Auto scroll logs
  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [logs]);

  // Log final output changes
  const prevOut = useRef(valOut);
  useEffect(() => {
    if (prevOut.current !== valOut) {
      prevOut.current = valOut;
      pushLog(valOut ? "ok" : "info", `Telemetry change: Board Output Y -> [${valOut}]`);
    }
  }, [valOut]);

  // Generate truth table rows
  const truthRows = useMemo(() => {
    const rows = [];
    for (let rA = 0; rA <= 1; rA++) {
      for (let rB = 0; rB <= 1; rB++) {
        for (let rC = 0; rC <= 1; rC++) {
          const g1 = computeGate(gate1, rA, rB);
          const out = computeGate(gate2, g1, rC);
          rows.push({ a: rA, b: rB, c: rC, g1, out });
        }
      }
    }
    return rows;
  }, [gate1, gate2]);

  const getWireStyle = (isActive: boolean, activeColor = "var(--neon-lime)") => ({
    stroke: isActive ? activeColor : "oklch(0.3 0.04 270)",
    strokeWidth: isActive ? "3" : "1.8",
    filter: isActive ? `drop-shadow(0 0 4px ${activeColor})` : "none",
    transition: "all 0.3s ease",
  });

  return (
    <AppShell activeTab="lab">
      <div className="space-y-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card/60 p-6 backdrop-blur-xl shadow-lg">
          <LabTabs current="gates" />
          <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                Lab 07 · Digital Logic
              </p>
              <h1 className="font-heading text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
                Visual Logic Gate Sandbox
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Cycle gate types and toggle inputs directly in the diagram. Observe signals propagate through logic channels in real time.
              </p>
            </div>
            <button
              onClick={() => {
                setA(false);
                setB(false);
                setC(false);
                setGate1("AND");
                setGate2("OR");
                pushLog("ok", "Sandbox reset to AND/OR defaults.");
              }}
              className="self-start sm:self-auto flex items-center gap-1.5 rounded-xl border border-white/10 bg-background/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground transition hover:border-primary/40 hover:text-foreground hover:shadow-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Gates
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* LEFT PANEL — Control Toggles */}
          <div className="lg:col-span-3">
          <div
            className="h-full rounded-2xl border border-border bg-card p-4"
            style={{ boxShadow: "var(--shadow-neon-cyan)" }}
          >
            <PanelHeader
              icon={<Workflow className="h-3.5 w-3.5" />}
              label="Logic Inputs"
              accent="primary"
            />
            <p className="mt-2 text-xs text-muted-foreground leading-snug">
              Toggle binary switches to send voltage inputs A, B, and C to the logic network.
            </p>

            <div className="mt-4 space-y-3">
              <InputCard
                pin="A"
                active={a}
                onToggle={() => handleToggleInput("A")}
                color="var(--neon-lime)"
              />
              <InputCard
                pin="B"
                active={b}
                onToggle={() => handleToggleInput("B")}
                color="var(--neon-lime)"
              />
              <InputCard
                pin="C"
                active={c}
                onToggle={() => handleToggleInput("C")}
                color="var(--neon-lime)"
              />
            </div>

            <div className="mt-4 rounded-xl border border-border bg-background/40 p-3 text-[10px] text-muted-foreground leading-relaxed">
              <p className="flex items-center gap-1.5 font-bold uppercase tracking-widest text-foreground mb-1">
                <Info className="h-3 w-3" /> Gate cheat-sheet
              </p>
              <ul className="space-y-1 font-mono text-[9px]">
                <li>
                  <span className="text-[color:var(--neon-cyan)]">AND</span>: Output 1 only if all
                  inputs are 1
                </li>
                <li>
                  <span className="text-[color:var(--neon-magenta)]">OR</span>: Output 1 if any
                  input is 1
                </li>
                <li>
                  <span className="text-[color:var(--neon-lime)]">XOR</span>: Output 1 only if
                  inputs are different
                </li>
                <li>
                  <span className="text-[color:var(--neon-amber)]">NAND/NOR</span>: Inverted AND/OR
                  behaviors
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* CENTER PANEL — SVG Schematic Diagram */}
        <div className="md:col-span-6">
          <div
            className="relative overflow-hidden rounded-2xl border border-border bg-card p-4"
            style={{ boxShadow: valOut ? "var(--shadow-neon-lime)" : "var(--shadow-neon-cyan)" }}
          >
            <div className="flex items-center justify-between">
              <PanelHeader
                icon={<Sparkles className="h-3.5 w-3.5" />}
                label="Schematic Board"
                accent="primary"
              />
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Active Circuit
              </span>
            </div>

            <div className="relative mt-3 rounded-xl border border-border bg-background/50 p-2">
              <svg viewBox="0 0 440 220" className="relative w-full" style={{ maxHeight: 280 }}>
                <defs>
                  <radialGradient id="ledGlow">
                    <stop offset="0%" stopColor="var(--neon-lime)" stopOpacity="0.9" />
                    <stop offset="55%" stopColor="var(--neon-lime)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="var(--neon-lime)" stopOpacity="0" />
                  </radialGradient>
                  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path
                      d="M 20 0 L 0 0 0 20"
                      fill="none"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="0.5"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" rx="8" />

                {/* Circuit Wiring Paths (glowing conditionally) */}
                <path
                  d="M 45 40 C 90 40, 90 65, 140 65"
                  fill="none"
                  style={getWireStyle(a, "var(--neon-lime)")}
                />
                <path
                  d="M 45 110 C 90 110, 90 85, 140 85"
                  fill="none"
                  style={getWireStyle(b, "var(--neon-lime)")}
                />
                <path
                  d="M 200 75 C 235 75, 235 120, 270 120"
                  fill="none"
                  style={getWireStyle(valG1 === 1, "var(--neon-cyan)")}
                />
                <path
                  d="M 45 180 C 160 180, 160 140, 270 140"
                  fill="none"
                  style={getWireStyle(c, "var(--neon-lime)")}
                />
                <path
                  d="M 330 130 L 380 130"
                  fill="none"
                  style={getWireStyle(valOut === 1, "var(--neon-lime)")}
                />

                {/* Input node interactive circle buttons */}
                <g
                  transform="translate(30, 40)"
                  className="cursor-pointer select-none group"
                  onClick={() => handleToggleInput("A")}
                >
                  <circle
                    r="16"
                    fill={a ? "var(--neon-lime)" : "oklch(0.2 0.03 270)"}
                    stroke={a ? "var(--neon-lime)" : "var(--border)"}
                    strokeWidth="1.5"
                    className="transition-all duration-300 group-hover:scale-105"
                  />
                  <text
                    y="3.5"
                    textAnchor="middle"
                    fill={a ? "oklch(0.14 0.03 270)" : "var(--foreground)"}
                    className="font-mono text-[9px] font-extrabold"
                  >
                    A:{valA}
                  </text>
                </g>

                <g
                  transform="translate(30, 110)"
                  className="cursor-pointer select-none group"
                  onClick={() => handleToggleInput("B")}
                >
                  <circle
                    r="16"
                    fill={b ? "var(--neon-lime)" : "oklch(0.2 0.03 270)"}
                    stroke={b ? "var(--neon-lime)" : "var(--border)"}
                    strokeWidth="1.5"
                    className="transition-all duration-300 group-hover:scale-105"
                  />
                  <text
                    y="3.5"
                    textAnchor="middle"
                    fill={b ? "oklch(0.14 0.03 270)" : "var(--foreground)"}
                    className="font-mono text-[9px] font-extrabold"
                  >
                    B:{valB}
                  </text>
                </g>

                <g
                  transform="translate(30, 180)"
                  className="cursor-pointer select-none group"
                  onClick={() => handleToggleInput("C")}
                >
                  <circle
                    r="16"
                    fill={c ? "var(--neon-lime)" : "oklch(0.2 0.03 270)"}
                    stroke={c ? "var(--neon-lime)" : "var(--border)"}
                    strokeWidth="1.5"
                    className="transition-all duration-300 group-hover:scale-105"
                  />
                  <text
                    y="3.5"
                    textAnchor="middle"
                    fill={c ? "oklch(0.14 0.03 270)" : "var(--foreground)"}
                    className="font-mono text-[9px] font-extrabold"
                  >
                    C:{valC}
                  </text>
                </g>

                {/* Gate 1 Interactive Box */}
                <g
                  transform="translate(140, 50)"
                  className="cursor-pointer select-none group"
                  onClick={cycleGate1}
                >
                  <rect
                    x="0"
                    y="0"
                    width="60"
                    height="50"
                    rx="8"
                    fill="var(--card)"
                    stroke={valG1 ? "var(--neon-cyan)" : "var(--border)"}
                    strokeWidth="1.8"
                    className="transition-all duration-300 group-hover:stroke-primary"
                  />
                  <text
                    x="30"
                    y="24"
                    textAnchor="middle"
                    fill="var(--foreground)"
                    className="font-mono text-xs font-bold"
                  >
                    {gate1}
                  </text>
                  <text
                    x="30"
                    y="38"
                    textAnchor="middle"
                    fill="var(--muted-foreground)"
                    className="text-[7px] font-bold uppercase tracking-wider"
                  >
                    GATE 1
                  </text>
                  {/* tiny input dots */}
                  <circle cx="0" cy="15" r="2.5" fill={a ? "var(--neon-lime)" : "var(--border)"} />
                  <circle cx="0" cy="35" r="2.5" fill={b ? "var(--neon-lime)" : "var(--border)"} />
                  {/* tiny output dot */}
                  <circle
                    cx="60"
                    cy="25"
                    r="2.5"
                    fill={valG1 ? "var(--neon-cyan)" : "var(--border)"}
                  />
                </g>

                {/* Gate 2 Interactive Box */}
                <g
                  transform="translate(270, 105)"
                  className="cursor-pointer select-none group"
                  onClick={cycleGate2}
                >
                  <rect
                    x="0"
                    y="0"
                    width="60"
                    height="50"
                    rx="8"
                    fill="var(--card)"
                    stroke={valOut ? "var(--neon-magenta)" : "var(--border)"}
                    strokeWidth="1.8"
                    className="transition-all duration-300 group-hover:stroke-secondary"
                  />
                  <text
                    x="30"
                    y="24"
                    textAnchor="middle"
                    fill="var(--foreground)"
                    className="font-mono text-xs font-bold"
                  >
                    {gate2}
                  </text>
                  <text
                    x="30"
                    y="38"
                    textAnchor="middle"
                    fill="var(--muted-foreground)"
                    className="text-[7px] font-bold uppercase tracking-wider"
                  >
                    GATE 2
                  </text>
                  {/* tiny input dots */}
                  <circle
                    cx="0"
                    cy="15"
                    r="2.5"
                    fill={valG1 ? "var(--neon-cyan)" : "var(--border)"}
                  />
                  <circle cx="0" cy="35" r="2.5" fill={c ? "var(--neon-lime)" : "var(--border)"} />
                  {/* tiny output dot */}
                  <circle
                    cx="60"
                    cy="25"
                    r="2.5"
                    fill={valOut ? "var(--neon-lime)" : "var(--border)"}
                  />
                </g>

                {/* Output LED */}
                <g transform="translate(395, 130)" className="select-none">
                  {valOut === 1 && (
                    <circle
                      r="22"
                      fill="url(#ledGlow)"
                      className="animate-pulse"
                      style={{ opacity: 0.8 }}
                    />
                  )}
                  <circle
                    r="12"
                    fill={valOut === 1 ? "var(--neon-lime)" : "oklch(0.24 0.02 0)"}
                    stroke={valOut === 1 ? "var(--neon-lime)" : "oklch(0.45 0.03 20)"}
                    strokeWidth="2"
                  />
                  <circle cx="-3" cy="-3" r="3.5" fill="white" opacity="0.35" />
                  <text
                    y="28"
                    textAnchor="middle"
                    fill={valOut === 1 ? "var(--neon-lime)" : "var(--muted-foreground)"}
                    className="font-mono text-[8px] font-bold uppercase tracking-widest"
                  >
                    LED Y
                  </text>
                </g>
              </svg>
            </div>

            <div className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              <span>
                Gate 1 Out: <span className="text-foreground">{valG1}</span>
              </span>
              <span>
                Output LED Y:{" "}
                <span className={valOut ? "text-[color:var(--neon-lime)]" : "text-foreground"}>
                  {valOut}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL — Dynamically Computed Truth Table */}
        <div className="lg:col-span-3">
          <div
            className="h-full rounded-2xl border border-border bg-card p-4"
            style={{ boxShadow: "var(--shadow-neon-magenta)" }}
          >
            <PanelHeader
              icon={<Check className="h-3.5 w-3.5" />}
              label="Truth Table"
              accent="secondary"
            />
            <p className="mt-2 text-[10px] text-muted-foreground leading-snug">
              Highlighted row corresponds to active switch combination states.
            </p>

            <div className="mt-3 overflow-hidden rounded-xl border border-border bg-background/50">
              <table className="w-full border-collapse font-mono text-[10px] text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-muted-foreground">
                    <th className="py-1.5 px-2">A</th>
                    <th className="py-1.5 px-2">B</th>
                    <th className="py-1.5 px-2">C</th>
                    <th className="py-1.5 px-2">G1</th>
                    <th className="py-1.5 px-2 text-right">OUT</th>
                  </tr>
                </thead>
                <tbody>
                  {truthRows.map((row, i) => {
                    const isActiveRow = row.a === valA && row.b === valB && row.c === valC;
                    return (
                      <tr
                        key={i}
                        className={`transition-colors border-b border-border/40 last:border-b-0 ${
                          isActiveRow
                            ? "bg-primary/20 text-primary font-bold shadow-inner"
                            : "text-muted-foreground hover:bg-background/25"
                        }`}
                        style={isActiveRow ? { textShadow: "0 0 4px var(--neon-cyan)" } : undefined}
                      >
                        <td className="py-1.5 px-2">{row.a}</td>
                        <td className="py-1.5 px-2">{row.b}</td>
                        <td className="py-1.5 px-2">{row.c}</td>
                        <td className="py-1.5 px-2">{row.g1}</td>
                        <td
                          className="py-1.5 px-2 text-right font-bold"
                          style={{
                            color: isActiveRow
                              ? "var(--primary)"
                              : row.out
                                ? "var(--neon-lime)"
                                : undefined,
                          }}
                        >
                          {row.out}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* BOTTOM PANEL — Telemetry Diagnostic Console */}
        <div className="lg:col-span-12">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <PanelHeader
                icon={<Bug className="h-3.5 w-3.5" />}
                label="Telemetry Logs"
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
                            : "var(--neon-cyan)",
                    }}
                  >
                    {l.level === "ok" ? "OK   >" : l.level === "warn" ? "WARN >" : "INFO >"}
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

function InputCard({
  pin,
  active,
  onToggle,
  color,
}: {
  pin: string;
  active: boolean;
  onToggle: () => void;
  color: string;
}) {
  return (
    <div
      className="flex items-center justify-between rounded-xl border bg-background/40 p-3 transition"
      style={{
        borderColor: active ? color : "var(--border)",
        boxShadow: active ? `0 0 10px color-mix(in oklab, ${color} 35%, transparent)` : "none",
      }}
    >
      <span className="font-mono text-xs font-extrabold text-foreground">Pin Input {pin}</span>
      <button
        onClick={onToggle}
        className="flex items-center gap-1 cursor-pointer transition hover:opacity-85"
        style={{ color: active ? color : "var(--muted-foreground)" }}
        aria-label={`Toggle Input ${pin}`}
      >
        {active ? (
          <ToggleRight className="h-7 w-7" strokeWidth={2.5} />
        ) : (
          <ToggleLeft className="h-7 w-7" strokeWidth={2.5} />
        )}
      </button>
    </div>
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
