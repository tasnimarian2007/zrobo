import { Check, Lock, Trophy, BookOpen, ChevronRight, Play, Sparkles, Shield, Cpu, Zap } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { CURRICULUM, type Lesson } from "@/data/curriculum";
import { useProgress } from "@/lib/progress";
import { useEffect, useRef, useState } from "react";

// Subtle alternating horizontal offsets for an organic circuit path
const OFFSETS = [0, 40, 65, 40, 0, -40, -65, -40];

interface RoadmapProps {
  chapterId: number;
  selectedLessonId?: string;
  onSelectLesson?: (id: string) => void;
  lightTheme?: boolean;
  accentHex?: string;
}

export function Roadmap({
  chapterId,
  selectedLessonId,
  onSelectLesson,
  lightTheme = false,
  accentHex = "#2563EB",
}: RoadmapProps) {
  const chapter = CURRICULUM.find((c) => c.id === chapterId) ?? CURRICULUM[0];
  const { isCompleted, isChapterComplete } = useProgress();
  const containerRef = useRef<HTMLOListElement>(null);
  const [coords, setCoords] = useState<{ x: number; y: number }[]>([]);

  let foundCurrent = false;
  const items = chapter.lessons.map((lesson) => {
    const done = isCompleted(lesson.id);
    let kind: "done" | "current" | "locked" = "locked";
    if (done) {
      kind = "done";
    } else if (!foundCurrent) {
      kind = "current";
      foundCurrent = true;
    }
    return { lesson, kind };
  });

  useEffect(() => {
    const updateCoords = () => {
      if (!containerRef.current) return;
      const nodes = containerRef.current.querySelectorAll("[data-roadmap-node]");
      const containerRect = containerRef.current.getBoundingClientRect();
      const newCoords = Array.from(nodes).map((node) => {
        const rect = node.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 - containerRect.left,
          y: rect.top + rect.height / 2 - containerRect.top,
        };
      });
      setCoords(newCoords);
    };

    const timer = setTimeout(updateCoords, 80);
    window.addEventListener("resize", updateCoords);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateCoords);
    };
  }, [chapterId, items.length]);

  return (
    <section className="relative mt-2 px-2 sm:px-6">
      <style>{`
        @keyframes pulse-signal {
          0% { stroke-dashoffset: 24; }
          100% { stroke-dashoffset: 0; }
        }
      `}</style>

      <ol
        ref={containerRef}
        className="relative mx-auto flex w-full flex-col items-center gap-9 py-6"
      >
        {/* SVG Cable Circuit Conduit System */}
        {coords.length > 1 && (
          <svg
            className="absolute inset-0 pointer-events-none h-full w-full z-0"
            aria-hidden="true"
          >
            {coords.map((start, i) => {
              if (i === coords.length - 1) return null;
              const end = coords[i + 1];
              const isCompletedSegment = i < items.length ? items[i]?.kind === "done" : false;
              // Animate connector lines only when there is a meaningful state change (feeding into active lesson)
              const leadsToActive =
                (items[i]?.kind === "done" && items[i + 1]?.kind === "current") ||
                (i === 0 && items[i]?.kind === "current");
              const strokeColor = isCompletedSegment
                ? accentHex
                : lightTheme
                  ? "rgba(15, 23, 42, 0.14)"
                  : "rgba(255, 255, 255, 0.08)";

              const dy = end.y - start.y;
              // Smooth mechanical curve
              const d = `M ${start.x} ${start.y} C ${start.x} ${start.y + dy * 0.5}, ${end.x} ${end.y - dy * 0.5}, ${end.x} ${end.y}`;

              return (
                <g key={i}>
                  {/* Subtle conduit path */}
                  <path
                    d={d}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    style={{
                      opacity: isCompletedSegment ? 0.85 : 0.45,
                    }}
                  />
                  {/* Active signal transmission only on the path leading to active target */}
                  {leadsToActive && (
                    <path
                      d={d}
                      fill="none"
                      stroke={accentHex}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray="4, 14"
                      style={{
                        animation: "pulse-signal 2.2s linear infinite",
                      }}
                    />
                  )}
                </g>
              );
            })}
          </svg>
        )}

        {items.map((it, i) => (
          <li
            key={it.lesson.id}
            className="relative flex w-full justify-center z-10 transition-transform duration-300"
            style={{ transform: `translateX(${OFFSETS[i % OFFSETS.length]}px)` }}
          >
            <RoadmapNode
              lesson={it.lesson}
              kind={it.kind}
              index={i}
              isSelected={selectedLessonId === it.lesson.id}
              onSelect={onSelectLesson ? () => onSelectLesson(it.lesson.id) : undefined}
              lightTheme={lightTheme}
              accentHex={accentHex}
            />
          </li>
        ))}

        <li className="relative flex w-full justify-center pt-3 z-10">
          <ChapterBossNode
            chapterId={chapter.id}
            complete={isChapterComplete(chapter.id)}
            lightTheme={lightTheme}
          />
        </li>
      </ol>
    </section>
  );
}

function RoadmapNode({
  lesson,
  kind,
  index,
  isSelected,
  onSelect,
  lightTheme,
  accentHex,
}: {
  lesson: Lesson;
  kind: "done" | "current" | "locked";
  index: number;
  isSelected?: boolean;
  onSelect?: () => void;
  lightTheme: boolean;
  accentHex: string;
}) {
  const navigate = useNavigate();
  const locked = kind === "locked";
  const active = kind === "current";
  const completed = kind === "done";

  const handleNodeClick = () => {
    onSelect?.();
    if (!locked && (isSelected || active)) {
      navigate({ to: "/lesson/$lessonId", params: { lessonId: lesson.id } });
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${lesson.title} - ${completed ? "Completed" : active ? "Current active objective" : "Locked"}`}
      onClick={handleNodeClick}
      onDoubleClick={() => {
        if (!locked) {
          navigate({ to: "/lesson/$lessonId", params: { lessonId: lesson.id } });
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!locked) {
            navigate({ to: "/lesson/$lessonId", params: { lessonId: lesson.id } });
          } else {
            onSelect?.();
          }
        }
      }}
      className={`relative flex flex-col items-center group cursor-pointer select-none focus-visible:outline-none ${
        locked ? "cursor-not-allowed opacity-75" : ""
      }`}
    >
      {/* Precision HUD Tooltip (Reveals metadata on hover & keyboard focus WITHOUT layout jump) */}
      <div
        className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 z-30 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-all duration-150 transform -translate-y-1 group-hover:translate-y-0"
        aria-hidden="true"
      >
        <div className="flex items-center gap-2 rounded-md border border-slate-700/80 bg-[#0C121D]/95 px-2.5 py-1 text-[10px] font-mono shadow-2xl backdrop-blur-md whitespace-nowrap">
          <span
            className={
              completed
                ? "text-emerald-400 font-bold"
                : active
                  ? "text-blue-400 font-bold"
                  : "text-slate-500 font-medium"
            }
          >
            {completed ? "VERIFIED COMPLETED" : active ? "CURRENT OBJECTIVE" : "LOCKED · PREREQUISITE REQ."}
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300">10-15 MIN</span>
          <span className="text-slate-600">|</span>
          <span className="text-amber-400 font-semibold">+15 XP</span>
        </div>
      </div>

      <div className="relative">
        {/* Active focal reticle: Dual-ring cyan neon aura */}
        {active && (
          <>
            <span
              className="absolute -inset-3 rounded-full border border-cyan-400/30 animate-pulse pointer-events-none"
              aria-hidden
            />
            <span
              className="absolute -inset-1.5 rounded-full border border-cyan-400/60 animate-breathe pointer-events-none shadow-[0_0_25px_rgba(0,240,255,0.5)]"
              aria-hidden
            />
          </>
        )}

        {/* Selected target ring */}
        {isSelected && !active && (
          <span
            className="absolute -inset-2.5 rounded-full border-2 border-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.4)] pointer-events-none"
            aria-hidden
          />
        )}

        {/* Precision Node Hub Circle */}
        <span
          data-roadmap-node
          style={
            !locked && (active || isSelected)
              ? {
                  borderColor: accentHex,
                  boxShadow: lightTheme
                    ? `0 8px 24px ${accentHex}33`
                    : `0 0 24px ${accentHex}66`,
                }
              : undefined
          }
          className={`relative grid h-16 w-16 sm:h-18 sm:w-18 place-items-center rounded-full border transition-all duration-200 active:scale-[0.96] group-focus-visible:ring-2 group-focus-visible:ring-cyan-400 ${
            lightTheme
              ? locked
                ? "border-slate-200 bg-slate-100 text-slate-400 shadow-sm"
                : active
                  ? "bg-white text-slate-900 shadow-lg"
                  : isSelected
                    ? "bg-white text-slate-900 shadow-md"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 shadow-sm"
              : locked
                ? "border-slate-800 bg-[#0A0F1A] text-slate-600 shadow-sm"
                : active
                  ? "border-cyan-400 bg-gradient-to-b from-cyan-950/80 to-[#0A1226] text-cyan-200"
                  : isSelected
                    ? "border-cyan-400 bg-[#0E172E] text-white"
                    : "border-slate-700/80 bg-[#080D1A] text-slate-300 hover:border-cyan-500/50 hover:bg-[#0D152A]"
          }`}
        >
          {locked ? (
            <Lock
              className={`h-5 w-5 transition-colors ${
                lightTheme ? "text-slate-400" : "text-slate-600 group-hover:text-slate-500"
              }`}
            />
          ) : active ? (
            <Link
              to="/lesson/$lessonId"
              params={{ lessonId: lesson.id }}
              title={`Play Lesson ${lesson.id}: ${lesson.title}`}
              style={{
                backgroundColor: lightTheme ? accentHex : undefined,
                borderColor: accentHex,
                boxShadow: `0 0 18px ${accentHex}88`,
              }}
              className={`grid place-items-center h-10 w-10 rounded-full border-2 hover:scale-115 transition-all duration-200 cursor-pointer animate-pulse ${
                lightTheme
                  ? "text-white"
                  : "bg-cyan-500/30 text-cyan-200 hover:bg-cyan-400 hover:text-[#030610]"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <Play className="h-5 w-5 fill-current ml-0.5" />
            </Link>
          ) : completed ? (
            <Link
              to="/lesson/$lessonId"
              params={{ lessonId: lesson.id }}
              title={`Review Lesson ${lesson.id}: ${lesson.title}`}
              className={`grid place-items-center h-9 w-9 rounded-full border transition-all duration-200 shadow-sm cursor-pointer ${
                lightTheme
                  ? "bg-emerald-50 border-emerald-400 text-emerald-600 hover:bg-emerald-500 hover:text-white"
                  : "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500 hover:text-black"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <Check className="h-4 w-4" strokeWidth={3} />
            </Link>
          ) : (
            <Link
              to="/lesson/$lessonId"
              params={{ lessonId: lesson.id }}
              title={`Open Lesson ${lesson.id}: ${lesson.title}`}
              className={`grid place-items-center h-8 w-8 rounded-full transition-all duration-200 cursor-pointer ${
                lightTheme
                  ? "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                  : "bg-slate-800/80 text-slate-400 hover:text-cyan-300 hover:bg-cyan-950/80"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <BookOpen className="h-4 w-4" />
            </Link>
          )}

          {/* Node Step Index Pip */}
          <span
            className={`absolute -bottom-1.5 rounded-full px-1.5 py-0.2 border text-[9px] font-mono font-bold uppercase transition-colors ${
              lightTheme
                ? locked
                  ? "border-slate-200 bg-slate-100 text-slate-400"
                  : active
                    ? "border-blue-300 bg-blue-50 text-blue-700"
                    : completed
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-600"
                : locked
                  ? "border-slate-800 bg-[#0B0F17] text-slate-600"
                  : active
                    ? "border-blue-400 bg-[#070D19] text-blue-300"
                    : completed
                      ? "border-emerald-500/40 bg-[#081210] text-emerald-400"
                      : "border-slate-700 bg-[#0D121B] text-slate-400"
            }`}
          >
            {index < 9 ? `0${index + 1}` : index + 1}
          </span>
        </span>
      </div>

      {/* Label under node with technical status metadata (stable width, zero layout jump) */}
      <div className="mt-3 w-40 max-w-[12rem] text-center">
        <p
          className={`text-xs font-semibold tracking-tight transition-colors duration-200 line-clamp-2 ${
            lightTheme
              ? locked
                ? "text-slate-400"
                : active || isSelected
                  ? "text-slate-900 font-bold"
                  : "text-slate-700 group-hover:text-slate-950"
              : locked
                ? "text-slate-600"
                : active
                  ? "text-blue-300 font-bold"
                  : isSelected
                    ? "text-white font-bold"
                    : "text-slate-300 group-hover:text-white"
          }`}
        >
          {lesson.title}
        </p>

        {active && (
          <span
            style={{
              color: lightTheme ? accentHex : undefined,
              borderColor: lightTheme ? `${accentHex}55` : undefined,
              backgroundColor: lightTheme ? `${accentHex}12` : undefined,
            }}
            className={`mt-1 inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border ${
              lightTheme ? "" : "text-cyan-400 bg-cyan-950/60 border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.25)]"
            }`}
          >
            Active Target
          </span>
        )}
      </div>
    </div>
  );
}

function ChapterBossNode({
  chapterId,
  complete,
  lightTheme = false,
}: {
  chapterId: number;
  complete: boolean;
  lightTheme?: boolean;
}) {
  return (
    <Link
      to="/quiz/$chapterId"
      params={{ chapterId: String(chapterId) }}
      className="relative flex flex-col items-center group cursor-pointer transition-transform duration-150 active:scale-95 focus-visible:outline-none select-none"
    >
      <div className="relative">
        {complete && (
          <span
            className="absolute -inset-2 rounded-2xl border border-amber-400/30 pointer-events-none"
            aria-hidden
          />
        )}

        <div
          data-roadmap-node
          className={`grid h-18 w-18 sm:h-20 sm:w-20 place-items-center rounded-2xl border transition-all duration-200 group-focus-visible:ring-2 group-focus-visible:ring-amber-400 ${
            lightTheme
              ? complete
                ? "border-amber-400 bg-amber-50 text-amber-600 shadow-md"
                : "border-slate-200 bg-white text-slate-400 hover:border-amber-300 shadow-sm"
              : complete
                ? "border-amber-400/60 bg-gradient-to-b from-amber-950/40 to-[#121118] text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                : "border-slate-800 bg-[#0E131C] text-slate-600 hover:border-slate-700"
          }`}
        >
          {complete ? (
            <Trophy className="h-8 w-8 text-amber-500 drop-shadow-sm" strokeWidth={2.2} />
          ) : (
            <Shield className={`h-7 w-7 transition-colors ${lightTheme ? "text-slate-400 group-hover:text-amber-500" : "text-slate-600 group-hover:text-slate-500"}`} />
          )}
        </div>

        {/* Milestone badge */}
        <span
          className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.2 border text-[8px] font-mono font-bold uppercase whitespace-nowrap ${
            lightTheme
              ? complete
                ? "border-amber-300 bg-amber-50 text-amber-700"
                : "border-slate-200 bg-white text-slate-500"
              : complete
                ? "border-amber-400/40 bg-amber-950/80 text-amber-300"
                : "border-slate-800 bg-[#090D14] text-slate-600"
          }`}
        >
          {complete ? "Verified" : "Boss Gate"}
        </span>
      </div>

      <div className="mt-3 text-center">
        <span
          className={`text-xs font-bold uppercase tracking-wider transition-colors duration-200 ${
            lightTheme
              ? complete
                ? "text-amber-600"
                : "text-slate-600 group-hover:text-slate-900"
              : complete
                ? "text-amber-300"
                : "text-slate-500 group-hover:text-slate-400"
          }`}
        >
          Chapter {chapterId} Assessment
        </span>
        <p className="text-[10px] font-mono text-slate-500 mt-0.5">
          {complete ? "Mastery Credential Earned 🏆" : "Complete all lessons to challenge"}
        </p>
      </div>
    </Link>
  );
}
