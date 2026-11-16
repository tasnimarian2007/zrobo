import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { LabTabs } from "@/components/zrobo/LabTabs";
import { Activity, Bug, Cpu, Waves } from "lucide-react";

export const Route = createFileRoute("/lab/pwm")({
  head: () => ({ meta: [{ title: "PWM Synth — ZRobo Lab" }] }),
  component: PwmLabPage,
});

const FREQUENCIES = [490, 980, 2000] as const;
type Freq = (typeof FREQUENCIES)[number];

type LogLine = { id: number; text: string };

function PwmLabPage() {
  const [duty, setDuty] = useState(50);
  const [freq, setFreq] = useState<Freq>(980);
  const [logs, setLogs] = useState<LogLine[]>([
    { id: 1, text: "PWM synthesizer online. Pin 9 configured as OUTPUT." },
  ]);
  const logIdRef = useRef(1);
  const consoleRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastDutyRef = useRef(duty);
  const lastFreqRef = useRef(freq);

  const vEffective = (5 * duty) / 100;

  // Append log on duty/freq changes (debounced)
  useEffect(() => {
    const tid = setTimeout(() => {
      if (lastDutyRef.current === duty && lastFreqRef.current === freq) return;
      lastDutyRef.current = duty;
      lastFreqRef.current = freq;
      setLogs((prev) => {
        logIdRef.current += 1;
        const next = [
          ...prev,
          {
            id: logIdRef.current,
            text: `Pin Signal State: Duty Cycle set to ${duty}%. Averaging effective voltage output to ${vEffective.toFixed(2)} Volts. [f=${freq}Hz]`,
          },
        ];
        return next.slice(-80);
      });
    }, 180);
    return () => clearTimeout(tid);
  }, [duty, freq, vEffective]);

  useEffect(() => {
    if (consoleRef.current) consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
  }, [logs]);

  // Oscilloscope animation with green phosphor glow and CRT CRT effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const startTs = performance.now();
    const draw = (ts: number) => {
      const rect = canvas.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      ctx.clearRect(0, 0, W, H);

      // background
      ctx.fillStyle = "rgba(6, 12, 14, 0.95)";
      ctx.fillRect(0, 0, W, H);

      // green phosphor grid
      ctx.strokeStyle = "rgba(40, 240, 100, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // center baseline
      ctx.strokeStyle = "rgba(40, 240, 100, 0.16)";
      ctx.beginPath();
      ctx.moveTo(0, H / 2);
      ctx.lineTo(W, H / 2);
      ctx.stroke();

      // wave parameters
      const periodPx = Math.max(40, 24000 / freq);
      const periodPxClamped = Math.max(36, periodPx);
      const elapsed = (ts - startTs) / 1000;
      const speed = 60 + freq * 0.04;
      const offset = (elapsed * speed) % periodPxClamped;

      const top = H * 0.18;
      const bottom = H * 0.82;
      const highW = periodPxClamped * (duty / 100);

      // Formulate wave path
      ctx.beginPath();
      let x = -offset;
      ctx.moveTo(x, bottom);
      while (x < W + periodPxClamped) {
        const xHighStart = x;
        const xHighEnd = x + highW;
        const xLowEnd = x + periodPxClamped;

        if (duty > 0) {
          ctx.lineTo(xHighStart, bottom);
          ctx.lineTo(xHighStart, top);
          ctx.lineTo(xHighEnd, top);
          ctx.lineTo(xHighEnd, bottom);
        } else {
          ctx.lineTo(xLowEnd, bottom);
        }
        if (duty < 100) {
          ctx.lineTo(xLowEnd, bottom);
        } else {
          ctx.lineTo(xLowEnd, top);
        }
        x = xLowEnd;
      }

      // Draw Path PASS 1: Broad Phosphor Glow Underlay
      ctx.save();
      ctx.shadowColor = "rgba(40, 255, 100, 0.6)";
      ctx.shadowBlur = 18;
      ctx.strokeStyle = "rgba(40, 255, 100, 0.25)";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();

      // Draw Path PASS 2: Bright Sharp Core Trace
      ctx.save();
      ctx.shadowColor = "rgba(40, 255, 100, 0.85)";
      ctx.shadowBlur = 6;
      ctx.strokeStyle = "rgb(120, 255, 160)";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();

      // labels
      ctx.fillStyle = "rgba(120, 255, 160, 0.65)";
      ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText("5V", 6, top + 4);
      ctx.fillText("0V", 6, bottom + 4);
      ctx.fillText(`${freq} Hz`, W - 60, 14);
      ctx.fillText(`Duty ${duty}%`, W - 70, H - 6);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [duty, freq]);

  const ledOpacity = duty / 100;

  return (
    <AppShell activeTab="lab">
      <div className="space-y-6 pb-16">
        <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card/60 p-6 backdrop-blur-xl shadow-lg">
          <LabTabs current="pwm" />
          <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                Lab 02 · PWM
              </p>
              <h1 className="font-heading text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
                PWM Signal Synthesizer
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Pulse-Width Modulation simulates analog voltage by switching a pin HIGH/LOW faster
                than the eye can see.
              </p>
            </div>
            <div className="self-start sm:self-auto rounded-xl border border-white/10 bg-background/50 px-4 py-2 text-right font-mono text-[11px] text-muted-foreground backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                V<sub>eff</sub>
              </p>
              <p className="text-xl font-extrabold text-[color:var(--neon-amber)]">
                {vEffective.toFixed(2)} V
              </p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* CONTROLS */}
          <div className="lg:col-span-4">
          <div
            className="h-full rounded-2xl border border-border bg-card p-4"
            style={{ boxShadow: "var(--shadow-neon-cyan)" }}
          >
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
              <span className="grid h-5 w-5 place-items-center rounded border border-primary">
                <Activity className="h-3 w-3" />
              </span>
              Signal Generator
            </div>

            {/* Duty cycle slider */}
            <div className="mt-4 rounded-xl border border-border bg-background/40 p-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Duty Cycle
                </span>
                <span className="font-mono text-2xl font-extrabold text-foreground">
                  {duty}
                  <span className="ml-0.5 text-sm text-muted-foreground">%</span>
                </span>
              </div>
              <div
                className="relative mt-3 h-2 rounded-full"
                style={{ background: "color-mix(in oklab, var(--border) 70%, transparent)" }}
              >
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    width: `${duty}%`,
                    background: "var(--neon-cyan)",
                    boxShadow: "0 0 12px var(--neon-cyan)",
                  }}
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={duty}
                  onChange={(e) => setDuty(Number(e.target.value))}
                  className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-white"
                />
              </div>
              <div className="mt-2 flex justify-between text-[9px] font-mono text-muted-foreground/70">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Frequency selector */}
            <div className="mt-4 rounded-xl border border-border bg-background/40 p-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                PWM Frequency
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {FREQUENCIES.map((f) => {
                  const active = f === freq;
                  return (
                    <button
                      key={f}
                      onClick={() => setFreq(f)}
                      className="rounded-lg border-2 py-2 font-mono text-xs font-extrabold transition"
                      style={{
                        borderColor: active ? "var(--neon-magenta)" : "var(--border)",
                        background: active
                          ? "color-mix(in oklab, var(--neon-magenta) 14%, transparent)"
                          : "transparent",
                        color: active ? "var(--neon-magenta)" : "var(--muted-foreground)",
                        boxShadow: active ? "var(--shadow-neon-magenta)" : "none",
                      }}
                    >
                      {f} Hz
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[10px] text-muted-foreground">
                Default Arduino timers · Pin 9/10 → 490Hz · Pin 5/6 → 980Hz
              </p>
            </div>

            {/* Effective voltage gauge */}
            <div
              className="mt-4 rounded-xl border border-[color:var(--neon-amber)] bg-background/40 p-3 text-center"
              style={{
                boxShadow: "0 0 12px color-mix(in oklab, var(--neon-amber) 55%, transparent)",
              }}
            >
              <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                Effective Voltage
              </p>
              <p className="mt-1 font-mono text-3xl font-extrabold text-[color:var(--neon-amber)]">
                {vEffective.toFixed(2)}
                <span className="ml-1 text-base">V</span>
              </p>
              <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                V<sub>eff</sub> = 5 × (Duty / 100)
              </p>
            </div>
          </div>
        </div>

        {/* OSCILLOSCOPE */}
        <div className="lg:col-span-8">
          <div
            className="h-full rounded-2xl border border-border bg-card p-4"
            style={{ boxShadow: "var(--shadow-neon-cyan)" }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
                <span className="grid h-5 w-5 place-items-center rounded border border-primary">
                  <Waves className="h-3 w-3" />
                </span>
                Oscilloscope · CH1
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[color:var(--neon-lime)]" />
                <span className="font-mono text-[10px] uppercase tracking-widest text-[color:var(--neon-lime)]">
                  LIVE
                </span>
              </div>
            </div>
            {/* Added CRT screen styles and filters */}
            <div
              className="mt-2 overflow-hidden rounded-xl border border-border crt-overlay"
              style={{
                boxShadow: "inset 0 0 24px rgba(0, 0, 0, 0.85), 0 0 12px rgba(40, 255, 100, 0.15)",
              }}
            >
              <canvas ref={canvasRef} className="block h-[220px] w-full sm:h-[260px] animate-crt" />
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              <Spec label="Period" value={`${(1000 / freq).toFixed(2)} ms`} />
              <Spec label="T-HIGH" value={`${((1000 / freq) * (duty / 100)).toFixed(2)} ms`} />
              <Spec label="T-LOW" value={`${((1000 / freq) * (1 - duty / 100)).toFixed(2)} ms`} />
            </div>
          </div>
        </div>

        {/* WORKBENCH */}
        <div className="md:col-span-12">
          <div
            className="rounded-2xl border border-border bg-card p-4"
            style={{ boxShadow: "var(--shadow-neon-magenta)" }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-secondary">
                <span className="grid h-5 w-5 place-items-center rounded border border-secondary">
                  <Cpu className="h-3 w-3" />
                </span>
                Hardware Bench · Arduino → LED
              </div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                PIN 9 · OUT
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_2fr_1fr]">
              {/* Arduino */}
              <div className="flex flex-col items-center">
                <div
                  className="relative grid h-32 w-32 place-items-center rounded-lg border-2"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.35 0.08 200), oklch(0.25 0.08 200))",
                    borderColor: "oklch(0.6 0.12 200)",
                    boxShadow: "0 0 16px color-mix(in oklab, oklch(0.6 0.12 200) 50%, transparent)",
                  }}
                >
                  <Cpu className="h-10 w-10 text-white/90" />
                  {/* pin dots */}
                  <div className="absolute -right-1 top-1/2 flex -translate-y-1/2 flex-col gap-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-3 rounded-sm"
                        style={{
                          background: i === 2 ? "var(--neon-amber)" : "oklch(0.7 0.05 80)",
                          boxShadow: i === 2 ? "0 0 6px var(--neon-amber)" : "none",
                        }}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  UNO R3
                </p>
              </div>

              {/* Wire path */}
              <div className="relative h-24">
                <svg viewBox="0 0 400 90" className="h-full w-full" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="pwmWire" x1="0" x2="1">
                      <stop offset="0%" stopColor="var(--neon-amber)" />
                      <stop offset="100%" stopColor="var(--neon-lime)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 0 45 C 120 10, 280 80, 400 45"
                    fill="none"
                    stroke="url(#pwmWire)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {duty > 0 && (
                    <path
                      d="M 0 45 C 120 10, 280 80, 400 45"
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray="4 22"
                      opacity={0.7}
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from="0"
                        to="-52"
                        dur={`${Math.max(0.5, 2.2 - duty / 70)}s`}
                        repeatCount="indefinite"
                      />
                    </path>
                  )}
                  {/* pulse markers along wire */}
                  {duty > 0 &&
                    Array.from({ length: 3 }).map((_, i) => (
                      <circle key={i} r="3" fill="var(--neon-lime)">
                        <animateMotion
                          dur={`${Math.max(0.6, 2.4 - duty / 70)}s`}
                          repeatCount="indefinite"
                          begin={`${i * 0.4}s`}
                          path="M 0 45 C 120 10, 280 80, 400 45"
                        />
                      </circle>
                    ))}
                </svg>
                <p className="absolute left-1/2 top-0 -translate-x-1/2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                  digitalWrite(HIGH/LOW) @ {freq} Hz
                </p>
              </div>

              {/* LED */}
              <div className="flex flex-col items-center">
                <div className="relative grid h-32 w-32 place-items-center">
                  {/* halo */}
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: "radial-gradient(circle, var(--neon-lime), transparent 65%)",
                      opacity: ledOpacity * 0.85,
                      filter: "blur(6px)",
                    }}
                  />
                  {/* body */}
                  <div
                    className="relative h-20 w-16 rounded-t-full rounded-b-md border-2"
                    style={{
                      borderColor: "var(--neon-lime)",
                      background: `color-mix(in oklab, var(--neon-lime) ${20 + ledOpacity * 70}%, oklch(0.18 0.04 270))`,
                      boxShadow: `0 0 ${10 + ledOpacity * 30}px color-mix(in oklab, var(--neon-lime) ${ledOpacity * 100}%, transparent)`,
                    }}
                  >
                    <div
                      className="absolute inset-x-2 top-2 h-3 rounded-full bg-white/40"
                      style={{ opacity: 0.2 + ledOpacity * 0.6 }}
                    />
                    {/* legs */}
                    <div className="absolute -bottom-4 left-3 h-4 w-0.5 bg-muted-foreground" />
                    <div className="absolute -bottom-4 right-3 h-4 w-0.5 bg-muted-foreground" />
                  </div>
                </div>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  GREEN LED · {Math.round(ledOpacity * 100)}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* DEBUG */}
        {/* DEBUG CONSOLE */}
        <div className="lg:col-span-12">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[color:var(--neon-lime)]">
                <span
                  className="grid h-5 w-5 place-items-center rounded border"
                  style={{ borderColor: "var(--neon-lime)" }}
                >
                  <Bug className="h-3 w-3" />
                </span>
                Debug Console
              </div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {logs.length} events
              </span>
            </div>
            <div
              ref={consoleRef}
              className="mt-2 max-h-48 overflow-auto rounded-lg border border-border bg-background/70 p-3 font-mono text-[11px] leading-relaxed"
            >
              {logs.map((l) => (
                <div key={l.id} className="flex gap-2">
                  <span className="text-muted-foreground/60">{String(l.id).padStart(3, "0")}</span>
                  <span className="text-[color:var(--neon-cyan)]">INFO &gt;</span>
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

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-background/40 p-2 text-center">
      <p className="text-[9px] tracking-[0.25em] text-muted-foreground/80">{label}</p>
      <p className="font-bold text-foreground">{value}</p>
    </div>
  );
}
