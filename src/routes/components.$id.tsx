import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { COMPONENTS_DATA } from "@/data/componentsData.js";
import type {
  ComponentChapter,
  ComponentItem,
} from "@/data/componentsTypes";
import {
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Cpu,
  Layers,
  FileCode,
  Copy,
  Check,
  AlertTriangle,
  Lightbulb,
  Info,
  ShieldCheck,
  Compass,
} from "lucide-react";

export const Route = createFileRoute("/components/$id")({
  head: ({ params }) => {
    const comp = COMPONENTS_DATA.find((c) => c && c.id === params.id);
    return {
      meta: [
        {
          title: comp
            ? `${comp.name} — Hardware Lecture | ZRobo`
            : "Hardware Lecture — ZRobo",
        },
        {
          name: "description",
          content: comp?.summary || "Component theory and engineering lecture.",
        },
      ],
    };
  },
  component: ComponentLecturePage,
});

function ComponentLecturePage() {
  const { id } = Route.useParams();
  const component = COMPONENTS_DATA.find((c) => c && c.id === id);

  const chapters = component?.chapters ?? [];
  const [activeChapterId, setActiveChapterId] = useState<string | null>(
    chapters.length > 0 ? chapters[0].id : null,
  );

  // Sync active chapter when chapters change or component loads
  useEffect(() => {
    if (chapters.length > 0 && (!activeChapterId || !chapters.some((c) => c.id === activeChapterId))) {
      setActiveChapterId(chapters[0].id);
    }
  }, [chapters, activeChapterId]);

  if (!component) {
    return (
      <AppShell customTitle="Component Not Found" customCategory="Hardware Error">
        <div className="max-w-xl mx-auto rounded-2xl border border-white/10 bg-[#0A1226]/75 p-12 text-center backdrop-blur-xl shadow-2xl space-y-4">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-rose-500/30 bg-rose-950/30 text-rose-400">
            <Cpu className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-white font-display">
            Component Not Found
          </h2>
          <p className="text-sm text-slate-400">
            No hardware record found matching ID &quot;<span className="text-cyan-400 font-mono">{id}</span>&quot;.
          </p>
          <div className="pt-2">
            <Link
              to="/components"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-950/40 px-5 py-2.5 text-xs font-bold text-cyan-300 hover:bg-cyan-900/50 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Components Catalog</span>
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const activeChapterIndex = chapters.findIndex((c) => c.id === activeChapterId);
  const activeChapter: ComponentChapter | undefined =
    activeChapterIndex >= 0 ? chapters[activeChapterIndex] : chapters[0];

  const prevChapter = activeChapterIndex > 0 ? chapters[activeChapterIndex - 1] : null;
  const nextChapter =
    activeChapterIndex >= 0 && activeChapterIndex < chapters.length - 1
      ? chapters[activeChapterIndex + 1]
      : null;

  return (
    <AppShell customTitle={component.name} customCategory={component.category}>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* TOP COMPONENT HEADER */}
        <section className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#0A1226]/75 p-6 backdrop-blur-xl shadow-[0_0_25px_rgba(0,240,255,0.06)] hud-corner-box">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
            {/* Back button */}
            <Link
              to="/components"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-cyan-300 transition-colors w-fit"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Components</span>
            </Link>

            <span className="font-mono text-[10px] text-cyan-400/80 uppercase tracking-widest hidden sm:inline-block">
              HARDWARE://{component.id.toUpperCase()}
            </span>
          </div>

          <div className="pt-4 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-cyan-500/30 bg-cyan-950/60 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  {component.category}
                </span>
                <span className="text-xs font-mono text-slate-500">
                  {chapters.length} {chapters.length === 1 ? "Chapter" : "Chapters"}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display tracking-tight">
                {component.name}
              </h1>
              {component.summary && (
                <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                  {component.summary}
                </p>
              )}
            </div>

            {component.image && (
              <div className="h-20 w-32 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/40 hidden md:block">
                <img
                  src={component.image}
                  alt={component.name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>
        </section>

        {/* MAIN LECTURE WORKSPACE */}
        {chapters.length === 0 ? (
          /* EMPTY CHAPTERS CONTAINER */
          <div className="rounded-2xl border border-white/10 bg-[#060C1A]/70 p-12 text-center max-w-2xl mx-auto shadow-2xl backdrop-blur-md space-y-4">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-cyan-500/20 bg-cyan-950/30 text-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.15)]">
              <BookOpen className="h-8 w-8 text-cyan-400" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-white font-display">
                No chapters attached yet
              </h3>
              <p className="text-sm text-slate-400">
                Attach your lecture content in{" "}
                <code className="rounded bg-black/40 px-2 py-0.5 font-mono text-xs text-cyan-300 border border-cyan-500/20">
                  src/data/componentsData.js
                </code>
                .
              </p>
            </div>
            <div className="pt-2 text-xs font-mono text-slate-500">
              Each chapter supports markdown content, images, code blocks, and technical callouts.
            </div>
          </div>
        ) : (
          /* 2-COLUMN LECTURE ENVIRONMENT */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT SIDEBAR: CHAPTER LIST */}
            <aside className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#060C1A]/80 p-5 backdrop-blur-xl shadow-xl space-y-4 sticky top-24">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-cyan-400" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                    Lecture Chapters
                  </span>
                </div>
                <span className="rounded bg-cyan-950/80 px-2 py-0.5 font-mono text-[10px] text-cyan-300 border border-cyan-500/30">
                  {chapters.length} Modules
                </span>
              </div>

              <ul className="space-y-2">
                {chapters.map((ch, idx) => {
                  const isActive = ch.id === activeChapter?.id;
                  const formattedIndex = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;

                  return (
                    <li key={ch.id}>
                      <button
                        type="button"
                        onClick={() => setActiveChapterId(ch.id)}
                        className={`group w-full flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all duration-200 ${isActive
                          ? "border-cyan-400 bg-cyan-950/40 text-white shadow-[0_0_15px_rgba(0,240,255,0.15)]"
                          : "border-white/[0.06] bg-white/[0.02] text-slate-300 hover:border-cyan-500/30 hover:bg-white/[0.05] hover:text-white"
                          }`}
                      >
                        <span
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border font-mono text-xs font-bold transition-colors ${isActive
                            ? "border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-[0_0_8px_rgba(0,240,255,0.3)]"
                            : "border-white/10 bg-black/30 text-slate-400 group-hover:border-cyan-500/30 group-hover:text-cyan-300"
                            }`}
                        >
                          {formattedIndex}
                        </span>

                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate leading-snug">
                            {ch.title}
                          </p>
                          {ch.summary && (
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                              {ch.summary}
                            </p>
                          )}
                        </div>

                        <ChevronRight
                          className={`h-4 w-4 shrink-0 transition-transform ${isActive
                            ? "text-cyan-400 translate-x-0.5"
                            : "text-slate-600 group-hover:text-slate-400"
                            }`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>

            {/* RIGHT LECTURE CANVAS */}
            <main className="lg:col-span-8 space-y-6">
              {activeChapter ? (
                <article className="rounded-2xl border border-white/10 bg-[#0A1226]/80 p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
                  {/* Chapter Header */}
                  <div className="space-y-2 pb-6 border-b border-white/[0.08]">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs uppercase tracking-widest text-cyan-400 font-bold">
                        Chapter{" "}
                        {activeChapterIndex + 1 < 10
                          ? `0${activeChapterIndex + 1}`
                          : activeChapterIndex + 1}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight">
                      {activeChapter.title}
                    </h2>
                    {activeChapter.summary && (
                      <p className="text-sm text-slate-300 italic">
                        {activeChapter.summary}
                      </p>
                    )}
                  </div>

                  {/* Optional Chapter Image or Diagram */}
                  {activeChapter.image && (
                    <div className="relative overflow-hidden rounded-xl border border-cyan-500/25 bg-black/60 shadow-lg">
                      <img
                        src={activeChapter.image}
                        alt={activeChapter.title}
                        className="w-full max-h-96 object-contain p-2"
                      />
                    </div>
                  )}

                  {/* Chapter Content Reader */}
                  <LectureContentRenderer content={activeChapter.content} />

                  {/* Optional Code Block */}
                  {activeChapter.code && (
                    <LectureCodeBlock
                      code={activeChapter.code}
                      language={activeChapter.codeLanguage}
                    />
                  )}

                  {/* Optional Callout Box */}
                  {activeChapter.callout && (
                    <LectureCallout callout={activeChapter.callout} />
                  )}

                  {/* Bottom Sequential Chapter Navigator */}
                  <div className="pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4">
                    {prevChapter ? (
                      <button
                        type="button"
                        onClick={() => setActiveChapterId(prevChapter.id)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:border-cyan-500/40 hover:bg-white/[0.06] hover:text-white transition-all"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        <span className="truncate max-w-[200px]">
                          Previous: {prevChapter.title}
                        </span>
                      </button>
                    ) : (
                      <div className="hidden sm:block" />
                    )}

                    {nextChapter && (
                      <button
                        type="button"
                        onClick={() => setActiveChapterId(nextChapter.id)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-950/40 px-5 py-2.5 text-xs font-bold text-cyan-300 hover:bg-cyan-900/50 hover:text-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)] ml-auto"
                      >
                        <span className="truncate max-w-[200px]">
                          Next: {nextChapter.title}
                        </span>
                        <ChevronRight className="h-4 w-4 text-cyan-400" />
                      </button>
                    )}
                  </div>
                </article>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#0A1226]/80 p-8 text-center text-slate-400">
                  Select a chapter from the list to view its lecture content.
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function LectureContentRenderer({ content }: { content: string }) {
  if (!content) return null;

  // Split content by paragraphs
  const paragraphs = content.split("\n\n");

  return (
    <div className="space-y-5 text-slate-300 text-sm sm:text-base leading-relaxed">
      {paragraphs.map((p, pIdx) => {
        const trimmed = p.trim();
        if (!trimmed) return null;

        // Check if divider
        if (trimmed === "---") {
          return (
            <div
              key={pIdx}
              className="my-6 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent"
            />
          );
        }

        // Check if markdown image ![alt](url)
        if (trimmed.startsWith("![") && trimmed.includes("](") && trimmed.endsWith(")")) {
          const match = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
          if (match) {
            const [, alt, src] = match;
            return (
              <figure key={pIdx} className="my-5 overflow-hidden rounded-xl border border-cyan-500/25 bg-black/60 shadow-xl">
                <img src={src} alt={alt} className="w-full max-h-96 object-contain p-2" />
                {alt && (
                  <figcaption className="border-t border-white/10 bg-black/40 px-4 py-2 text-center font-mono text-xs text-slate-400">
                    {alt}
                  </figcaption>
                )}
              </figure>
            );
          }
        }

        // Check if heading
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={pIdx} className="text-lg font-bold text-white pt-3 font-display flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              <span>{trimmed.replace(/^###\s+/, "")}</span>
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={pIdx} className="text-xl font-bold text-white pt-4 font-display border-b border-white/[0.08] pb-1.5">
              {trimmed.replace(/^##\s+/, "")}
            </h3>
          );
        }

        // Check if markdown table
        if (trimmed.startsWith("|") && trimmed.includes("\n|")) {
          const lines = trimmed.split("\n").filter((l) => l.trim().startsWith("|"));
          if (lines.length >= 2) {
            const parseRow = (line: string) =>
              line
                .split("|")
                .slice(1, -1)
                .map((cell) => cell.trim());

            const headers = parseRow(lines[0]);
            // Skip line 1 if it's separator |---|---|
            const bodyLines = lines.slice(1).filter((l) => !l.replace(/[\s|:-]/g, "") === false);

            return (
              <div
                key={pIdx}
                className="my-4 overflow-hidden rounded-xl border border-white/10 bg-[#060C1A]/90 shadow-xl"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-cyan-500/20 bg-[#030610] text-cyan-400 font-mono text-[11px] uppercase tracking-wider">
                        {headers.map((h, hIdx) => (
                          <th key={hIdx} className="px-4 py-3 font-bold">
                            <FormatInlineText text={h} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {bodyLines.map((rowLine, rIdx) => {
                        const cells = parseRow(rowLine);
                        return (
                          <tr
                            key={rIdx}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            {cells.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 text-slate-300 ${cIdx === 0 ? "font-mono font-semibold text-white whitespace-nowrap" : ""
                                  }`}
                              >
                                <FormatInlineText text={cell} />
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          }
        }

        // Check if list
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
          const items = trimmed.split("\n").map((line) => line.replace(/^[-*•]\s+/, "").trim());
          return (
            <ul key={pIdx} className="space-y-2 pl-4 list-disc marker:text-cyan-400">
              {items.map((it, itIdx) => (
                <li key={itIdx} className="text-slate-300">
                  <FormatInlineText text={it} />
                </li>
              ))}
            </ul>
          );
        }

        // Check if preformatted block ```
        if (trimmed.startsWith("```") && trimmed.endsWith("```")) {
          const raw = trimmed.replace(/^```[a-z]*\n?/, "").replace(/\n?```$/, "");
          return (
            <pre
              key={pIdx}
              className="my-3 overflow-x-auto rounded-xl border border-white/10 bg-[#030610] p-4 font-mono text-xs leading-relaxed text-cyan-300"
            >
              <code>{raw}</code>
            </pre>
          );
        }

        return (
          <p key={pIdx} className="text-slate-300">
            <FormatInlineText text={trimmed} />
          </p>
        );
      })}
    </div>
  );
}

function FormatInlineText({ text }: { text: string }) {
  // Format bold (**bold**) and inline code (`code`)
  const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);

  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={i}
              className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-xs text-cyan-300 border border-cyan-500/20"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function LectureCodeBlock({
  code,
  language = "cpp",
}: {
  code: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);

  function copyToClipboard() {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-cyan-500/20 bg-[#030610] shadow-xl">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0A1226]/90 px-4 py-2">
        <div className="flex items-center gap-2">
          <FileCode className="h-3.5 w-3.5 text-cyan-400" />
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            {language}
          </span>
        </div>
        <button
          type="button"
          onClick={copyToClipboard}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Body */}
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function LectureCallout({
  callout,
}: {
  callout: {
    type?: "tip" | "warning" | "note" | "spec";
    title?: string;
    text: string;
  };
}) {
  const type = callout.type || "note";

  const config = {
    tip: {
      border: "border-emerald-500/40",
      bg: "bg-emerald-950/20",
      text: "text-emerald-300",
      icon: Lightbulb,
      defaultTitle: "Engineering Tip",
    },
    warning: {
      border: "border-amber-500/40",
      bg: "bg-amber-950/20",
      text: "text-amber-300",
      icon: AlertTriangle,
      defaultTitle: "Caution / Safety Constraint",
    },
    spec: {
      border: "border-violet-500/40",
      bg: "bg-violet-950/20",
      text: "text-violet-300",
      icon: ShieldCheck,
      defaultTitle: "Hardware Specification",
    },
    note: {
      border: "border-cyan-500/40",
      bg: "bg-cyan-950/20",
      text: "text-cyan-300",
      icon: Info,
      defaultTitle: "Technical Note",
    },
  }[type];

  const Icon = config.icon;

  return (
    <div
      className={`rounded-xl border ${config.border} ${config.bg} p-4 sm:p-5 backdrop-blur-md space-y-1.5`}
    >
      <div className="flex items-center gap-2">
        <Icon className={`h-4 w-4 ${config.text}`} />
        <span className={`font-mono text-xs font-bold uppercase tracking-wider ${config.text}`}>
          {callout.title || config.defaultTitle}
        </span>
      </div>
      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pl-6">
        {callout.text}
      </p>
    </div>
  );
}
