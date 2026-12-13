import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/zrobo/AppShell";
import { Bot, Cpu, ShieldCheck, Clock, ArrowRight, Wrench } from "lucide-react";
import senseiZoroImg from "@/assets/sensei-zoro.jpg";
import obstacleClassImg from "@/assets/sensei-obstacle-class.jpg";
import lfrClassImg from "@/assets/projects/line-following/sensei-lfr-class.jpg";
import btClassImg from "@/assets/projects/bluetooth-rc/sensei-bt-class.jpg";

export const Route = createFileRoute("/zproject")({
  head: () => ({
    meta: [
      { title: "Z Project — Meet Sensei Zoro | ZRobo OS" },
      { name: "description", content: "Z Project: Meet Sensei Zoro & Robotics Builds" },
    ],
  }),
  component: ZProjectPage,
});

function ZProjectPage() {
  return (
    <AppShell customTitle="Z Project" customCategory="Projects & Builds" activeTab="zproject">
      <div className="max-w-6xl mx-auto py-4 space-y-8">
        {/* ════════════════════════════════════════════════════════════
            MEET SENSEI ZORO — HERO INTRODUCTION CARD
           ════════════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden rounded-3xl border border-cyan-500/35 bg-gradient-to-br from-[#071126]/95 via-[#060C1A]/95 to-[#030610]/95 p-6 sm:p-10 backdrop-blur-xl shadow-[0_0_50px_rgba(6,182,212,0.16)]">
          {/* Ambient Cyan Glows */}
          <div
            className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full opacity-50"
            style={{
              background: "radial-gradient(circle, rgba(0,240,255,0.25) 0%, transparent 70%)",
              filter: "blur(50px)",
            }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full opacity-40"
            style={{
              background: "radial-gradient(circle, rgba(59,130,246,0.25) 0%, transparent 70%)",
              filter: "blur(50px)",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Sensei Zoro Artwork */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative group w-full max-w-[340px]">
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-cyan-500 via-blue-500 to-emerald-400 opacity-50 blur-md group-hover:opacity-80 transition duration-500" />
                <div className="relative overflow-hidden rounded-2xl border-2 border-cyan-400/60 bg-[#050C1B] shadow-2xl">
                  <img
                    src={senseiZoroImg}
                    alt="Sensei Zoro — ZRobo Robotics Mentor"
                    className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
              </div>
            </div>

            {/* Right: Title & Exact Introduction */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white font-display">
                Meet{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400">
                  Sensei Zoro
                </span>
              </h1>

              {/* Introduction Speech Card */}
              <div className="relative rounded-2xl border border-cyan-500/30 bg-black/40 p-5 sm:p-6 shadow-inner">
                <p className="text-sm sm:text-base lg:text-lg text-slate-100 leading-relaxed font-sans border-l-2 border-cyan-400 pl-4">
                  &ldquo;Hello ,Young Cadets! Sensei Zoro here! Wanna be the best Robotics expert around the world? Then you&apos;ve already took the first step! Training in Japan has taught me a lot! Its time to share those bright knowledge with you guys! You all better be ready!&rdquo;
                </p>
              </div>

              {/* Three Pillars Badges matching the artwork (Learn, Practice, Improve) */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {[
                  { icon: Bot, label: "Learn" },
                  { icon: Cpu, label: "Practice" },
                  { icon: ShieldCheck, label: "Improve" },
                ].map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2 text-xs font-mono font-bold text-cyan-300"
                  >
                    <Icon className="h-3.5 w-3.5 text-cyan-400" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════
            Z PROJECT CATALOG — HAND-ON BUILDS
           ════════════════════════════════════════════════════════════ */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2.5">
              <Wrench className="h-4 w-4 text-cyan-400" />
              <h2 className="text-lg sm:text-xl font-bold text-white font-display tracking-tight">
                Hands-On Projects
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400">3 Projects Available</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* PROJECT 01: OBSTACLE AVOIDING ROBOT */}
            <Link
              to="/zproject-obstacle-avoiding"
              className="group relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#0A1226]/90 backdrop-blur-xl transition-all duration-300 hover:border-cyan-400 hover:-translate-y-1 hover:shadow-[0_0_35px_rgba(6,182,212,0.2)] flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden border-b border-white/[0.08]">
                  <img
                    src={obstacleClassImg}
                    alt="Sensei Zoro teaching Obstacle Avoiding Robot"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="rounded-full border border-cyan-400/50 bg-[#030610]/85 px-2.5 py-0.5 text-[10px] font-mono font-bold text-cyan-300 backdrop-blur-md">
                      PROJECT 01
                    </span>
                    <span className="rounded-full border border-emerald-400/40 bg-emerald-950/85 px-2.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300 backdrop-blur-md">
                      Beginner Level
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <h3 className="text-lg font-extrabold text-white font-display group-hover:text-cyan-300 transition-colors">
                    1. Obstacle Avoiding Robot
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Build a smart autonomous robot car with Arduino Uno, HC-SR04 ultrasonic sensor, SG90 servo scanner, and L298N motor driver—step by step with Sensei Zoro!
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  3–5 hours
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                  Start Building <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            {/* PROJECT 02: LINE FOLLOWING ROBOT (LFR) */}
            <Link
              to="/zproject-line-following"
              className="group relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#0A1226]/90 backdrop-blur-xl transition-all duration-300 hover:border-cyan-400 hover:-translate-y-1 hover:shadow-[0_0_35px_rgba(6,182,212,0.2)] flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden border-b border-white/[0.08]">
                  <img
                    src={lfrClassImg}
                    alt="Sensei Zoro teaching Line Following Robot"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="rounded-full border border-cyan-400/50 bg-[#030610]/85 px-2.5 py-0.5 text-[10px] font-mono font-bold text-cyan-300 backdrop-blur-md">
                      PROJECT 02
                    </span>
                    <span className="rounded-full border border-emerald-400/40 bg-emerald-950/85 px-2.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300 backdrop-blur-md">
                      Beginner Level
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <h3 className="text-lg font-extrabold text-white font-display group-hover:text-cyan-300 transition-colors">
                    2. Line Following Robot (LFR)
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Build a two-sensor Line Following Robot using Arduino Uno, TCRT5000 IR modules, and an L298N motor driver—learn infrared reflection and feedback control with Sensei Zoro!
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  3–5 hours
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                  Start Building <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            {/* PROJECT 03: BLUETOOTH CONTROLLED RC ROBOT CAR */}
            <Link
              to="/zproject-bluetooth-rc"
              className="group relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#0A1226]/90 backdrop-blur-xl transition-all duration-300 hover:border-cyan-400 hover:-translate-y-1 hover:shadow-[0_0_35px_rgba(6,182,212,0.2)] flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden border-b border-white/[0.08]">
                  <img
                    src={btClassImg}
                    alt="Sensei Zoro teaching Bluetooth Controlled RC Robot Car"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="rounded-full border border-cyan-400/50 bg-[#030610]/85 px-2.5 py-0.5 text-[10px] font-mono font-bold text-cyan-300 backdrop-blur-md">
                      PROJECT 03
                    </span>
                    <span className="rounded-full border border-emerald-400/40 bg-emerald-950/85 px-2.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300 backdrop-blur-md">
                      Beginner Level
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <h3 className="text-lg font-extrabold text-white font-display group-hover:text-cyan-300 transition-colors">
                    3. Bluetooth Controlled RC Car
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Build a smartphone-controlled RC car using Arduino Uno, HC-05 Bluetooth module, L298N motor driver, and a voltage divider—learn wireless UART control with Sensei Zoro!
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  3–5 hours
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                  Start Building <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
