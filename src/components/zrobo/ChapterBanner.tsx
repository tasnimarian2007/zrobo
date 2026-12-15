import { ChevronLeft, ChevronRight, Layers, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { CURRICULUM } from "@/data/curriculum";
import { useProgress } from "@/lib/progress";

export function ChapterBanner({ chapterId }: { chapterId: number }) {
  const chapter = CURRICULUM.find((c) => c.id === chapterId) ?? CURRICULUM[0];
  const { chapterProgress, setCurrentChapter } = useProgress();
  const { done, total, percent } = chapterProgress(chapter.id);
  const prev = CURRICULUM.find((c) => c.id === chapter.id - 1);
  const next = CURRICULUM.find((c) => c.id === chapter.id + 1);

  return (
    <section className="px-3 sm:px-6 pt-4">
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 backdrop-blur-xl shadow-lg">
        {/* Subtle top accent line */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-500/60 to-transparent" />

        {/* Technical corner coordinate */}
        <span className="absolute top-2 right-3 font-mono text-[9px] text-slate-500 select-none uppercase tracking-wider hidden sm:inline-block">
          SYS.MOD://CH-0{chapter.id}
        </span>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between p-4 sm:p-5 gap-4">
          {/* Chapter selector controls and info */}
          <div className="flex items-center gap-3 sm:gap-4 flex-1">
            <div className="flex items-center rounded-lg border border-white/[0.08] bg-black/40 p-0.5 shrink-0">
              <button
                type="button"
                className="grid h-8 w-8 place-items-center rounded-md text-slate-400 hover:text-white hover:bg-white/[0.06] transition disabled:opacity-20 disabled:hover:bg-transparent"
                aria-label="Previous chapter"
                disabled={!prev}
                onClick={() => prev && setCurrentChapter(prev.id)}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="h-4 w-[1px] bg-white/[0.08]" />
              <button
                type="button"
                className="grid h-8 w-8 place-items-center rounded-md text-slate-400 hover:text-white hover:bg-white/[0.06] transition disabled:opacity-20 disabled:hover:bg-transparent"
                aria-label="Next chapter"
                disabled={!next}
                onClick={() => next && setCurrentChapter(next.id)}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-400">
                  <Sparkles className="h-2.5 w-2.5" />
                  Chapter {chapter.id < 10 ? `0${chapter.id}` : chapter.id}
                </span>
                <span className="text-slate-600">•</span>
                <span className="font-mono text-[10px] text-slate-400">
                  {done}/{total} Complete
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight truncate mt-0.5">
                {chapter.title}
              </h2>
              <p className="text-xs text-slate-400 line-clamp-1">{chapter.tagline}</p>
            </div>
          </div>

          {/* Right action and progress display */}
          <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 border-white/[0.06] pt-3 md:pt-0">
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase text-slate-400 tracking-wider">
                  Mastery
                </p>
                <p className="font-mono text-sm font-bold text-blue-400">{percent}%</p>
              </div>
              <div className="h-2 w-24 sm:w-32 rounded-full bg-slate-800/80 overflow-hidden border border-white/[0.06]">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-500 rounded-full"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>

            <Link
              to="/path"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.08] hover:border-blue-500/30 transition shrink-0"
            >
              <Layers className="h-3.5 w-3.5 text-blue-400" />
              <span className="hidden sm:inline">All 22 Chapters</span>
              <span className="sm:hidden">Path</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
