import { createFileRoute, Link } from "@tanstack/react-router";
import { CURRICULUM } from "@/data/curriculum";
import { useProgress } from "@/lib/progress";
import { useQuizBadges } from "@/lib/quizBadges";
import { AppShell } from "@/components/zrobo/AppShell";
import { TiltCard } from "@/components/zrobo/TiltCard";
import { Check, Lock, ChevronRight, Sparkles, Rocket, Trophy, Brain, Compass, BookOpen, Layers, Target } from "lucide-react";

export const Route = createFileRoute("/path")({
  head: () => ({ meta: [{ title: "Curriculum Architecture — ZRobo" }] }),
  component: PathPage,
});

function PathPage() {
  const { chapterProgress, currentChapter, setCurrentChapter, isChapterComplete } = useProgress();
  const { getBadge } = useQuizBadges();

  const beginner = CURRICULUM.filter((c) => c.id <= 12);
  const intermediate = CURRICULUM.filter((c) => c.id >= 13);

  const totalLessons = CURRICULUM.reduce((n, c) => n + c.lessons.length, 0);
  const totalCompleted = CURRICULUM.reduce((sum, c) => sum + chapterProgress(c.id).done, 0);
  const overallPercent = Math.round((totalCompleted / totalLessons) * 100);

  return (
    <AppShell customTitle="Curriculum Architecture" customCategory="Syllabus Matrix">
      <div className="space-y-8">
        {/* WIDESCREEN HEADER TELEMETRY STRIP */}
        <section className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#060B19]/90 p-6 backdrop-blur-xl shadow-[0_0_30px_rgba(0,240,255,0.06)] hud-corner-box">
          {/* Subtle blueprint grid line */}
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
          <span className="absolute top-3 right-4 font-mono text-[9px] text-cyan-400/70 select-none uppercase tracking-widest hidden md:inline-block">
            SPEC.CURRICULUM://18-CHAPTERS
          </span>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(0,240,255,0.2)]">
                  <Compass className="h-3.5 w-3.5" />
                </span>
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-400">
                  Curriculum Architecture
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Robotics Master Curriculum
              </h1>
              <p className="text-sm text-slate-300 max-w-xl">
                18 comprehensive chapters progressing from fundamental electricity and circuit laws
                to edge computing, kinematics, and autonomous robotics operating systems.
              </p>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-xl border border-cyan-500/20 bg-[#030610]/80 self-start md:self-center shadow-[0_0_15px_rgba(0,0,0,0.5)]">
              <div className="space-y-0.5">
                <p className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Overall Mastery</p>
                <p className="text-base sm:text-lg font-bold text-cyan-400 font-mono">
                  {totalCompleted}/{totalLessons} Lessons ({overallPercent}%)
                </p>
              </div>
              <div className="relative h-12 w-12 grid place-items-center shrink-0">
                <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                  <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.08)" strokeWidth="3.5" fill="none" />
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    stroke="#00F0FF"
                    strokeWidth="3.5"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 20}
                    strokeDashoffset={2 * Math.PI * 20 * (1 - overallPercent / 100)}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute font-mono text-xs font-bold text-cyan-300">
                  {overallPercent}%
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* WIDESCREEN TRACKS GRID: 2 COLUMNS ON DESKTOP */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* TRACK 01: BEGINNER FOUNDATIONS */}
          <TrackSection
            tone="blue"
            icon={<Sparkles className="h-4 w-4" />}
            eyebrow="Track 01 · Hardware & Circuits"
            title="Foundations of Robotics"
            subtitle={`${beginner.length} chapters · ${beginner.reduce((n, c) => n + c.lessons.length, 0)} lessons`}
            chapters={beginner}
            currentChapter={currentChapter}
            setCurrentChapter={setCurrentChapter}
            isChapterComplete={isChapterComplete}
            chapterProgress={chapterProgress}
            getBadge={getBadge}
          />

          {/* TRACK 02: INTERMEDIATE & ADVANCED */}
          <TrackSection
            tone="cyan"
            icon={<Rocket className="h-4 w-4" />}
            eyebrow="Track 02 · Autonomy & Control"
            title="Kinematics & Micro-Robotics"
            subtitle={`${intermediate.length} chapters · ${intermediate.reduce((n, c) => n + c.lessons.length, 0)} lessons`}
            chapters={intermediate}
            currentChapter={currentChapter}
            setCurrentChapter={setCurrentChapter}
            isChapterComplete={isChapterComplete}
            chapterProgress={chapterProgress}
            getBadge={getBadge}
          />
        </div>
      </div>
    </AppShell>
  );
}

type Tone = "blue" | "cyan";

function TrackSection({
  tone,
  icon,
  eyebrow,
  title,
  subtitle,
  chapters,
  currentChapter,
  setCurrentChapter,
  isChapterComplete,
  chapterProgress,
  getBadge,
}: {
  tone: Tone;
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  subtitle: string;
  chapters: typeof CURRICULUM;
  currentChapter: number;
  setCurrentChapter: (id: number) => void;
  isChapterComplete: (id: number) => boolean;
  chapterProgress: (id: number) => { done: number; total: number; percent: number };
  getBadge: (id: number) => { score: number; total: number } | undefined;
}) {
  const isBlue = tone === "blue";
  const accentColor = isBlue ? "text-blue-400" : "text-cyan-400";
  const borderColor = isBlue ? "border-blue-500/30" : "border-cyan-500/30";
  const bgBadge = isBlue ? "bg-blue-500/10" : "bg-cyan-500/10";
  const progressBarGrad = isBlue
    ? "bg-gradient-to-r from-blue-600 to-blue-400"
    : "bg-gradient-to-r from-cyan-600 to-cyan-400";

  return (
    <section className="rounded-2xl border border-cyan-500/20 bg-[#060B19]/80 p-5 sm:p-6 backdrop-blur-xl shadow-[0_0_25px_rgba(0,0,0,0.4)] space-y-4">
      {/* Track Header */}
      <div className="flex items-center gap-3 pb-3 border-b border-white/[0.08]">
        <span className={`grid h-9 w-9 place-items-center rounded-xl border ${borderColor} ${bgBadge} ${accentColor} shadow-[0_0_12px_rgba(0,240,255,0.15)]`}>
          {icon}
        </span>
        <div className="flex-1">
          <p className={`text-[10px] font-mono font-bold uppercase tracking-[0.25em] ${accentColor}`}>
            {eyebrow}
          </p>
          <h2 className="text-xl font-bold text-white tracking-tight leading-tight">{title}</h2>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>

      {/* Chapters Stack */}
      <ul className="space-y-3 pt-1">
        {chapters.map((c) => {
          const { done, total, percent } = chapterProgress(c.id);
          const prev = CURRICULUM.find((x) => x.id === c.id - 1);
          const locked = !!prev && !isChapterComplete(prev.id) && c.id !== currentChapter;
          const active = c.id === currentChapter;
          const chapterDone = isChapterComplete(c.id);
          const badge = getBadge(c.id);

          return (
            <li key={c.id}>
              <TiltCard className="w-full rounded-xl" intensity={3} active={!locked}>
                <button
                  type="button"
                  onClick={() => setCurrentChapter(c.id)}
                  className={`w-full overflow-hidden rounded-xl border p-4 text-left transition-all duration-300 ${
                    active
                      ? "border-cyan-400 bg-cyan-950/30 shadow-[0_0_20px_rgba(0,240,255,0.15)]"
                      : "border-white/[0.06] bg-[#0A1226]/50 hover:border-cyan-500/30 hover:bg-[#0A1226]/80"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg border text-xs font-mono font-bold ${
                        chapterDone
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                          : locked
                            ? "border-slate-800 bg-black/30 text-slate-600"
                            : active
                              ? "border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.3)]"
                              : "border-slate-700 bg-slate-800/40 text-slate-300"
                      }`}
                    >
                      {chapterDone ? (
                        <Check className="h-5 w-5 text-emerald-400" />
                      ) : locked ? (
                        <Lock className="h-4 w-4" />
                      ) : (
                        `C${c.id < 10 ? `0${c.id}` : c.id}`
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                        Chapter {c.id}
                      </p>
                      <p className="text-sm font-semibold text-white truncate">{c.title}</p>
                      <p className="text-xs text-slate-400 truncate">{c.tagline}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>
                      {done}/{total} Modules
                    </span>
                    <span className="font-bold text-slate-200">{percent}%</span>
                  </div>

                  <div className="mt-1.5 h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden border border-white/[0.04]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${progressBarGrad}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </button>
              </TiltCard>

              {active && (
                <div className="mt-2 space-y-2 rounded-xl border border-cyan-500/20 bg-[#030610]/90 p-4 shadow-[0_0_15px_rgba(0,0,0,0.6)]">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 px-1 font-bold">
                    Chapter Modules & Direct Jump
                  </p>
                  {c.lessons.map((l, lIdx) => (
                    <LessonRow key={l.id} lessonId={l.id} title={l.title} index={lIdx} />
                  ))}

                  <div className="pt-2 flex flex-col sm:flex-row gap-2">
                    <Link
                      to="/quiz/$chapterId"
                      params={{ chapterId: String(c.id) }}
                      className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-amber-400/40 bg-amber-500/10 py-2.5 px-3 text-xs font-bold text-amber-300 hover:bg-amber-500/20 transition"
                    >
                      {badge ? (
                        <Trophy className="h-4 w-4 text-amber-400" />
                      ) : chapterDone ? (
                        <Brain className="h-4 w-4 text-amber-400" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                      <span>
                        {badge
                          ? `Quiz Badge: ${badge.score}/${badge.total}`
                          : chapterDone
                            ? "Challenge Chapter Quiz"
                            : "Quiz Locked (Complete Lessons)"}
                      </span>
                    </Link>

                    <Link
                      to="/roadmap"
                      className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-950/40 py-2.5 px-3 text-center text-xs font-bold text-cyan-300 hover:bg-cyan-900/50 hover:border-cyan-400 transition shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                    >
                      <Target className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Focus on Roadmap</span>
                    </Link>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function LessonRow({ lessonId, title, index }: { lessonId: string; title: string; index: number }) {
  const { isCompleted } = useProgress();
  const done = isCompleted(lessonId);

  return (
    <Link
      to="/lesson/$lessonId"
      params={{ lessonId }}
      className="flex items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors hover:bg-cyan-950/30 group"
    >
      <span className="flex items-center gap-2.5 min-w-0">
        <span
          className={`grid h-5 w-5 shrink-0 place-items-center rounded border text-[9px] font-mono font-bold ${
            done
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
              : "border-slate-800 bg-white/[0.02] text-slate-500"
          }`}
        >
          {done ? <Check className="h-3 w-3" /> : lessonId}
        </span>
        <span className="text-slate-300 group-hover:text-cyan-100 font-medium transition-colors truncate">
          {title}
        </span>
      </span>
      <ChevronRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all shrink-0" />
    </Link>
  );
}
