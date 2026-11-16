import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { getLesson, CURRICULUM, type LessonBlock } from "@/data/curriculum";
import { useProgress } from "@/lib/progress";
import { AppShell } from "@/components/zrobo/AppShell";
import { AITutorFab } from "@/components/zrobo/AITutorFab";
import {
  ArrowLeft,
  Check,
  RotateCcw,
  ChevronRight,
  Brain,
  Cpu,
  BookOpen,
  Sparkles,
  Bot,
  Layers,
  Terminal,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Workflow,
} from "lucide-react";

export const Route = createFileRoute("/lesson/$lessonId")({
  head: ({ params }) => {
    const found = getLesson(params.lessonId);
    return {
      meta: [
        { title: found ? `${found.lesson.title} — ZRobo Engineering` : "Lesson — ZRobo" },
        {
          name: "description",
          content: found ? `Lesson ${found.lesson.id}: ${found.lesson.title}` : "ZRobo lesson",
        },
      ],
    };
  },
  component: LessonPage,
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <h1 className="text-2xl font-bold text-white">Lesson not found</h1>
        <Link to="/path" className="mt-3 inline-block text-blue-400 underline">
          Return to Curriculum Path
        </Link>
      </div>
    </div>
  ),
});

function LessonPage() {
  const { lessonId } = Route.useParams();
  const found = getLesson(lessonId);
  const navigate = useNavigate();
  const { isCompleted, completeLesson, resetLesson, setCurrentChapter, isChapterComplete } =
    useProgress();

  if (!found) {
    return (
      <main className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Lesson not found</h1>
          <Link to="/path" className="mt-3 inline-block text-blue-400 underline">
            Return to Curriculum Path
          </Link>
        </div>
      </main>
    );
  }

  const { chapter, lesson } = found;
  const done = isCompleted(lesson.id);
  const idx = chapter.lessons.findIndex((l) => l.id === lesson.id);
  const nextInChapter = chapter.lessons[idx + 1];
  const nextChapter = CURRICULUM.find((c) => c.id === chapter.id + 1);
  const nextLesson = nextInChapter ?? nextChapter?.lessons[0];
  const chapterDone = isChapterComplete(chapter.id);

  return (
    <AppShell customTitle={`Lesson ${lesson.id}: ${lesson.title}`} customCategory={`Chapter 0${chapter.id}`}>
      <div className="space-y-6">
        {/* Navigation Breadcrumb Strip */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs">
            <Link
              to="/path"
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white hover:border-blue-500/30 transition"
              title="Return to Curriculum Path"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
              <Link to="/path" className="hover:text-blue-400 transition-colors">
                Curriculum
              </Link>
              <span>/</span>
              <span className="text-slate-300">Ch 0{chapter.id}: {chapter.title}</span>
              <span>/</span>
              <span className="text-blue-400 font-semibold">Lesson {lesson.id}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${done
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                  : "border-blue-500/30 bg-blue-500/10 text-blue-300"
                }`}
            >
              {done ? (
                <>
                  <Check className="h-3 w-3" /> Completed (+15 XP)
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3" /> In Progress
                </>
              )}
            </span>
          </div>
        </div>

        {/* WIDESCREEN 2-COLUMN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* MAIN LESSON CONTENT COLUMN (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-6">
            <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-6 sm:p-8 backdrop-blur-xl shadow-xl">
              {/* Header accent */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600/40 via-blue-400/80 to-transparent" />

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-blue-400">
                    MODULE // SPEC.0{chapter.id}.{lesson.id}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {lesson.title}
                </h1>
                <p className="text-sm text-slate-400">{chapter.tagline}</p>
              </div>

              {/* Key topics technical badges */}
              <div className="mt-6 pt-5 border-t border-white/[0.08]">
                <h2 className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
                  Core Engineering Concepts
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {lesson.topics.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-black/40 px-3 py-1.5 text-xs font-medium text-slate-300"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Body Content Blocks */}
              <div className="mt-8 pt-6 border-t border-white/[0.08]">
                {lesson.content && lesson.content.length > 0 ? (
                  <div className="space-y-6">
                    {lesson.content.map((block, i) => (
                      <ContentBlock key={i} block={block} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/[0.1] bg-black/20 p-6 text-center text-xs text-slate-400">
                    <p className="font-mono uppercase text-slate-500 mb-1">Interactive Syllabus Unit</p>
                    <p>Review key engineering concepts above, then execute the live circuit simulation.</p>
                  </div>
                )}
              </div>

              {/* Action Buttons Footer */}
              <div className="mt-8 pt-6 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {done ? (
                    <button
                      onClick={() => resetLesson(lesson.id)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-white/[0.06] hover:border-white/[0.15] transition-all duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 select-none"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Retake Module
                    </button>
                  ) : (
                    <button
                      onClick={() => completeLesson(lesson.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-xs font-bold text-white shadow-[0_2px_10px_rgba(59,130,246,0.3)] transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 select-none"
                    >
                      <Check className="h-4 w-4" /> Mark Module Complete (+15 XP)
                    </button>
                  )}
                </div>

                {nextLesson && (
                  <button
                    onClick={() => {
                      if (nextLesson.id !== lesson.id) {
                        const nextCh = CURRICULUM.find((c) =>
                          c.lessons.some((l) => l.id === nextLesson.id),
                        );
                        if (nextCh) setCurrentChapter(nextCh.id);
                        navigate({ to: "/lesson/$lessonId", params: { lessonId: nextLesson.id } });
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-blue-500/40 bg-blue-500/10 px-5 py-2.5 text-xs font-bold text-blue-300 hover:bg-blue-500/20 transition"
                  >
                    <span>Next: {nextLesson.title}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </section>
          </div>

          {/* SIDEBAR CONTEXT PANEL (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Chapter modules navigator */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-5 backdrop-blur-xl shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <div>
                  <p className="text-[10px] font-mono uppercase text-slate-500 font-bold">Chapter Sequence</p>
                  <h3 className="text-sm font-bold text-white">{chapter.title}</h3>
                </div>
                <span className="font-mono text-xs text-blue-400 font-bold">
                  {idx + 1}/{chapter.lessons.length}
                </span>
              </div>

              <ul className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
                {chapter.lessons.map((l, lIdx) => {
                  const isCur = l.id === lesson.id;
                  const isDone = isCompleted(l.id);
                  return (
                    <li key={l.id}>
                      <Link
                        to="/lesson/$lessonId"
                        params={{ lessonId: l.id }}
                        className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-all ${isCur
                            ? "border border-blue-500/40 bg-blue-500/10 text-white font-bold"
                            : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
                          }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <span
                            className={`grid h-5 w-5 shrink-0 place-items-center rounded border text-[9px] font-mono font-bold ${
                              isDone
                                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                                : isCur
                                  ? "border-blue-400 bg-blue-500/20 text-blue-300"
                                  : "border-slate-800 bg-black/20 text-slate-500"
                            }`}
                          >
                            {isDone ? <Check className="h-3 w-3" /> : lIdx + 1}
                          </span>
                          <span className="truncate">{l.title}</span>
                        </span>
                        <ChevronRight className={`h-3 w-3 shrink-0 ${isCur ? "text-blue-400" : "text-slate-600"}`} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Circuit Lab Jump Tile */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-5 backdrop-blur-xl shadow-lg space-y-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                  <Cpu className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Hands-on Laboratory</h4>
                  <p className="text-[11px] text-slate-400">Test hardware theory in live simulation</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Apply Ohm's law, H-bridge DC motors, logic gates, and ultrasonic sonar sensors in the interactive workbench.
              </p>
              <Link
                to="/lab"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20 transition"
              >
                <span>Launch Circuit Lab</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Chapter Assessment Gate */}
            {chapterDone && (
              <div className="rounded-2xl border border-amber-400/30 bg-amber-950/20 p-5 backdrop-blur-xl shadow-lg space-y-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl border border-amber-400/40 bg-amber-500/10 text-amber-300">
                    <Brain className="h-4 w-4" />
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">Boss Quiz Ready</h4>
                    <p className="text-[11px] text-amber-400/80">All chapter lessons complete</p>
                  </div>
                </div>
                <Link
                  to="/quiz/$chapterId"
                  params={{ chapterId: String(chapter.id) }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 py-2.5 text-xs font-bold text-black transition"
                >
                  <span>Take Chapter {chapter.id} Assessment</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <AITutorFab />
    </AppShell>
  );
}

function ContentBlock({ block }: { block: LessonBlock }) {
  switch (block.type) {
    case "heading":
      return (
        <h3 className="mt-6 flex items-center gap-2 text-lg font-bold text-white border-b border-cyan-500/20 pb-2.5 font-display">
          <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(0,240,255,0.6)]" />
          {block.text}
        </h3>
      );
    case "paragraph":
      return <p className="text-sm leading-relaxed text-slate-300">{block.text}</p>;
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className={`space-y-2.5 ${block.ordered ? "list-decimal pl-5" : ""}`}>
          {block.items.map((it, i) => (
            <li
              key={i}
              className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-slate-900/60 p-3.5 text-xs sm:text-sm border-l-2 border-l-cyan-400 backdrop-blur-sm shadow-sm hover:border-l-cyan-300 hover:bg-slate-900/80 transition-all"
            >
              {!block.ordered && (
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(0,240,255,0.6)]" />
              )}
              <span className="text-slate-300 leading-relaxed">
                {it.term && <strong className="font-semibold text-white mr-1.5">{it.term}:</strong>}
                {it.text}
              </span>
            </li>
          ))}
        </Tag>
      );
    }
    case "callout": {
      const isWarn = block.tone === "amber" || block.tone === "magenta";
      const isLime = block.tone === "lime";

      if (isWarn) {
        return (
          <div className="rounded-2xl border border-rose-500/40 bg-gradient-to-r from-rose-950/50 via-amber-950/30 to-slate-900/40 p-4 sm:p-5 text-xs sm:text-sm text-rose-200 shadow-[0_0_25px_rgba(244,63,94,0.15)]">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-rose-400 animate-pulse" />
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-300">
                {block.title || "Hazard / Safety Notice"}
              </p>
            </div>
            <p className="leading-relaxed opacity-95 text-slate-200">{block.text}</p>
          </div>
        );
      }

      if (isLime) {
        return (
          <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-r from-emerald-950/40 via-slate-900/40 to-transparent p-4 sm:p-5 text-xs sm:text-sm text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.12)]">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                {block.title || "Engineering Verification"}
              </p>
            </div>
            <p className="leading-relaxed opacity-95 text-slate-200">{block.text}</p>
          </div>
        );
      }

      return (
        <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-r from-cyan-950/40 via-slate-900/40 to-transparent p-4 sm:p-5 text-xs sm:text-sm text-cyan-200 shadow-[0_0_20px_rgba(6,182,212,0.12)]">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-4 w-4 text-cyan-400" />
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
              {block.title || "Technical Specification"}
            </p>
          </div>
          <p className="leading-relaxed opacity-95 text-slate-200">{block.text}</p>
        </div>
      );
    }
    case "image":
      return (
        <figure className="overflow-hidden rounded-2xl border border-cyan-500/25 bg-black/50 shadow-[0_0_30px_rgba(6,182,212,0.12)]">
          <img src={block.src} alt={block.alt} loading="lazy" className="h-auto w-full object-cover" />
          {block.caption && (
            <figcaption className="bg-[#060C1A]/90 px-4 py-3 text-xs text-slate-300 font-mono border-t border-white/[0.08] flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    case "code":
      return (
        <div className="overflow-x-auto rounded-2xl border border-cyan-500/30 bg-[#060C1A]/95 p-5 shadow-[0_0_30px_rgba(6,182,212,0.12)] relative hud-corner-box">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                {block.language ? `${block.language} // SCHEMATIC HUD` : "HARDWARE TOPOLOGY // HUD"}
              </span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">TELEMETRY STREAM</span>
          </div>
          <pre className="font-mono text-xs sm:text-[13px] leading-relaxed text-cyan-100 font-medium">
            <code>{block.code}</code>
          </pre>
        </div>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-2xl border border-cyan-500/20 bg-[#060C1A]/70 backdrop-blur-md shadow-md">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-cyan-950/40 border-b border-cyan-500/30">
                {block.headers.map((h, i) => (
                  <th
                    key={i}
                    className="px-4 py-3 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {block.rows.map((row, r) => (
                <tr key={r} className="hover:bg-cyan-950/20 transition-colors">
                  {row.map((cell, c) => (
                    <td key={c} className="px-4 py-3 text-slate-300 font-mono text-xs">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default:
      return null;
  }
}
