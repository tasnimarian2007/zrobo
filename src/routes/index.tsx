import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { AITutorFab } from "@/components/zrobo/AITutorFab";
import { useProgress } from "@/lib/progress";
import { CURRICULUM, type Chapter } from "@/data/curriculum";
import { supabase } from "@/integrations/supabase/client";
import {
  ArrowRight,
  Cpu,
  Bot,
  Workflow,
  Box,
  Compass,
  Play,
  Sparkles,
  Layers,
  Terminal,
  Activity,
  CheckCircle2,
  Zap,
  AlertTriangle,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZRobo OS — Spatial Robotics & Hardware Engineering Simulation" },
      {
        name: "description",
        content:
          "Master robotics, embedded hardware, power electronics, and autonomous systems with 3D digital twins and AI guidance.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { currentChapter, chapterProgress, isCompleted } = useProgress();
  const chapter: Chapter =
    CURRICULUM.find((c) => c.id === currentChapter) ?? CURRICULUM[0];
  const { done, total, percent } = chapterProgress(chapter.id);
  const activeLesson =
    chapter.lessons.find((l) => !isCompleted(l.id)) ?? chapter.lessons[0];

  const [profileName, setProfileName] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("zrobo:profile_name") || "Cadet";
    }
    return "Cadet";
  });

  useEffect(() => {
    const syncName = () => {
      if (typeof window !== "undefined") {
        setProfileName(localStorage.getItem("zrobo:profile_name") || "Cadet");
      }
    };
    window.addEventListener("zrobo:profile_updated", syncName);
    window.addEventListener("storage", syncName);

    try {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          const gName = user.user_metadata?.full_name || user.user_metadata?.name;
          if (gName && !localStorage.getItem("zrobo:profile_name")) {
            setProfileName(gName);
            localStorage.setItem("zrobo:profile_name", gName);
          }
        }
      }).catch(() => {});
    } catch {
      // offline safe
    }

    return () => {
      window.removeEventListener("zrobo:profile_updated", syncName);
      window.removeEventListener("storage", syncName);
    };
  }, []);

  return (
    <AppShell activeTab="home">
      <div className="space-y-16 lg:space-y-24">
        {/* ════════════════════════════════════════════════════════════
            SECTION A: CENTERPIECE HERO SECTION
           ════════════════════════════════════════════════════════════ */}
        <section className="relative pt-12 md:pt-20 pb-8 text-center max-w-4xl mx-auto px-4 sm:px-6">
          {/* Welcome User Greeting Banner */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/40 bg-gradient-to-r from-cyan-950/90 via-blue-950/70 to-slate-900/90 px-5 py-2 text-xs sm:text-sm font-mono font-bold text-cyan-300 shadow-[0_0_25px_rgba(6,182,212,0.3)] mb-4 animate-fade-in">
            <Sparkles className="h-4 w-4 text-cyan-400 animate-pulse" />
            <span>WELCOME, <span className="text-white uppercase tracking-wider">{profileName}</span></span>
            <span className="relative flex h-2 w-2 ml-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
          </div>

          {/* Micro-Badge Pill */}
          <div className="block sm:inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-4 py-1.5 text-xs font-mono uppercase tracking-widest text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.2)] mb-6 animate-fade-in sm:ml-2">
            <span className="relative inline-flex h-2 w-2 mr-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500" />
            </span>
            <span>AI-POWERED SPATIAL ROBOTICS & HARDWARE OS</span>
          </div>

          {/* Main Display Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight font-display">
            <span className="text-white block">Next-Gen Robotics Engineering &</span>
            <span className="text-hero-gradient block mt-1 sm:mt-2">
              Spatial Hardware Simulation
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Master embedded systems, power electronics, kinematics, and ROS 2 through interactive 3D digital twins, real-time circuit benches, and an AI neural co-pilot.
          </p>

          {/* Tri-Button Action Row */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
            <Link
              to="/roadmap"
              className="btn-neon-primary flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-[#030610]"
            >
              <Workflow className="h-4 w-4" />
              Launch Interactive Roadmap
              <ArrowRight className="h-4 w-4 ml-0.5" />
            </Link>

            <Link
              to="/lab"
              className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-slate-900/80 px-6 py-3.5 text-sm font-semibold text-cyan-300 hover:bg-cyan-950/40 hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(6,182,212,0.15)]"
            >
              <Cpu className="h-4 w-4 text-cyan-400" />
              Open Virtual Circuit Lab
            </Link>

            <Link
              to="/tutor"
              className="flex items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-950/30 px-6 py-3.5 text-sm font-semibold text-violet-300 hover:bg-violet-900/40 hover:border-violet-400 hover:text-white transition-all shadow-[0_0_15px_rgba(139,92,246,0.15)]"
            >
              <Bot className="h-4 w-4 text-violet-400" />
              Ask AI Neural Tutor
            </Link>
          </div>

          {/* Quick-Jump Topic Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {[
              { label: "Smart BMS & Power", to: "/lesson/17.1" },
              { label: "CAN Bus Architecture", to: "/lesson/16.3" },
              { label: "3D CAD Hardware Twins", to: "/playground" },
              { label: "Virtual Circuit Bench", to: "/lab" },
              { label: "Slicing & Structural FEA", to: "/lesson/18.2" },
            ].map((pill) => (
              <Link
                key={pill.label}
                to={pill.to}
                className="rounded-full border border-white/10 bg-slate-900/60 px-3.5 py-1 text-xs font-mono text-slate-400 hover:border-cyan-500/40 hover:text-cyan-300 hover:bg-slate-800/80 transition-all"
              >
                # {pill.label}
              </Link>
            ))}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════
            SECTION B: "THE 4 CONNECTED ENGINEERING STAGES"
           ════════════════════════════════════════════════════════════ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-mono uppercase tracking-[0.22em] text-cyan-400 font-bold">
              END-TO-END ARCHITECTURE
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-display">
              The 4 Connected Mastery Stages
            </h2>
            <p className="text-sm text-slate-400">
              From theoretical circuit laws to interactive 3D hardware inspection, live simulation, and AI-guided debugging.
            </p>
          </div>

          {/* 4-Card Responsive Grid */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Cyan Theme - Curriculum Node Matrix */}
            <div className="glass-card-cyan rounded-2xl p-6 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/70 border border-cyan-500/30 px-2.5 py-0.5 rounded-full">
                    STAGE 01 · CURRICULUM
                  </span>
                  <div className="h-8 w-8 grid place-items-center rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 group-hover:scale-110 transition-transform">
                    <Workflow className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white font-display mb-2 group-hover:text-cyan-300 transition-colors">
                  1. Interactive Node Matrix
                </h3>
                <p className="text-xs leading-relaxed text-slate-300">
                  Progress through 18 structured engineering chapters covering electronics, microcontrollers, sensors, and autonomous kinematics.
                </p>
              </div>
              <Link
                to="/roadmap"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 pt-3 border-t border-white/[0.08]"
              >
                <span>Explore Roadmap</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Card 2: Violet Theme - 3D Hardware Digital Twins */}
            <div className="glass-card-violet rounded-2xl p-6 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-violet-400 bg-violet-950/70 border border-violet-500/30 px-2.5 py-0.5 rounded-full">
                    STAGE 02 · SPATIAL CAD
                  </span>
                  <div className="h-8 w-8 grid place-items-center rounded-lg bg-violet-950/60 border border-violet-500/40 text-violet-300 group-hover:scale-110 transition-transform">
                    <Box className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white font-display mb-2 group-hover:text-violet-300 transition-colors">
                  2. 3D Hardware Digital Twins
                </h3>
                <p className="text-xs leading-relaxed text-slate-300">
                  Inspect interactive GLTF models of Arduino, ESP32, and custom PCBs with 360° orbital controls and pinout telemetry.
                </p>
              </div>
              <Link
                to="/playground"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-violet-400 hover:text-violet-300 pt-3 border-t border-white/[0.08]"
              >
                <span>Launch 3D Studio</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Card 3: Rose/Amber Theme - Virtual Circuit Workbench */}
            <div className="glass-card-rose rounded-2xl p-6 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 bg-rose-950/70 border border-rose-500/30 px-2.5 py-0.5 rounded-full">
                    STAGE 03 · SIMULATION
                  </span>
                  <div className="h-8 w-8 grid place-items-center rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-300 group-hover:scale-110 transition-transform">
                    <Cpu className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white font-display mb-2 group-hover:text-rose-300 transition-colors">
                  3. Virtual Circuit Workbench
                </h3>
                <p className="text-xs leading-relaxed text-slate-300">
                  Tune voltage rails, test Ohm's law, synthesize PWM signals, and stress-test H-bridge motor drivers with real-time fault protection.
                </p>
              </div>
              <Link
                to="/lab"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-rose-400 hover:text-rose-300 pt-3 border-t border-white/[0.08]"
              >
                <span>Enter Circuit Lab</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Card 4: Emerald Theme - AI Engineering Terminal */}
            <div className="glass-card-emerald rounded-2xl p-6 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/70 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                    STAGE 04 · NEURAL CO-PILOT
                  </span>
                  <div className="h-8 w-8 grid place-items-center rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 group-hover:scale-110 transition-transform">
                    <Bot className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white font-display mb-2 group-hover:text-emerald-300 transition-colors">
                  4. AI Engineering Terminal
                </h3>
                <p className="text-xs leading-relaxed text-slate-300">
                  Debug embedded C++ firmware, calculate servo torque, and analyze circuit topologies with a specialized robotics AI mentor.
                </p>
              </div>
              <Link
                to="/tutor"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 pt-3 border-t border-white/[0.08]"
              >
                <span>Initialize AI Tutor</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════
            SECTION C: FULL-WIDTH TELEMETRY METRICS BAR
           ════════════════════════════════════════════════════════════ */}
        <section className="w-full border-y border-white/[0.08] bg-[#050A18]/80 py-10 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: <Compass className="h-5 w-5 text-cyan-400" />, value: "18+", label: "Engineering Chapters" },
              { icon: <Layers className="h-5 w-5 text-cyan-400" />, value: "104+", label: "Interactive Spec Modules" },
              { icon: <Cpu className="h-5 w-5 text-cyan-400" />, value: "8+", label: "Real-Time Virtual Labs" },
              { icon: <Bot className="h-5 w-5 text-cyan-400" />, value: "24/7", label: "AI Neural Co-Pilot" },
            ].map(({ icon, value, label }) => (
              <div key={label} className="space-y-1.5 flex flex-col items-center">
                <div className="h-9 w-9 grid place-items-center rounded-lg bg-cyan-950/50 border border-cyan-500/20 mb-1">
                  {icon}
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white tracking-tight">
                  {value}
                </div>
                <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════
            SECTION D: GLOWING ACTIVE MISSION / QUICK RESUME BANNER
           ════════════════════════════════════════════════════════════ */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="relative rounded-3xl p-8 sm:p-10 text-center overflow-hidden bg-gradient-to-b from-[#0F172A]/90 to-[#090D1A]/95 border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.18)]">
            {/* Top ambient glow */}
            <div
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-96 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(0,240,255,0.25) 0%, transparent 70%)",
                filter: "blur(40px)",
              }}
            />

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-950/60 px-3.5 py-1 text-xs font-mono text-cyan-300">
                <Activity className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
                <span>MISSION TELEMETRY</span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white font-display">
                Welcome back, {profileName}! Ready to Resume Your Active Engineering Track?
              </h2>

              <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
                Currently docked at <strong className="text-cyan-300">Chapter {chapter.id}: {chapter.title}</strong> — {activeLesson.title} ({done}/{total} completed, {percent}%).
              </p>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/lesson/$lessonId"
                  params={{ lessonId: activeLesson.id }}
                  className="btn-neon-primary flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold uppercase tracking-wider text-[#030610]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Resume Active Lesson
                </Link>

                <Link
                  to="/path"
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-slate-300 hover:border-cyan-500/40 hover:text-white transition-all"
                >
                  <Compass className="h-4 w-4 text-cyan-400" />
                  View Full Syllabus
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            SECTION E: AI CONTENT DISCLOSURE & CAUTION NOTICE
           ═══════════════════════════════════════════════════════════ */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-2 pb-6">
          <div className="relative rounded-2xl p-6 sm:p-7 overflow-hidden border border-amber-500/30 bg-gradient-to-b from-[#181510]/80 via-[#0d111a]/90 to-[#070b14]/95 shadow-[0_0_30px_rgba(245,158,11,0.12)]">
            {/* Ambient accent glow */}
            <div
              className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(245,158,11,0.18) 0%, transparent 70%)",
                filter: "blur(30px)",
              }}
            />

            <div className="relative z-10 flex flex-col sm:flex-row items-start gap-4 sm:gap-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)]">
                <AlertTriangle className="h-6 w-6" />
              </div>

              <div className="space-y-2 text-left">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-950/40 px-2.5 py-0.5 text-xs font-mono font-semibold uppercase tracking-wider text-amber-400">
                  Caution Notice & AI Content Disclosure
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white font-display">
                  Notice Regarding AI-Generated Educational Lessons & Imagery
                </h3>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Please be advised that most of the curriculum lessons, accompanying visual diagrams, blueprints, and pictures hosted across the <strong className="text-white">ZROBO</strong> platform are created with AI and the assistance of artificial intelligence tools. While all content is synthesized to align with standard robotics, electronics, and engineering physics, these educational materials serve as algorithmic conceptual guides.
                </p>

                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  If any individual or organization has an issue, dispute, or concern regarding any AI reference, generated asset, or citation, you will be able to submit inquiries and formal complaints directly to our team through future <strong className="text-slate-300">Helpline Support</strong> options. <em className="text-amber-400/90 font-medium">Please note that these dedicated helpline support features are currently under development and unavailable in this release of the application.</em>
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 font-mono">
                  <span className="flex items-center gap-1.5 text-amber-400/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                    Helpline Support: Currently Unavailable (In Development)
                  </span>
                  <span>•</span>
                  <span>ZROBO Cyber-Engineering OS</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <AITutorFab />
    </AppShell>
  );
}
