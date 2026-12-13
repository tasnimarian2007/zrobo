import { createFileRoute, Link } from "@tanstack/react-router";
import { CURRICULUM } from "@/data/curriculum";
import { getChapterTheme } from "@/data/chapterThemes";
import { useProgress } from "@/lib/progress";
import { useQuizBadges } from "@/lib/quizBadges";
import { useZRoboTheme } from "@/lib/theme";
import { AppShell } from "@/components/zrobo/AppShell";
import { TiltCard } from "@/components/zrobo/TiltCard";
import {
  Check,
  Lock,
  ChevronRight,
  Sparkles,
  Rocket,
  Trophy,
  Brain,
  Compass,
  Target,
} from "lucide-react";

export const Route = createFileRoute("/path")({
  head: () => ({ meta: [{ title: "Curriculum Architecture — ZRobo" }] }),
  component: PathPage,
});

function PathPage() {
  const { chapterProgress, currentChapter, setCurrentChapter, isChapterComplete } = useProgress();
  const { getBadge } = useQuizBadges();
  const { isLight, toggleTheme } = useZRoboTheme();

  const beginner = CURRICULUM.filter((c) => c.id <= 12);
  const intermediate = CURRICULUM.filter((c) => c.id >= 13);

  const totalLessons = CURRICULUM.reduce((n, c) => n + c.lessons.length, 0);
  const totalCompleted = CURRICULUM.reduce((sum, c) => sum + chapterProgress(c.id).done, 0);
  const overallPercent = Math.round((totalCompleted / totalLessons) * 100);

  return (
    <AppShell
      customTitle="Curriculum Architecture"
      customCategory="Syllabus Matrix"
      lightTheme={isLight}
      onToggleTheme={toggleTheme}
    >
      <div className="space-y-8">
        {/* WIDESCREEN HEADER TELEMETRY STRIP */}
        <section
          className={`relative overflow-hidden rounded-2xl border p-6 transition-all ${
            isLight
              ? "border-slate-200/90 bg-white/95 shadow-[0_12px_36px_rgba(15,23,42,0.06)]"
              : "border-cyan-500/25 bg-[#060B19]/90 backdrop-blur-xl shadow-[0_0_30px_rgba(0,240,255,0.06)] hud-corner-box"
          }`}
        >
          <div
            className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent ${
              isLight ? "via-blue-500/40" : "via-cyan-400/50"
            } to-transparent`}
          />
          <span
            className={`absolute top-3 right-4 font-mono text-[9px] select-none uppercase tracking-widest hidden md:inline-block ${
              isLight ? "text-blue-600/70" : "text-cyan-400/70"
            }`}
          >
            SPEC.CURRICULUM://22-CHAPTERS
          </span>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span
                  className={`grid h-7 w-7 place-items-center rounded-lg border ${
                    isLight
                      ? "bg-blue-50 text-blue-600 border-blue-200"
                      : "bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-[0_0_10px_rgba(0,240,255,0.2)]"
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                </span>
                <span
                  className={`text-[10px] font-mono font-bold uppercase tracking-[0.25em] ${
                    isLight ? "text-blue-600" : "text-cyan-400"
                  }`}
                >
                  Curriculum Architecture
                </span>
              </div>
              <h1
                className={`text-2xl sm:text-3xl font-extrabold tracking-tight font-display ${
                  isLight ? "text-slate-900" : "text-white"
                }`}
              >
                Robotics Master Curriculum
              </h1>
              <p className={`text-sm max-w-xl ${isLight ? "text-slate-600" : "text-slate-300"}`}>
                22 comprehensive chapters progressing from fundamental electricity and circuit laws
                to edge computing, kinematics, and autonomous robotics operating systems.
              </p>
            </div>

            <div
              className={`flex items-center gap-4 p-4 rounded-xl border self-start md:self-center ${
                isLight
                  ? "border-slate-200 bg-slate-50/80 shadow-sm"
                  : "border-cyan-500/20 bg-[#030610]/80 shadow-[0_0_15px_rgba(0,0,0,0.5)]"
              }`}
            >
              <div className="space-y-0.5">
                <p className={`text-[10px] font-mono uppercase tracking-wider ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                  Overall Mastery
                </p>
                <p className={`text-base sm:text-lg font-bold font-mono ${isLight ? "text-blue-600" : "text-cyan-400"}`}>
                  {totalCompleted}/{totalLessons} Lessons ({overallPercent}%)
                </p>
              </div>
              <div className="relative h-12 w-12 grid place-items-center shrink-0">
                <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    stroke={isLight ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.08)"}
                    strokeWidth="3.5"
                    fill="none"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    stroke={isLight ? "#2563EB" : "#00F0FF"}
                    strokeWidth="3.5"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 20}
                    strokeDashoffset={2 * Math.PI * 20 * (1 - overallPercent / 100)}
                    strokeLinecap="round"
                  />
                </svg>
                <span className={`absolute font-mono text-xs font-bold ${isLight ? "text-blue-600" : "text-cyan-300"}`}>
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
            isLight={isLight}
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
            isLight={isLight}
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
  isLight,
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
  isLight: boolean;
}) {
  const isBlue = tone === "blue";
  const accentColor = isLight
    ? isBlue
      ? "text-blue-600"
      : "text-indigo-600"
    : isBlue
      ? "text-blue-400"
      : "text-cyan-400";
  const borderColor = isLight
    ? isBlue
      ? "border-blue-200"
      : "border-indigo-200"
    : isBlue
      ? "border-blue-500/30"
      : "border-cyan-500/30";
  const bgBadge = isLight
    ? isBlue
      ? "bg-blue-50"
      : "bg-indigo-50"
    : isBlue
      ? "bg-blue-500/10"
      : "bg-cyan-500/10";

  return (
    <section
      className={`rounded-2xl border p-5 sm:p-6 space-y-4 transition-all ${
        isLight
          ? "border-slate-200/90 bg-white/95 shadow-[0_12px_36px_rgba(15,23,42,0.05)]"
          : "border-cyan-500/20 bg-[#060B19]/80 backdrop-blur-xl shadow-[0_0_25px_rgba(0,0,0,0.4)]"
      }`}
    >
      {/* Track Header */}
      <div
        className={`flex items-center gap-3 pb-3 border-b ${
          isLight ? "border-slate-200/80" : "border-white/[0.08]"
        }`}
      >
        <span className={`grid h-9 w-9 place-items-center rounded-xl border ${borderColor} ${bgBadge} ${accentColor}`}>
          {icon}
        </span>
        <div className="flex-1">
          <p className={`text-[10px] font-mono font-bold uppercase tracking-[0.25em] ${accentColor}`}>
            {eyebrow}
          </p>
          <h2 className={`text-xl font-bold tracking-tight leading-tight ${isLight ? "text-slate-900" : "text-white"}`}>
            {title}
          </h2>
          <p className={`text-xs ${isLight ? "text-slate-500" : "text-slate-400"}`}>{subtitle}</p>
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
          const chTheme = getChapterTheme(c.id);
          const ChIcon = chTheme.icon;

          return (
            <li key={c.id}>
              <TiltCard className="w-full rounded-xl" intensity={3} active={!locked}>
                <button
                  type="button"
                  onClick={() => setCurrentChapter(c.id)}
                  style={
                    active
                      ? {
                          borderColor: chTheme.accentHex,
                          boxShadow: isLight
                            ? `0 8px 24px ${chTheme.accentHex}1A`
                            : `0 0 20px ${chTheme.accentHex}30`,
                        }
                      : undefined
                  }
                  className={`w-full overflow-hidden rounded-xl border p-4 text-left transition-all duration-300 ${
                    isLight
                      ? active
                        ? "bg-blue-50/40"
                        : "border-slate-200/80 bg-white hover:border-blue-300 hover:bg-slate-50/80"
                      : active
                        ? "bg-cyan-950/30"
                        : "border-white/[0.06] bg-[#0A1226]/50 hover:border-cyan-500/30 hover:bg-[#0A1226]/80"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      style={
                        !locked && !chapterDone
                          ? {
                              borderColor: `${chTheme.accentHex}55`,
                              backgroundColor: isLight ? `${chTheme.accentHex}12` : `${chTheme.accentHex}20`,
                              color: chTheme.accentHex,
                            }
                          : undefined
                      }
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-xs font-mono font-bold ${
                        chapterDone
                          ? isLight
                            ? "border-emerald-300 bg-emerald-50 text-emerald-600"
                            : "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                          : locked
                            ? isLight
                              ? "border-slate-200 bg-slate-100 text-slate-400"
                              : "border-slate-800 bg-black/30 text-slate-600"
                            : ""
                      }`}
                    >
                      {chapterDone ? (
                        <Check className="h-5 w-5 text-emerald-500" />
                      ) : locked ? (
                        <Lock className="h-4 w-4" />
                      ) : (
                        <ChIcon className="h-5 w-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                          Chapter {c.id}
                        </p>
                        <span
                          style={{ color: chTheme.accentHex }}
                          className="text-[9px] font-mono font-bold uppercase tracking-wider"
                        >
                          · {chTheme.tag}
                        </span>
                      </div>
                      <p className={`text-sm font-semibold truncate ${isLight ? "text-slate-900" : "text-white"}`}>
                        {c.title}
                      </p>
                      <p className={`text-xs truncate ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                        {c.tagline}
                      </p>
                    </div>
                    <ChevronRight className={`h-4 w-4 ${isLight ? "text-slate-400" : "text-slate-500"}`} />
                  </div>

                  <div className={`mt-3 flex items-center justify-between text-[11px] font-mono ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                    <span>
                      {done}/{total} Modules
                    </span>
                    <span className={`font-bold ${isLight ? "text-slate-800" : "text-slate-200"}`}>{percent}%</span>
                  </div>

                  <div
                    className={`mt-1.5 h-1.5 w-full rounded-full overflow-hidden border ${
                      isLight ? "bg-slate-100 border-slate-200/80" : "bg-slate-800/80 border-white/[0.04]"
                    }`}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${percent}%`,
                        background: `linear-gradient(90deg, ${chTheme.accentHex}, ${chTheme.accentSecondaryHex})`,
                      }}
                    />
                  </div>
                </button>
              </TiltCard>

              {active && (
                <div
                  className={`mt-2 space-y-2 rounded-xl border p-4 ${
                    isLight
                      ? "border-slate-200 bg-slate-50/90 shadow-sm"
                      : "border-cyan-500/20 bg-[#030610]/90 shadow-[0_0_15px_rgba(0,0,0,0.6)]"
                  }`}
                >
                  <p
                    style={{ color: chTheme.accentHex }}
                    className="text-[10px] font-mono uppercase tracking-widest px-1 font-bold"
                  >
                    Chapter Modules & Direct Jump
                  </p>
                  {c.lessons.map((l, lIdx) => (
                    <LessonRow
                      key={l.id}
                      lessonId={l.id}
                      title={l.title}
                      index={lIdx}
                      isLight={isLight}
                      accentHex={chTheme.accentHex}
                    />
                  ))}

                  <div className="pt-2 flex flex-col sm:flex-row gap-2">
                    <Link
                      to="/quiz/$chapterId"
                      params={{ chapterId: String(c.id) }}
                      className={`flex-1 flex items-center justify-center gap-2 rounded-lg border py-2.5 px-3 text-xs font-bold transition ${
                        isLight
                          ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                          : "border-amber-400/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
                      }`}
                    >
                      {badge ? (
                        <Trophy className="h-4 w-4 text-amber-500" />
                      ) : chapterDone ? (
                        <Brain className="h-4 w-4 text-amber-500" />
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
                      style={{
                        backgroundColor: isLight ? chTheme.accentHex : undefined,
                        borderColor: isLight ? chTheme.accentHex : `${chTheme.accentHex}66`,
                      }}
                      className={`flex-1 flex items-center justify-center gap-2 rounded-lg border py-2.5 px-3 text-center text-xs font-bold transition ${
                        isLight
                          ? "text-white hover:brightness-110 shadow-sm"
                          : "bg-cyan-950/40 text-cyan-300 hover:bg-cyan-900/50"
                      }`}
                    >
                      <Target className="h-3.5 w-3.5" />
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

function LessonRow({
  lessonId,
  title,
  isLight,
  accentHex,
}: {
  lessonId: string;
  title: string;
  index: number;
  isLight: boolean;
  accentHex: string;
}) {
  const { isCompleted } = useProgress();
  const done = isCompleted(lessonId);

  return (
    <Link
      to="/lesson/$lessonId"
      params={{ lessonId }}
      className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors group ${
        isLight ? "hover:bg-white" : "hover:bg-cyan-950/30"
      }`}
    >
      <span className="flex items-center gap-2.5 min-w-0">
        <span
          className={`grid h-5 w-5 shrink-0 place-items-center rounded border text-[9px] font-mono font-bold ${
            done
              ? isLight
                ? "border-emerald-300 bg-emerald-50 text-emerald-600"
                : "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
              : isLight
                ? "border-slate-200 bg-white text-slate-600"
                : "border-slate-800 bg-white/[0.02] text-slate-500"
          }`}
        >
          {done ? <Check className="h-3 w-3" /> : lessonId}
        </span>
        <span
          className={`font-medium transition-colors truncate ${
            isLight ? "text-slate-700 group-hover:text-slate-950" : "text-slate-300 group-hover:text-cyan-100"
          }`}
        >
          {title}
        </span>
      </span>
      <ChevronRight
        style={{ color: accentHex }}
        className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0"
      />
    </Link>
  );
}
