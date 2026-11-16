import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Roadmap } from "@/components/zrobo/Roadmap";
import { AppShell } from "@/components/zrobo/AppShell";
import { AITutorFab } from "@/components/zrobo/AITutorFab";
import { useProgress } from "@/lib/progress";
import { CURRICULUM, type Lesson, type Chapter } from "@/data/curriculum";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Clock,
  Gem,
  Cpu,
  Trophy,
  ArrowRight,
  Info,
  Compass,
  PlayCircle,
  ShieldCheck,
  Workflow,
} from "lucide-react";

export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "Interactive Roadmap Matrix — ZRobo OS" },
      { name: "description", content: "Interactive Node Tree & Robotics Engineering Curriculum Roadmap" },
    ],
  }),
  component: RoadmapPage,
});

function RoadmapPage() {
  const { currentChapter, setCurrentChapter, chapterProgress, isCompleted, isChapterComplete } =
    useProgress();

  const chapter: Chapter =
    CURRICULUM.find((c) => c.id === currentChapter) ?? CURRICULUM[0];

  const { done, total, percent } = chapterProgress(chapter.id);
  const prevChapter = CURRICULUM.find((c) => c.id === chapter.id - 1);
  const nextChapter = CURRICULUM.find((c) => c.id === chapter.id + 1);

  const firstIncomplete = chapter.lessons.find((l) => !isCompleted(l.id)) ?? chapter.lessons[0];
  const [selectedLessonId, setSelectedLessonId] = useState<string>(firstIncomplete.id);

  useEffect(() => {
    const nextFirst = chapter.lessons.find((l) => !isCompleted(l.id)) ?? chapter.lessons[0];
    setSelectedLessonId(nextFirst.id);
  }, [chapter.id]);

  const activeLesson: Lesson =
    chapter.lessons.find((l) => l.id === selectedLessonId) ?? chapter.lessons[0];

  const activeDone = isCompleted(activeLesson.id);
  const chapterDone = isChapterComplete(chapter.id);

  return (
    <AppShell customTitle="Interactive Roadmap Matrix" customCategory="Robotics OS" activeTab="roadmap">
      <div className="space-y-6">
        {/* ── Chapter Control Deck (Upgraded Cyber-Glass) ── */}
        <section className="relative overflow-hidden rounded-2xl p-6 border border-cyan-500/25 bg-[#0A1226]/80 backdrop-blur-xl shadow-[0_0_40px_rgba(6,182,212,0.12)]">
          {/* Subtle cyan/blue radial backlight */}
          <div
            className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full opacity-60"
            style={{
              background: "radial-gradient(circle, rgba(0,240,255,0.2) 0%, transparent 70%)",
              filter: "blur(40px)",
            }}
          />

          {/* Circuit grid overlay */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0,240,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.1) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Chapter Info */}
            <div className="flex-1 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded border border-cyan-500/40 bg-cyan-950/60 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.2)]">
                  Chapter {chapter.id} of 18
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {done}/{total} Modules Completed
                </span>
                {chapterDone && (
                  <span className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded border border-emerald-500/40 bg-emerald-950/60 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Mastered
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-display">
                {chapter.title}
              </h1>
              <p className="text-sm max-w-2xl leading-relaxed text-slate-300">
                {chapter.tagline}
              </p>

              {/* Progress Bar with Glowing Leading Edge */}
              <div className="pt-2 max-w-xl">
                <div className="flex items-center justify-between text-xs font-mono mb-1.5 text-slate-400">
                  <span>Track Mastery</span>
                  <span className="text-cyan-400 font-bold">{percent}%</span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden bg-slate-900 border border-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out relative"
                    style={{
                      width: `${Math.max(percent, 1)}%`,
                      background: "linear-gradient(90deg, #00F0FF, #3B82F6)",
                      boxShadow: "0 0 14px rgba(0,240,255,0.6)",
                    }}
                  >
                    <span className="absolute right-0 top-0 bottom-0 w-2 bg-white rounded-full shadow-[0_0_8px_#ffffff]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Chapter Stepper Actions */}
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
              <button
                type="button"
                disabled={!prevChapter}
                onClick={() => prevChapter && setCurrentChapter(prevChapter.id)}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-cyan-500/40 hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev Ch
              </button>

              <button
                type="button"
                disabled={!nextChapter}
                onClick={() => nextChapter && setCurrentChapter(nextChapter.id)}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-cyan-500/40 hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
              >
                Next Ch <ChevronRight className="h-3.5 w-3.5" />
              </button>

              <Link
                to="/path"
                className="flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-950/30 px-3 py-2 text-xs font-semibold text-cyan-300 hover:border-cyan-400 hover:text-white transition-all"
              >
                <Compass className="h-3.5 w-3.5 text-cyan-400" />
                All Chapters
              </Link>

              <Link
                to="/quiz/$chapterId"
                params={{ chapterId: String(chapter.id) }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${chapterDone
                    ? "border border-amber-500/40 bg-amber-950/40 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.25)]"
                    : "border border-white/10 bg-slate-900/80 text-slate-400 hover:border-white/20"
                  }`}
              >
                <Trophy className="h-3.5 w-3.5 text-amber-400" />
                Chapter Quiz
              </Link>
            </div>
          </div>
        </section>

        {/* ── Dual-Pane Roadmap Workspace ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Pane: Roadmap Canvas with circuit grid */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            <div className="relative rounded-2xl p-5 border border-cyan-500/20 bg-[#0A1226]/70 backdrop-blur-xl shadow-lg">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 grid place-items-center rounded-md bg-cyan-950/60 border border-cyan-500/30 text-cyan-400">
                    <Workflow className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-display">
                    Interactive Lesson Tree
                  </span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400/80">
                  Select any node to launch objective
                </span>
              </div>

              <Roadmap
                chapterId={chapter.id}
                selectedLessonId={selectedLessonId}
                onSelectLesson={(id) => setSelectedLessonId(id)}
              />
            </div>

            {chapter.id === 1 && <CopyrightNoticeCard />}
          </div>

          {/* Right Pane: Lesson Inspector (Upgraded Glassmorphism) */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div
              className={`rounded-2xl p-6 backdrop-blur-xl transition-all duration-300 ${activeDone
                  ? "bg-[#0A1226]/85 border border-emerald-500/35 shadow-[0_0_30px_rgba(16,185,129,0.15)]"
                  : "bg-[#0A1226]/85 border border-cyan-500/35 shadow-[0_0_30px_rgba(6,182,212,0.15)]"
                }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-7 place-items-center rounded font-mono text-[10px] font-bold border border-cyan-500/40 bg-cyan-950/60 text-cyan-300">
                    {activeLesson.id}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-cyan-400">
                    Active Telemetry
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider border ${activeDone
                      ? "border-emerald-500/40 bg-emerald-950/50 text-emerald-300"
                      : "border-cyan-500/40 bg-cyan-950/50 text-cyan-300"
                    }`}
                >
                  {activeDone ? "Mastered" : "Active Objective"}
                </span>
              </div>

              {/* Title & Topics */}
              <div className="space-y-3">
                <h2 className="text-xl font-bold tracking-tight text-white font-display">
                  {activeLesson.title}
                </h2>
                <p className="text-xs leading-relaxed text-slate-300">
                  Part of {chapter.title}. Master theoretical engineering laws and test on the live circuit bench.
                </p>

                <div className="pt-1">
                  <p className="text-[10px] font-mono uppercase tracking-widest mb-2 text-slate-400">
                    Key Concepts & Modules
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeLesson.topics.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-white/10 bg-slate-900/80 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-2.5 pt-4 my-4 border-t border-white/[0.08]">
                {[
                  { icon: <Clock className="h-3 w-3" />, label: "Duration", value: "8-12 Mins" },
                  { icon: <Gem className="h-3 w-3" />, label: "Reward", value: "+25 Gems", highlight: true },
                  { icon: <Cpu className="h-3 w-3" />, label: "Lab Mode", value: "Interactive 3D" },
                  { icon: <ShieldCheck className="h-3 w-3" />, label: "Difficulty", value: chapter.id <= 12 ? "Beginner" : "Intermediate" },
                ].map(({ icon, label, value, highlight }) => (
                  <div
                    key={label}
                    className="rounded-xl p-2.5 border border-white/5 bg-slate-900/60"
                  >
                    <div className="flex items-center gap-1.5 mb-1 text-cyan-400">
                      {icon}
                      <span className="text-[9px] font-mono uppercase text-slate-400">
                        {label}
                      </span>
                    </div>
                    <p
                      className={`text-xs font-bold font-mono ${
                        highlight ? "text-cyan-400" : "text-white"
                      }`}
                    >
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Primary Neon CTA Button & Secondary Bench */}
              <div className="space-y-2.5">
                <Link
                  to="/lesson/$lessonId"
                  params={{ lessonId: activeLesson.id }}
                  className="btn-neon-primary w-full flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-xs font-bold uppercase tracking-wider text-[#030610]"
                >
                  <PlayCircle className="h-4 w-4" />
                  Open Lesson {activeLesson.id}
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Link>

                <Link
                  to="/lab"
                  className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs font-semibold border border-cyan-500/30 bg-slate-900/60 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-950/40 hover:text-white transition-all"
                >
                  <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                  Open Virtual Circuit Bench
                </Link>
              </div>

              {/* Progress Ring */}
              <div className="mt-4 pt-4 flex items-center justify-between text-xs border-t border-white/[0.08] text-slate-400">
                <div>
                  <p className="font-semibold text-white">Chapter Progression</p>
                  <p className="text-[11px] font-mono mt-0.5">
                    {done} of {total} completed ({percent}%)
                  </p>
                </div>
                <div className="relative h-11 w-11 grid place-items-center">
                  <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
                    <circle cx="22" cy="22" r="18" stroke="rgba(255,255,255,0.1)" strokeWidth="3" fill="none" />
                    <circle
                      cx="22"
                      cy="22"
                      r="18"
                      stroke="#00F0FF"
                      strokeWidth="3"
                      fill="none"
                      strokeDasharray={2 * Math.PI * 18}
                      strokeDashoffset={2 * Math.PI * 18 * (1 - percent / 100)}
                      strokeLinecap="round"
                      style={{ filter: "drop-shadow(0 0 6px rgba(0,240,255,0.7))" }}
                    />
                  </svg>
                  <span className="absolute font-mono text-[10px] font-bold text-cyan-400">
                    {percent}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AITutorFab />
    </AppShell>
  );
}

function CopyrightNoticeCard() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl p-4 border border-amber-500/25 bg-amber-950/20 transition-all">
      <div className="flex items-center justify-between cursor-pointer" onClick={() => setOpen(!open)}>
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-lg border border-amber-500/40 bg-amber-950/50 text-amber-300">
            <Info className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-[9px] font-mono font-bold uppercase tracking-widest text-amber-400">
              Notice · Non-Commercial Educational Reference
            </p>
            <p className="text-xs font-semibold text-white">
              Copyright & Hardware Documentation Disclosure
            </p>
          </div>
        </div>
        <button className="text-xs font-semibold text-amber-300">
          {open ? "Collapse" : "Read Disclosure"}
        </button>
      </div>

      {open && (
        <div className="mt-3 pt-3 text-xs leading-relaxed space-y-2 border-t border-amber-500/20 text-slate-300 animate-fade-in">
          <p>
            ZRobo is an educational platform created to teach robotics, electronics, and microcontrollers.
            Visual diagrams and schemas are provided for training purposes under public engineering documentation.
          </p>
          <p className="text-[11px] italic text-slate-400">
            All respective trademarks (Arduino, Espressif, Raspberry Pi, etc.) remain property of their owners.
          </p>
        </div>
      )}
    </div>
  );
}

