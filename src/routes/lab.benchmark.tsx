import { createFileRoute } from "@tanstack/react-router";
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { LabTabs } from "@/components/zrobo/LabTabs";
import { Cpu, Bug, Gauge, ToggleRight, ToggleLeft, Activity, Zap, BarChart3, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/lab/benchmark")({
  head: () => ({ meta: [{ title: "MCU Benchmark — ZRobo" }] }),
  component: BenchmarkLab,
});

/* ═══════════════════════════════════════════════════════════════════════
   TYPE & CONSTANT DEFINITIONS
   ═══════════════════════════════════════════════════════════════════════ */

type LogLine = {
  id: number;
  level: "info" | "warn" | "dma" | "jitter" | "fatal" | "ok";
  text: string;
};

/** MCU profile definitions with computation characteristics */
const MCU_PROFILES = {
  uno: {
    label: "Arduino Uno",
    arch: "ATmega328P · 8-bit AVR",
    clockMhz: 16,
    color: "oklch(0.72 0.19 145)", // teal-green
    baseOpsPerSec: 500_000, // ~500K integer ops/sec (no FPU, 8-bit)
    scalingExponent: 1.45, // exponential degradation at high load
  },
  stm32: {
    label: "STM32 Blue Pill",
    arch: "STM32F103 · 32-bit ARM Cortex-M3",
    clockMhz: 72,
    color: "oklch(0.68 0.22 250)", // electric blue
    baseOpsPerSec: 18_000_000, // 18M ops/sec
    scalingExponent: 1.0, // linear
    dmaFloorMs: 0.8, // flat optimized latency with DMA
  },
  teensy: {
    label: "Teensy 4.1",
    arch: "NXP i.MX RT1062 · 32-bit ARM Cortex-M7 + FPU",
    clockMhz: 600,
    color: "oklch(0.82 0.22 75)", // amber-gold
    baseOpsPerSec: 200_000_000, // 200M ops/sec with FPU pipeline
    scalingExponent: 1.0,
  },
  rpi5: {
    label: "Raspberry Pi 5",
    arch: "Broadcom BCM2712 · 64-bit ARM Cortex-A76 @ 2.4GHz (Linux)",
    clockMhz: 2400,
    color: "oklch(0.7 0.28 330)", // magenta-pink
    baseOpsPerSec: 800_000_000, // 800M ops/sec raw
    scalingExponent: 1.0,
  },
} as const;

type McuKey = keyof typeof MCU_PROFILES;
const MCU_KEYS: McuKey[] = ["uno", "stm32", "teensy", "rpi5"];

const LOAD_MIN = 1_000;
const LOAD_MAX = 10_000_000;
const NOISE_MIN = 0;
const NOISE_MAX = 80;

/* ═══════════════════════════════════════════════════════════════════════
   COMPUTATION ENGINE
   ═══════════════════════════════════════════════════════════════════════ */

function computeExecTimeMs(
  key: McuKey,
  load: number,
  dma: boolean,
  osNoisePct: number,
  jitterSeed: number,
): number {
  const profile = MCU_PROFILES[key];

  // DMA bypass for STM32
  if (key === "stm32" && dma) {
    return MCU_PROFILES.stm32.dmaFloorMs;
  }

  // Base time = (load ^ exponent) / opsPerSec * 1000
  const effectiveLoad = Math.pow(load, profile.scalingExponent);
  let timeMs = (effectiveLoad / profile.baseOpsPerSec) * 1000;

  // Raspberry Pi: add OS jitter — high-frequency random deviation
  if (key === "rpi5" && osNoisePct > 0) {
    const noiseFactor = osNoisePct / 100;
    // Jitter: random deviation between -50% and +200% of noise factor
    const jitter =
      Math.sin(jitterSeed * 7.37) * 0.5 +
      Math.cos(jitterSeed * 13.91) * 0.35 +
      Math.sin(jitterSeed * 29.13) * 0.15;
    const deviation = 1 + noiseFactor * jitter * 2.5;
    timeMs *= Math.max(0.3, deviation);
    // Context switch overhead: base latency floor added by OS scheduler
    timeMs += noiseFactor * 0.6;
  }

  return Math.max(0.001, timeMs);
}

function formatTime(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
  if (ms >= 1) return `${ms.toFixed(2)} ms`;
  return `${(ms * 1000).toFixed(1)} µs`;
}

function formatLoadShort(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

/* ═══════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════════════ */

function BenchmarkLab() {
  const [load, setLoad] = useState(100_000);
  const [dma, setDma] = useState(false);
  const [osNoise, setOsNoise] = useState(15);
  const [logs, setLogs] = useState<LogLine[]>([
    {
      id: 1,
      level: "info",
      text: "[boot] MCU Benchmark Engine v1.0 initialized. Awaiting workload parameters.",
    },
    {
      id: 2,
      level: "info",
      text: "Profiling 4 targets: Uno (8-bit), STM32 (32-bit), Teensy (FPU), RPi5 (Linux SBC).",
    },
  ]);
  const logIdRef = useRef(2);
  const consoleRef = useRef<HTMLDivElement>(null);
  const prevDmaRef = useRef(dma);
  const prevLoadRef = useRef(load);
  const prevNoiseRef = useRef(osNoise);

  // Jitter seed: animated counter for RPi5 bar fluctuation
  const [jitterSeed, setJitterSeed] = useState(0);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setJitterSeed((s) => s + 0.15);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pushLog = useCallback((level: LogLine["level"], text: string) => {
    logIdRef.current += 1;
    const id = logIdRef.current;
    setLogs((prev) => [...prev.slice(-80), { id, level, text }]);
  }, []);

  // Compute execution times for all MCUs
  const results = useMemo(() => {
    return MCU_KEYS.map((key) => ({
      key,
      ...MCU_PROFILES[key],
      timeMs: computeExecTimeMs(key, load, dma, osNoise, jitterSeed),
    }));
  }, [load, dma, osNoise, jitterSeed]);

  // The maximum bar height is pegged to the slowest MCU for scaling
  const maxTimeMs = useMemo(() => Math.max(...results.map((r) => r.timeMs), 0.01), [results]);

  // Log DMA toggle
  useEffect(() => {
    if (prevDmaRef.current === dma) return;
    prevDmaRef.current = dma;
    if (dma) {
      pushLog(
        "dma",
        "DMA BYPASS: Data routed straight to RAM. CPU core utilization stabilized at 4%.",
      );
      pushLog(
        "ok",
        `STM32 latency pinned → ${MCU_PROFILES.stm32.dmaFloorMs} ms (DMA fast-path active).`,
      );
    } else {
      pushLog(
        "info",
        "DMA controller disengaged. STM32 reverts to software-managed memory transfers.",
      );
    }
  }, [dma, pushLog]);

  // Log load changes (debounced)
  useEffect(() => {
    const tid = setTimeout(() => {
      if (prevLoadRef.current === load) return;
      prevLoadRef.current = load;
      pushLog("info", `Workload updated → ${formatLoadShort(load)} matrix ops across all targets.`);
      // Check if Uno is struggling
      const unoTime = computeExecTimeMs("uno", load, dma, osNoise, 0);
      if (unoTime > 5000) {
        pushLog(
          "fatal",
          `WARN: Arduino Uno projected exec time ${formatTime(unoTime)} — 8-bit thermal ceiling exceeded.`,
        );
      } else if (unoTime > 500) {
        pushLog(
          "warn",
          `Uno bottleneck: 8-bit ALU struggling at ${formatTime(unoTime)} for ${formatLoadShort(load)} ops.`,
        );
      }
    }, 250);
    return () => clearTimeout(tid);
  }, [load, dma, osNoise, pushLog]);

  // Log OS noise changes (debounced)
  useEffect(() => {
    const tid = setTimeout(() => {
      if (prevNoiseRef.current === osNoise) return;
      prevNoiseRef.current = osNoise;
      if (osNoise > 50) {
        pushLog(
          "jitter",
          `JITTER ALERT: Linux scheduler noise at ${osNoise}% — RPi5 latency becoming non-deterministic.`,
        );
      } else if (osNoise > 0) {
        pushLog(
          "info",
          `OS background interrupt level set → ${osNoise}%. RPi5 jitter injection active.`,
        );
      } else {
        pushLog("ok", "OS noise zeroed. RPi5 operating in near-RTOS deterministic mode.");
      }
    }, 300);
    return () => clearTimeout(tid);
  }, [osNoise, pushLog]);

  // Periodic telemetry tick
  useEffect(() => {
    const id = setInterval(() => {
      const fastest = results.reduce((a, b) => (a.timeMs < b.timeMs ? a : b));
      const slowest = results.reduce((a, b) => (a.timeMs > b.timeMs ? a : b));
      pushLog(
        "info",
        `benchmark :: fastest=${fastest.label} (${formatTime(fastest.timeMs)}) · slowest=${slowest.label} (${formatTime(slowest.timeMs)}) · spread=${(slowest.timeMs / Math.max(fastest.timeMs, 0.001)).toFixed(1)}x`,
      );
    }, 4000);
    return () => clearInterval(id);
  }, [results, pushLog]);

  // Auto-scroll console
  useEffect(() => {
    if (consoleRef.current) consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
  }, [logs]);

  const resetBenchmark = () => {
    setLoad(100_000);
    setDma(false);
    setOsNoise(15);
    pushLog("ok", "Benchmark suite reset to baseline workload (100K ops).");
  };

  return (
    <AppShell activeTab="lab">
      <div className="space-y-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card/60 p-6 backdrop-blur-xl shadow-lg">
          <LabTabs current="benchmark" />
          <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                Lab 06 · Compute
              </p>
              <h1 className="font-heading text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
                MCU Benchmark Engine
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Simulate processing latency across <span className="text-primary font-semibold">8-bit</span>,{" "}
                <span style={{ color: MCU_PROFILES.stm32.color }} className="font-semibold">32-bit ARM</span>,{" "}
                <span style={{ color: MCU_PROFILES.teensy.color }} className="font-semibold">FPU</span>, and{" "}
                <span style={{ color: MCU_PROFILES.rpi5.color }} className="font-semibold">SBC Linux</span> architectures.
              </p>
            </div>
            <button
              onClick={resetBenchmark}
              className="self-start sm:self-auto flex items-center gap-1.5 rounded-xl border border-white/10 bg-background/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground transition hover:border-primary/40 hover:text-foreground hover:shadow-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Workload
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* ─── LEFT PANEL: CONTROLS ─── */}
          <div className="lg:col-span-3">
            <ControlPanel
              load={load}
              onLoad={setLoad}
              dma={dma}
              onDma={setDma}
              osNoise={osNoise}
              onOsNoise={setOsNoise}
            />
          </div>

          {/* ─── CENTER PANEL: BENCHMARK GRAPH ─── */}
          <div className="lg:col-span-6">
            <BenchmarkGraph
              results={results}
              maxTimeMs={maxTimeMs}
              dma={dma}
              osNoise={osNoise}
              jitterSeed={jitterSeed}
            />
          </div>

          {/* ─── RIGHT PANEL: DEBUG CONSOLE ─── */}
          <div className="lg:col-span-3">
            <DebugConsole logs={logs} ref={consoleRef} />
          </div>

          {/* ─── BOTTOM: TELEMETRY CARDS ─── */}
          <div className="lg:col-span-12">
            <TelemetryStrip results={results} dma={dma} osNoise={osNoise} />
          </div>
        </section>
      </div>
    </AppShell>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   CONTROL PANEL (LEFT)
   ═══════════════════════════════════════════════════════════════════════ */

function ControlPanel({
  load,
  onLoad,
  dma,
  onDma,
  osNoise,
  onOsNoise,
}: {
  load: number;
  onLoad: (v: number) => void;
  dma: boolean;
  onDma: (v: boolean) => void;
  osNoise: number;
  onOsNoise: (v: number) => void;
}) {
  // Use logarithmic scale for the load slider
  const logMin = Math.log10(LOAD_MIN);
  const logMax = Math.log10(LOAD_MAX);
  const logValue = Math.log10(load);
  const sliderPct = ((logValue - logMin) / (logMax - logMin)) * 100;

  const handleLoadSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pct = Number(e.target.value) / 100;
    const logVal = logMin + pct * (logMax - logMin);
    onLoad(Math.round(Math.pow(10, logVal)));
  };

  const noisePct = (osNoise / NOISE_MAX) * 100;

  return (
    <div
      className="h-full rounded-2xl border border-border bg-card p-4"
      style={{ boxShadow: "var(--shadow-neon-cyan)" }}
    >
      <PanelHeader
        icon={<Gauge className="h-3.5 w-3.5" />}
        label="Controls"
        color="var(--primary)"
      />

      {/* Math Load Complexity */}
      <div className="mt-4 rounded-xl border border-border bg-background/40 p-3">
        <div className="flex items-baseline justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Math Load
          </span>
          <span className="font-mono text-sm font-bold text-foreground">
            {formatLoadShort(load)}
            <span className="ml-0.5 text-xs text-muted-foreground"> ops</span>
          </span>
        </div>
        <div
          className="relative mt-2 h-2 rounded-full"
          style={{ background: "color-mix(in oklab, var(--border) 70%, transparent)" }}
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${sliderPct}%`,
              background: "var(--neon-cyan)",
              boxShadow: "0 0 12px var(--neon-cyan)",
            }}
          />
          <input
            type="range"
            min={0}
            max={100}
            step={0.1}
            value={sliderPct}
            onChange={handleLoadSlider}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-white"
          />
        </div>
        <div className="mt-1 flex justify-between text-[9px] font-mono text-muted-foreground/70">
          <span>1K</span>
          <span>10M</span>
        </div>
      </div>

      {/* OS Background Tasks Interrupt Level */}
      <div className="mt-3 rounded-xl border border-border bg-background/40 p-3">
        <div className="flex items-baseline justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Linux OS Noise
          </span>
          <span
            className="font-mono text-sm font-bold"
            style={{
              color:
                osNoise > 50
                  ? "var(--destructive)"
                  : osNoise > 20
                    ? "var(--neon-amber)"
                    : "var(--foreground)",
            }}
          >
            {osNoise}
            <span className="ml-0.5 text-xs text-muted-foreground">%</span>
          </span>
        </div>
        <div
          className="relative mt-2 h-2 rounded-full"
          style={{ background: "color-mix(in oklab, var(--border) 70%, transparent)" }}
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${noisePct}%`,
              background:
                osNoise > 50
                  ? "var(--destructive)"
                  : osNoise > 20
                    ? "var(--neon-amber)"
                    : "var(--neon-lime)",
              boxShadow: `0 0 12px ${osNoise > 50 ? "var(--destructive)" : osNoise > 20 ? "var(--neon-amber)" : "var(--neon-lime)"}`,
            }}
          />
          <input
            type="range"
            min={NOISE_MIN}
            max={NOISE_MAX}
            step={1}
            value={osNoise}
            onChange={(e) => onOsNoise(Number(e.target.value))}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-white"
          />
        </div>
        <div className="mt-1 flex justify-between text-[9px] font-mono text-muted-foreground/70">
          <span>0% clean</span>
          <span>80% heavy</span>
        </div>
        <p className="mt-1.5 text-[9px] text-muted-foreground">
          Simulates systemd, cron, and background daemon scheduling latency on RPi5.
        </p>
      </div>

      {/* DMA Toggle */}
      <div className="mt-3 rounded-xl border border-border bg-background/40 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            DMA Engine
          </span>
          <span
            className="rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest"
            style={{
              color: dma ? "var(--neon-lime)" : "var(--muted-foreground)",
              background: dma
                ? "color-mix(in oklab, var(--neon-lime) 12%, transparent)"
                : "transparent",
              border: `1px solid ${dma ? "var(--neon-lime)" : "var(--border)"}`,
            }}
          >
            {dma ? "ACTIVE" : "OFF"}
          </span>
        </div>
        <button
          onClick={() => onDma(!dma)}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border-2 py-2.5 font-extrabold uppercase tracking-widest transition"
          style={{
            borderColor: dma ? "var(--neon-lime)" : "var(--border)",
            background: dma
              ? "color-mix(in oklab, var(--neon-lime) 14%, transparent)"
              : "transparent",
            color: dma ? "var(--neon-lime)" : "var(--foreground)",
            boxShadow: dma ? "var(--shadow-neon-lime)" : "none",
          }}
          aria-label="Toggle DMA"
        >
          {dma ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
          <span className="text-xs">{dma ? "DMA ON" : "Enable DMA"}</span>
        </button>
        <p className="mt-1.5 text-[9px] text-muted-foreground">
          Bypasses STM32 CPU for memory transfers. Routes data straight to RAM via DMA controller.
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   BENCHMARK GRAPH (CENTER)
   ═══════════════════════════════════════════════════════════════════════ */

function BenchmarkGraph({
  results,
  maxTimeMs,
  dma,
  osNoise,
  jitterSeed,
}: {
  results: { key: McuKey; label: string; color: string; timeMs: number; arch: string }[];
  maxTimeMs: number;
  dma: boolean;
  osNoise: number;
  jitterSeed: number;
}) {
  return (
    <div
      className="relative h-full overflow-hidden rounded-2xl border border-border bg-card p-4"
      style={{ boxShadow: "var(--shadow-neon-cyan)" }}
    >
      <div className="flex items-center justify-between">
        <PanelHeader
          icon={<BarChart3 className="h-3.5 w-3.5" />}
          label="Execution Time"
          color="var(--primary)"
        />
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[color:var(--neon-lime)]" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-[color:var(--neon-lime)]">
            LIVE
          </span>
        </div>
      </div>

      {/* Grid background */}
      <div className="relative mt-3 rounded-xl bg-background/40 p-4" style={{ minHeight: 320 }}>
        <div
          className="pointer-events-none absolute inset-0 rounded-xl opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
            backgroundSize: "48px 32px",
          }}
        />

        {/* Vertical bars */}
        <div className="relative flex h-64 items-end justify-around gap-3 px-2">
          {results.map((r) => {
            const heightPct = maxTimeMs > 0 ? Math.min(100, (r.timeMs / maxTimeMs) * 100) : 0;
            const isRpi = r.key === "rpi5";
            const isStmDma = r.key === "stm32" && dma;

            return (
              <div key={r.key} className="flex flex-1 flex-col items-center gap-1">
                {/* Time label */}
                <span
                  className="mb-1 whitespace-nowrap font-mono text-[10px] font-extrabold"
                  style={{ color: r.color, textShadow: `0 0 8px ${r.color}` }}
                >
                  {formatTime(r.timeMs)}
                </span>

                {/* Bar container */}
                <div className="relative w-full" style={{ height: 220 }}>
                  <div
                    className="absolute inset-x-0 bottom-0 rounded-t-lg transition-all duration-150"
                    style={{
                      height: `${Math.max(2, heightPct)}%`,
                      background: `linear-gradient(to top, ${r.color}, color-mix(in oklab, ${r.color} 60%, transparent))`,
                      boxShadow: `0 0 18px color-mix(in oklab, ${r.color} 55%, transparent), inset 0 1px 0 rgba(255,255,255,0.15)`,
                      borderTop: `2px solid ${r.color}`,
                      // Jitter on RPi5: rapid micro-animation
                      animation:
                        isRpi && osNoise > 0
                          ? `bar-jitter 0.12s ease-in-out infinite`
                          : isStmDma
                            ? "dma-pulse 1.5s ease-in-out infinite"
                            : undefined,
                    }}
                  >
                    {/* Internal glow line */}
                    <div
                      className="absolute inset-x-0 top-0 h-px"
                      style={{ background: r.color, boxShadow: `0 0 10px ${r.color}` }}
                    />
                    {/* DMA badge on STM32 bar */}
                    {isStmDma && (
                      <div
                        className="absolute inset-x-0 bottom-2 mx-auto w-fit rounded px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-widest"
                        style={{ background: "var(--neon-lime)", color: "oklch(0.14 0.03 270)" }}
                      >
                        DMA
                      </div>
                    )}
                    {/* Jitter indicator on RPi5 bar */}
                    {isRpi && osNoise > 30 && (
                      <div
                        className="absolute inset-x-0 top-2 mx-auto w-fit rounded px-1 py-0.5 text-[7px] font-bold uppercase tracking-widest"
                        style={{ background: "var(--destructive)", color: "white" }}
                      >
                        JITTER
                      </div>
                    )}
                  </div>
                </div>

                {/* MCU name */}
                <span
                  className="mt-1 text-center text-[9px] font-extrabold uppercase tracking-widest"
                  style={{ color: r.color }}
                >
                  {r.label}
                </span>
                <span className="text-center text-[8px] text-muted-foreground">
                  {r.key === "uno"
                    ? "8-bit"
                    : r.key === "stm32"
                      ? "32-bit"
                      : r.key === "teensy"
                        ? "FPU 600MHz"
                        : "Linux SBC"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom formula strip */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
        <span>
          T = ops<sup>α</sup> / clock_factor
        </span>
        <span>
          4 targets ·{" "}
          <span className="text-foreground">
            {formatLoadShort(results[0]?.timeMs > 0 ? Math.round(maxTimeMs) : 0)}
          </span>{" "}
          peak
        </span>
      </div>

      {/* Jitter keyframe */}
      <style>{`
        @keyframes bar-jitter {
          0%, 100% { transform: scaleY(1); }
          25% { transform: scaleY(${1 + (osNoise / 100) * 0.08}); }
          50% { transform: scaleY(${1 - (osNoise / 100) * 0.05}); }
          75% { transform: scaleY(${1 + (osNoise / 100) * 0.06}); }
        }
        @keyframes dma-pulse {
          0%, 100% { filter: brightness(1); }
          50% { filter: brightness(1.25); }
        }
      `}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   DEBUG CONSOLE (RIGHT)
   ═══════════════════════════════════════════════════════════════════════ */

const DebugConsole = forwardRef<HTMLDivElement, { logs: LogLine[] }>(function DebugConsole(
  { logs },
  ref,
) {
  return (
    <div
      className="h-full rounded-2xl border border-border bg-card p-4"
      style={{ boxShadow: "var(--shadow-neon-magenta)" }}
    >
      <div className="flex items-center justify-between">
        <PanelHeader
          icon={<Bug className="h-3.5 w-3.5" />}
          label="Exec Logger"
          color="var(--neon-lime)"
        />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {logs.length} events
        </span>
      </div>
      <div
        ref={ref}
        className="mt-2 max-h-[420px] overflow-auto rounded-lg border border-border bg-background/70 p-3 font-mono text-[11px] leading-relaxed"
      >
        {logs.map((l) => (
          <div key={l.id} className="flex gap-2">
            <span className="text-muted-foreground/60">{String(l.id).padStart(3, "0")}</span>
            <span style={{ color: levelColor(l.level) }}>{levelPrefix(l.level)}</span>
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
    case "dma":
      return "oklch(0.68 0.22 250)";
    case "jitter":
      return "var(--neon-magenta)";
    default:
      return "var(--neon-cyan)";
  }
}
function levelPrefix(l: LogLine["level"]) {
  switch (l) {
    case "warn":
      return "WARN >";
    case "fatal":
      return "CRIT >";
    case "ok":
      return "OK   >";
    case "dma":
      return "DMA  >";
    case "jitter":
      return "JTTR >";
    default:
      return "INFO >";
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   TELEMETRY STRIP (BOTTOM)
   ═══════════════════════════════════════════════════════════════════════ */

function TelemetryStrip({
  results,
  dma,
  osNoise,
}: {
  results: { key: McuKey; label: string; color: string; timeMs: number; arch: string }[];
  dma: boolean;
  osNoise: number;
}) {
  const fastest = results.reduce((a, b) => (a.timeMs < b.timeMs ? a : b));
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {results.map((r) => {
        const isFastest = r.key === fastest.key;
        const isStmDma = r.key === "stm32" && dma;
        const isRpiJitter = r.key === "rpi5" && osNoise > 30;
        return (
          <div
            key={r.key}
            className="rounded-2xl border bg-card p-3 transition"
            style={{
              borderColor: isFastest ? r.color : "var(--border)",
              boxShadow: isFastest
                ? `0 0 14px color-mix(in oklab, ${r.color} 55%, transparent)`
                : "none",
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className="grid h-6 w-6 place-items-center rounded-md"
                style={{
                  background: `color-mix(in oklab, ${r.color} 20%, transparent)`,
                  color: r.color,
                }}
              >
                {r.key === "uno" ? (
                  <Cpu className="h-3 w-3" />
                ) : r.key === "stm32" ? (
                  <Zap className="h-3 w-3" />
                ) : r.key === "teensy" ? (
                  <Activity className="h-3 w-3" />
                ) : (
                  <BarChart3 className="h-3 w-3" />
                )}
              </span>
              <div className="flex-1 leading-tight">
                <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                  {r.label}
                </p>
                <p
                  className="font-mono text-lg font-extrabold leading-none"
                  style={{ color: r.color }}
                >
                  {formatTime(r.timeMs)}
                </p>
              </div>
            </div>
            <p className="mt-2 text-[9px] font-mono text-muted-foreground">{r.arch}</p>
            <div className="mt-1.5 flex gap-1">
              {isFastest && (
                <span
                  className="rounded px-1 py-0.5 text-[8px] font-extrabold uppercase tracking-widest"
                  style={{ background: r.color, color: "oklch(0.14 0.03 270)" }}
                >
                  Fastest
                </span>
              )}
              {isStmDma && (
                <span
                  className="rounded px-1 py-0.5 text-[8px] font-extrabold uppercase tracking-widest"
                  style={{ background: "var(--neon-lime)", color: "oklch(0.14 0.03 270)" }}
                >
                  DMA Bypass
                </span>
              )}
              {isRpiJitter && (
                <span
                  className="rounded px-1 py-0.5 text-[8px] font-extrabold uppercase tracking-widest"
                  style={{ background: "var(--destructive)", color: "white" }}
                >
                  Jitter {osNoise}%
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   SHARED UTILITIES
   ═══════════════════════════════════════════════════════════════════════ */

function PanelHeader({
  icon,
  label,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  color: string;
}) {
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
