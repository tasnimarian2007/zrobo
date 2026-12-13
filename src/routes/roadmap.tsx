import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Roadmap } from "@/components/zrobo/Roadmap";
import { AppShell } from "@/components/zrobo/AppShell";
import { AITutorFab } from "@/components/zrobo/AITutorFab";
import { useProgress } from "@/lib/progress";
import { useZRoboTheme } from "@/lib/theme";
import { CURRICULUM, type Lesson, type Chapter } from "@/data/curriculum";
import {
  getChapterTheme,
  getLessonOrChapterImage,
  type ChapterPattern,
} from "@/data/chapterThemes";
import {
  ChevronLeft,
  ChevronRight,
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

  const { isLight, toggleTheme } = useZRoboTheme();

  const chapter: Chapter =
    CURRICULUM.find((c) => c.id === currentChapter) ?? CURRICULUM[0];

  const theme = getChapterTheme(chapter.id);
  const ThemeIcon = theme.icon;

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
  const telemetryImage = getLessonOrChapterImage(chapter, activeLesson);

  return (
    <AppShell
      customTitle="Interactive Roadmap Matrix"
      customCategory="Robotics OS"
      activeTab="roadmap"
      lightTheme={isLight}
      onToggleTheme={toggleTheme}
    >
      <div className="space-y-6">
        {/* ── Chapter Control Deck (Thematic per Chapter) ── */}
        <section
          style={{
            borderColor: isLight ? `${theme.accentHex}35` : `${theme.accentHex}45`,
          }}
          className={`relative overflow-hidden rounded-2xl p-6 border transition-all duration-500 ${isLight
            ? "bg-white/95 shadow-[0_12px_36px_rgba(15,23,42,0.06)]"
            : "bg-[#0A1226]/85 backdrop-blur-xl shadow-[0_0_40px_rgba(6,182,212,0.12)]"
            }`}
        >
          {/* Chapter-Specific Radial Backlight */}
          <div
            className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full transition-colors duration-500"
            style={{
              background: `radial-gradient(circle, ${theme.accentHex}${isLight ? "1A" : "35"} 0%, transparent 70%)`,
              filter: "blur(40px)",
            }}
          />

          {/* Minimalist Thematic Pattern Overlay */}
          <ChapterBackdropPattern
            pattern={theme.pattern}
            accentHex={theme.accentHex}
            isLight={isLight}
          />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Chapter Info with Dynamic Chapter Logo */}
            <div className="flex-1 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  style={{
                    backgroundColor: isLight ? `${theme.accentHex}15` : `${theme.accentHex}22`,
                    borderColor: `${theme.accentHex}45`,
                    color: theme.accentHex,
                  }}
                  className="grid h-8 w-8 place-items-center rounded-xl border transition-all duration-300"
                >
                  <ThemeIcon className="h-4 w-4" />
                </div>

                <span
                  style={{
                    backgroundColor: isLight ? `${theme.accentHex}12` : `${theme.accentHex}20`,
                    borderColor: `${theme.accentHex}45`,
                    color: isLight ? theme.accentHex : "#FFFFFF",
                  }}
                  className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] px-2.5 py-1 rounded-full border"
                >
                  CH {chapter.id} · {theme.tag}
                </span>

                <span className={`text-xs font-mono ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                  {done}/{total} Modules Completed
                </span>

                {chapterDone && (
                  <span
                    className={`flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${isLight
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-emerald-500/40 bg-emerald-950/60 text-emerald-300"
                      }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Mastered
                  </span>
                )}
              </div>

              <h1
                className={`text-2xl sm:text-3xl font-extrabold tracking-tight font-display ${isLight ? "text-slate-900" : "text-white"
                  }`}
              >
                {chapter.title}
              </h1>
              <p className={`text-sm max-w-2xl leading-relaxed ${isLight ? "text-slate-600" : "text-slate-300"}`}>
                {chapter.tagline}
              </p>

              {/* Progress Bar with Chapter Accent */}
              <div className="pt-2 max-w-xl">
                <div className={`flex items-center justify-between text-xs font-mono mb-1.5 ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                  <span>Chapter Mastery</span>
                  <span style={{ color: theme.accentHex }} className="font-bold">
                    {percent}%
                  </span>
                </div>
                <div
                  className={`h-2 w-full rounded-full overflow-hidden border ${isLight ? "bg-slate-100 border-slate-200" : "bg-slate-900 border-white/10"
                    }`}
                >
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out relative"
                    style={{
                      width: `${Math.max(percent, 2)}%`,
                      background: `linear-gradient(90deg, ${theme.accentHex}, ${theme.accentSecondaryHex})`,
                      boxShadow: isLight ? "none" : `0 0 14px ${theme.accentHex}88`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Chapter Stepper Actions */}
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
              <button
                type="button"
                disabled={!prevChapter}
                onClick={() => prevChapter && setCurrentChapter(prevChapter.id)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all disabled:opacity-30 disabled:pointer-events-none ${isLight
                  ? "border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600 shadow-sm"
                  : "border-white/10 bg-slate-900/80 text-slate-300 hover:border-cyan-500/40 hover:text-white"
                  }`}
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev Ch
              </button>

              <button
                type="button"
                disabled={!nextChapter}
                onClick={() => nextChapter && setCurrentChapter(nextChapter.id)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all disabled:opacity-30 disabled:pointer-events-none ${isLight
                  ? "border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600 shadow-sm"
                  : "border-white/10 bg-slate-900/80 text-slate-300 hover:border-cyan-500/40 hover:text-white"
                  }`}
              >
                Next Ch <ChevronRight className="h-3.5 w-3.5" />
              </button>

              <Link
                to="/path"
                style={{
                  borderColor: `${theme.accentHex}45`,
                  color: isLight ? theme.accentHex : undefined,
                }}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${isLight
                  ? "bg-white hover:bg-slate-50 shadow-sm"
                  : "bg-cyan-950/30 text-cyan-300 hover:text-white"
                  }`}
              >
                <Compass className="h-3.5 w-3.5" />
                All Chapters
              </Link>

              <Link
                to="/quiz/$chapterId"
                params={{ chapterId: String(chapter.id) }}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${chapterDone
                  ? isLight
                    ? "border-amber-300 bg-amber-50 text-amber-700 shadow-sm"
                    : "border-amber-500/40 bg-amber-950/40 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.25)]"
                  : isLight
                    ? "border-slate-200 bg-white text-slate-600 hover:border-amber-300"
                    : "border-white/10 bg-slate-900/80 text-slate-400 hover:border-white/20"
                  }`}
              >
                <Trophy className="h-3.5 w-3.5 text-amber-500" />
                Chapter Quiz
              </Link>
            </div>
          </div>
        </section>

        {/* ── Dual-Pane Roadmap Workspace ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Pane: Thematic Roadmap Canvas */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            <div
              style={{
                borderColor: isLight ? `${theme.accentHex}28` : `${theme.accentHex}35`,
              }}
              className={`relative overflow-hidden rounded-2xl p-5 border transition-all duration-500 ${isLight
                ? "bg-white/95 shadow-[0_12px_36px_rgba(15,23,42,0.05)]"
                : "bg-[#0A1226]/75 backdrop-blur-xl shadow-lg"
                }`}
            >
              {/* Thematic Background Pattern inside Lesson Tree */}
              <ChapterBackdropPattern
                pattern={theme.pattern}
                accentHex={theme.accentHex}
                isLight={isLight}
              />

              <div
                className={`relative z-10 flex items-center justify-between pb-3 mb-3 border-b ${isLight ? "border-slate-200/80" : "border-white/[0.08]"
                  }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    style={{
                      backgroundColor: `${theme.accentHex}18`,
                      borderColor: `${theme.accentHex}45`,
                      color: theme.accentHex,
                    }}
                    className="h-7 w-7 grid place-items-center rounded-lg border"
                  >
                    <ThemeIcon className="h-3.5 w-3.5" />
                  </div>
                  <span
                    className={`text-xs font-bold uppercase tracking-wider font-display ${isLight ? "text-slate-800" : "text-slate-200"
                      }`}
                  >
                    Interactive Lesson Tree
                  </span>
                </div>
                <span
                  style={{ color: theme.accentHex }}
                  className="text-[10px] font-mono font-semibold"
                >
                  Select any node to inspect
                </span>
              </div>

              <div className="relative z-10">
                <Roadmap
                  chapterId={chapter.id}
                  selectedLessonId={selectedLessonId}
                  onSelectLesson={(id) => setSelectedLessonId(id)}
                  lightTheme={isLight}
                  accentHex={theme.accentHex}
                />
              </div>
            </div>

            {chapter.id === 1 && <CopyrightNoticeCard isLight={isLight} />}
          </div>

          {/* Right Pane: Active Telemetry Card with Chapter/Lesson Picture */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div
              style={{
                borderColor: activeDone
                  ? isLight
                    ? "#10B98166"
                    : "#10B98155"
                  : `${theme.accentHex}50`,
              }}
              className={`rounded-2xl p-6 border transition-all duration-300 ${isLight
                ? "bg-white shadow-[0_14px_40px_rgba(15,23,42,0.06)]"
                : "bg-[#0A1226]/85 backdrop-blur-xl shadow-[0_0_30px_rgba(6,182,212,0.12)]"
                }`}
            >
              {/* Header */}
              <div
                className={`flex items-center justify-between pb-3.5 mb-4 border-b ${isLight ? "border-slate-200/80" : "border-white/[0.08]"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      backgroundColor: `${theme.accentHex}15`,
                      borderColor: `${theme.accentHex}45`,
                      color: theme.accentHex,
                    }}
                    className="grid h-6 w-8 place-items-center rounded font-mono text-[10px] font-bold border"
                  >
                    {activeLesson.id}
                  </span>
                  <span
                    style={{ color: theme.accentHex }}
                    className="text-[10px] font-mono font-bold uppercase tracking-[0.18em]"
                  >
                    Active Telemetry
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider border ${activeDone
                    ? isLight
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-emerald-500/40 bg-emerald-950/50 text-emerald-300"
                    : isLight
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-cyan-500/40 bg-cyan-950/50 text-cyan-300"
                    }`}
                >
                  {activeDone ? "Mastered" : "Active Objective"}
                </span>
              </div>

              {/* Minimalist Chapter/Lesson Picture Preview */}
              {telemetryImage && (
                <div
                  className={`relative mb-4 overflow-hidden rounded-xl border ${isLight ? "border-slate-200 bg-slate-50" : "border-white/10 bg-slate-950"
                    }`}
                >
                  <img
                    src={telemetryImage.src}
                    alt={telemetryImage.alt}
                    className="w-full h-40 object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 py-2">
                    <p className="text-[10px] font-mono text-white/90 truncate">
                      {telemetryImage.alt}
                    </p>
                  </div>
                </div>
              )}

              {/* Title & Topics */}
              <div className="space-y-3">
                <h2
                  className={`text-xl font-bold tracking-tight font-display ${isLight ? "text-slate-900" : "text-white"
                    }`}
                >
                  {activeLesson.title}
                </h2>
                <p className={`text-xs leading-relaxed ${isLight ? "text-slate-600" : "text-slate-300"}`}>
                  Part of {chapter.title}. Master theoretical engineering laws and test on the live circuit bench.
                </p>

                <div className="pt-1">
                  <p
                    className={`text-[10px] font-mono uppercase tracking-widest mb-2 ${isLight ? "text-slate-400" : "text-slate-400"
                      }`}
                  >
                    Key Concepts & Modules
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeLesson.topics.map((t) => (
                      <span
                        key={t}
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${isLight
                          ? "border-slate-200 bg-slate-50 text-slate-700"
                          : "border-white/10 bg-slate-900/80 text-slate-300"
                          }`}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Metrics Grid */}
              <div
                className={`grid grid-cols-2 gap-2.5 pt-4 my-4 border-t ${isLight ? "border-slate-200/80" : "border-white/[0.08]"
                  }`}
              >
                {[
                  { icon: <Clock className="h-3 w-3" />, label: "Duration", value: "8-12 Mins" },
                  { icon: <Gem className="h-3 w-3" />, label: "Reward", value: "+25 Gems", highlight: true },
                  { icon: <Cpu className="h-3 w-3" />, label: "Lab Mode", value: "Interactive 3D" },
                  {
                    icon: <ShieldCheck className="h-3 w-3" />,
                    label: "Difficulty",
                    value: chapter.id <= 12 ? "Beginner" : "Intermediate",
                  },
                ].map(({ icon, label, value, highlight }) => (
                  <div
                    key={label}
                    className={`rounded-xl p-2.5 border ${isLight ? "border-slate-200/80 bg-slate-50/70" : "border-white/5 bg-slate-900/60"
                      }`}
                  >
                    <div
                      style={{ color: theme.accentHex }}
                      className="flex items-center gap-1.5 mb-1"
                    >
                      {icon}
                      <span className={`text-[9px] font-mono uppercase ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                        {label}
                      </span>
                    </div>
                    <p
                      style={highlight ? { color: theme.accentHex } : undefined}
                      className={`text-xs font-bold font-mono ${highlight ? "" : isLight ? "text-slate-900" : "text-white"
                        }`}
                    >
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Primary CTA Button & Secondary Bench */}
              <div className="space-y-2.5">
                <Link
                  to="/lesson/$lessonId"
                  params={{ lessonId: activeLesson.id }}
                  style={{
                    background: `linear-gradient(135deg, ${theme.accentHex}, ${theme.accentSecondaryHex})`,
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:brightness-110 transition-all"
                >
                  <PlayCircle className="h-4 w-4" />
                  Open Lesson {activeLesson.id}
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Link>

                <Link
                  to="/lab"
                  className={`w-full flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs font-semibold border transition-all ${isLight
                    ? "border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600"
                    : "border-cyan-500/30 bg-slate-900/60 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-950/40 hover:text-white"
                    }`}
                >
                  <Cpu style={{ color: theme.accentHex }} className="h-3.5 w-3.5" />
                  Open Virtual Circuit Bench
                </Link>
              </div>

              {/* Progress Ring */}
              <div
                className={`mt-4 pt-4 flex items-center justify-between text-xs border-t ${isLight ? "border-slate-200/80 text-slate-500" : "border-white/[0.08] text-slate-400"
                  }`}
              >
                <div>
                  <p className={`font-semibold ${isLight ? "text-slate-900" : "text-white"}`}>
                    Chapter Progression
                  </p>
                  <p className="text-[11px] font-mono mt-0.5">
                    {done} of {total} completed ({percent}%)
                  </p>
                </div>
                <div className="relative h-11 w-11 grid place-items-center">
                  <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
                    <circle
                      cx="22"
                      cy="22"
                      r="18"
                      stroke={isLight ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.1)"}
                      strokeWidth="3"
                      fill="none"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r="18"
                      stroke={theme.accentHex}
                      strokeWidth="3"
                      fill="none"
                      strokeDasharray={2 * Math.PI * 18}
                      strokeDashoffset={2 * Math.PI * 18 * (1 - percent / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span
                    style={{ color: theme.accentHex }}
                    className="absolute font-mono text-[10px] font-bold"
                  >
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

/**
 * Minimalist SVG thematic backdrop per chapter category (ultra-lightweight).
 */
function ChapterBackdropPattern({
  pattern,
  accentHex,
  isLight,
}: {
  pattern: ChapterPattern;
  accentHex: string;
  isLight: boolean;
}) {
  const opacity = isLight ? 0.08 : 0.14;

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity }}
      aria-hidden="true"
    >
      <defs>
        {pattern === "sonar" && (
          <pattern id="pat-sonar" width="120" height="120" patternUnits="userSpaceOnUse">
            <circle cx="60" cy="60" r="18" fill="none" stroke={accentHex} strokeWidth="1" />
            <circle cx="60" cy="60" r="38" fill="none" stroke={accentHex} strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="60" cy="60" r="56" fill="none" stroke={accentHex} strokeWidth="0.8" />
          </pattern>
        )}
        {pattern === "circuits" && (
          <pattern id="pat-circuits" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M0 20 H30 L40 30 H80 M20 0 V40 L30 50 V80" fill="none" stroke={accentHex} strokeWidth="1.2" />
            <circle cx="30" cy="20" r="2.5" fill={accentHex} />
            <circle cx="30" cy="50" r="2.5" fill={accentHex} />
          </pattern>
        )}
        {pattern === "silicon" && (
          <pattern id="pat-silicon" width="60" height="60" patternUnits="userSpaceOnUse">
            <rect x="18" y="18" width="24" height="24" rx="4" fill="none" stroke={accentHex} strokeWidth="1.2" />
            <line x1="24" y1="10" x2="24" y2="18" stroke={accentHex} strokeWidth="1.2" />
            <line x1="36" y1="10" x2="36" y2="18" stroke={accentHex} strokeWidth="1.2" />
            <line x1="24" y1="42" x2="24" y2="50" stroke={accentHex} strokeWidth="1.2" />
            <line x1="36" y1="42" x2="36" y2="50" stroke={accentHex} strokeWidth="1.2" />
          </pattern>
        )}
        {pattern === "code" && (
          <pattern id="pat-code" width="72" height="72" patternUnits="userSpaceOnUse">
            <path d="M22 26 L14 36 L22 46 M50 26 L58 36 L50 46 M39 22 L33 50" fill="none" stroke={accentHex} strokeWidth="1.4" strokeLinecap="round" />
          </pattern>
        )}
        {pattern === "motion" && (
          <pattern id="pat-motion" width="90" height="90" patternUnits="userSpaceOnUse">
            <circle cx="45" cy="45" r="22" fill="none" stroke={accentHex} strokeWidth="1.2" strokeDasharray="8 6" />
            <circle cx="45" cy="45" r="8" fill="none" stroke={accentHex} strokeWidth="1.2" />
          </pattern>
        )}
        {pattern === "power" && (
          <pattern id="pat-power" width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M36 12 L22 34 H34 L28 52 L42 30 H30 Z" fill="none" stroke={accentHex} strokeWidth="1.2" />
          </pattern>
        )}
        {pattern === "neural" && (
          <pattern id="pat-neural" width="100" height="100" patternUnits="userSpaceOnUse">
            <line x1="20" y1="20" x2="80" y2="40" stroke={accentHex} strokeWidth="1" />
            <line x1="20" y1="80" x2="80" y2="40" stroke={accentHex} strokeWidth="1" />
            <circle cx="20" cy="20" r="3" fill={accentHex} />
            <circle cx="20" cy="80" r="3" fill={accentHex} />
            <circle cx="80" cy="40" r="3" fill={accentHex} />
          </pattern>
        )}
        {(pattern === "robotics" || pattern === "mechanics" || pattern === "cad") && (
          <pattern id="pat-grid" width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M 44 0 L 0 0 0 44" fill="none" stroke={accentHex} strokeWidth="1" />
            <circle cx="0" cy="0" r="2" fill={accentHex} />
          </pattern>
        )}
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={`url(#${pattern === "robotics" || pattern === "mechanics" || pattern === "cad"
          ? "pat-grid"
          : `pat-${pattern}`
          })`}
      />
    </svg>
  );
}

function CopyrightNoticeCard({ isLight }: { isLight: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`rounded-xl p-4 border transition-all ${isLight ? "border-amber-200 bg-amber-50/70" : "border-amber-500/25 bg-amber-950/20"
        }`}
    >
      <div className="flex items-center justify-between cursor-pointer" onClick={() => setOpen(!open)}>
        <div className="flex items-center gap-2.5">
          <span
            className={`grid h-7 w-7 place-items-center rounded-lg border ${isLight
              ? "border-amber-300 bg-amber-100 text-amber-700"
              : "border-amber-500/40 bg-amber-950/50 text-amber-300"
              }`}
          >
            <Info className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className={`text-[9px] font-mono font-bold uppercase tracking-widest ${isLight ? "text-amber-700" : "text-amber-400"}`}>
              Notice · Non-Commercial Educational Reference
            </p>
            <p className={`text-xs font-semibold ${isLight ? "text-slate-900" : "text-white"}`}>
              Copyright & Hardware Documentation Disclosure
            </p>
          </div>
        </div>
        <button className={`text-xs font-semibold ${isLight ? "text-amber-700" : "text-amber-300"}`}>
          {open ? "Collapse" : "Read Disclosure"}
        </button>
      </div>

      {open && (
        <div
          className={`mt-3 pt-3 text-xs leading-relaxed space-y-2 border-t animate-fade-in ${isLight ? "border-amber-200 text-slate-700" : "border-amber-500/20 text-slate-300"
            }`}
        >
          <p>
            ZRobo is an educational platform created to teach robotics, electronics, and microcontrollers.
            Visual diagrams and schemas are provided for training purposes under public engineering documentation.
          </p>
          <p className={`text-[11px] italic ${isLight ? "text-slate-500" : "text-slate-400"}`}>
            All respective trademarks (Arduino, Espressif, Raspberry Pi, etc.) remain property of their owners.
          </p>
        </div>
      )}
    </div>
  );
}
