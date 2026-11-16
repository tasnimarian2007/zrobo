import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { COMPONENTS_DATA } from "@/data/componentsData.js";
import type { ComponentItem } from "@/data/componentsTypes";
import {
  Cpu,
  Search,
  ArrowRight,
  BookOpen,
  Layers,
  Sparkles,
  Info,
  Folder,
  FolderOpen,
} from "lucide-react";

export const Route = createFileRoute("/components/")({
  head: () => ({
    meta: [
      { title: "Hardware Components & Lectures — ZRobo" },
      {
        name: "description",
        content:
          "Select a hardware component to access its theory classes and engineering lectures.",
      },
    ],
  }),
  component: ComponentsCatalogPage,
});

function ComponentsCatalogPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFolder, setSelectedFolder] = useState<string>("all");

  // Extract distinct category folders
  const folders = useMemo(() => {
    const set = new Set<string>();
    COMPONENTS_DATA.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, []);

  const filteredComponents = useMemo(() => {
    let list = COMPONENTS_DATA;

    if (selectedFolder !== "all") {
      list = list.filter((c) => c.category === selectedFolder);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.summary?.toLowerCase().includes(q),
      );
    }

    return list;
  }, [searchQuery, selectedFolder]);

  return (
    <AppShell customTitle="Hardware Components" customCategory="Lecture Catalog">
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* HEADER SECTION */}
        <section className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#060B19]/90 p-6 sm:p-8 backdrop-blur-xl shadow-[0_0_30px_rgba(0,240,255,0.06)] hud-corner-box">
          {/* Top highlight bar */}
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              {/* Top Micro-Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-cyan-300">
                <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                <span>HARDWARE LECTURES</span>
              </div>

              {/* Title with cyan-to-violet gradient text */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight font-display text-white">
                Hardware{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                  Components
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Select a hardware component to access its theory classes and engineering lectures.
              </p>
            </div>

            {/* Search Bar */}
            <div className="w-full md:w-80">
              <label htmlFor="component-search" className="sr-only">
                Search components
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="component-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search components..."
                  className="w-full rounded-xl border border-white/10 bg-[#0A1226]/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 backdrop-blur-md transition-all focus:border-cyan-400/70 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 shadow-inner"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400 hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* FOLDER CATEGORY SELECTOR */}
        {folders.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500 mr-2 flex items-center gap-1.5">
              <Folder className="h-3.5 w-3.5 text-cyan-400" />
              Folders:
            </span>

            {/* All Folders Pill */}
            <button
              type="button"
              onClick={() => setSelectedFolder("all")}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 border ${selectedFolder === "all"
                ? "border-cyan-400 bg-cyan-950/60 text-cyan-200 shadow-[0_0_12px_rgba(0,240,255,0.25)]"
                : "border-white/10 bg-[#0A1226]/60 text-slate-400 hover:border-cyan-500/30 hover:text-white"
                }`}
            >
              {selectedFolder === "all" ? (
                <FolderOpen className="h-3.5 w-3.5 text-cyan-400" />
              ) : (
                <Folder className="h-3.5 w-3.5" />
              )}
              <span>All Hardware</span>
              <span className="rounded bg-black/40 px-1.5 py-0.2 font-mono text-[10px] text-slate-400">
                {COMPONENTS_DATA.length}
              </span>
            </button>

            {/* Individual Category Folders */}
            {folders.map((folder) => {
              const count = COMPONENTS_DATA.filter((c) => c.category === folder).length;
              const isSelected = selectedFolder === folder;

              return (
                <button
                  key={folder}
                  type="button"
                  onClick={() => setSelectedFolder(folder)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 border ${isSelected
                    ? "border-cyan-400 bg-cyan-950/60 text-cyan-200 shadow-[0_0_12px_rgba(0,240,255,0.25)]"
                    : "border-white/10 bg-[#0A1226]/60 text-slate-400 hover:border-cyan-500/30 hover:text-white"
                    }`}
                >
                  {isSelected ? (
                    <FolderOpen className="h-3.5 w-3.5 text-cyan-400" />
                  ) : (
                    <Folder className="h-3.5 w-3.5" />
                  )}
                  <span>{folder}</span>
                  <span className="rounded bg-black/40 px-1.5 py-0.2 font-mono text-[10px] text-cyan-300">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* CONTENT AREA: EMPTY STATE VS GRID */}
        {COMPONENTS_DATA.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0A1226]/60 p-12 text-center max-w-xl mx-auto shadow-2xl backdrop-blur-md space-y-4">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-cyan-500/20 bg-cyan-950/30 text-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.15)]">
              <Layers className="h-8 w-8 text-cyan-400" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-white font-display">
                No components added yet
              </h3>
              <p className="text-sm text-slate-400">
                Add your first component in{" "}
                <code className="rounded bg-black/40 px-2 py-0.5 font-mono text-xs text-cyan-300 border border-cyan-500/20">
                  src/data/componentsData.js
                </code>{" "}
                to begin.
              </p>
            </div>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500">
                <Info className="h-3.5 w-3.5" />
                Template ready in data file for manual attachment
              </span>
            </div>
          </div>
        ) : filteredComponents.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0A1226]/60 p-10 text-center max-w-md mx-auto space-y-3">
            <p className="text-sm text-slate-300">
              No matching components found for &quot;
              <span className="text-cyan-400 font-mono">{searchQuery}</span>&quot;
              {selectedFolder !== "all" && (
                <span> in folder <span className="text-cyan-400 font-mono">{selectedFolder}</span></span>
              )}
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedFolder("all");
              }}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredComponents.map((component) => (
              <ComponentCard key={component.id} component={component} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function ComponentCard({ component }: { component: ComponentItem }) {
  const chapterCount = component.chapters?.length ?? 0;

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0A1226]/75 backdrop-blur-xl transition-all duration-300 hover:border-cyan-500/50 hover:bg-[#0A1226]/95 hover:shadow-[0_0_30px_rgba(0,240,255,0.15)]">
      {/* Subtle top card glow */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400/0 to-transparent group-hover:via-cyan-400/70 transition-all duration-500" />

      <div>
        {/* Optional Image or High-Tech Icon */}
        {component.image ? (
          <div className="relative aspect-video w-full overflow-hidden border-b border-white/10 bg-black/60">
            <img
              src={component.image}
              alt={component.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1226] via-transparent to-transparent opacity-80" />
            <div className="absolute top-3 left-3">
              <span className="rounded-md border border-cyan-500/40 bg-cyan-950/80 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300 backdrop-blur-md shadow-md">
                {component.category}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-6 pb-0 flex items-center justify-between">
            <div className="grid h-12 w-12 place-items-center rounded-xl border border-cyan-500/30 bg-cyan-950/40 text-cyan-400 group-hover:border-cyan-400 group-hover:shadow-[0_0_15px_rgba(0,240,255,0.25)] transition-all">
              <Cpu className="h-6 w-6" />
            </div>
            <span className="rounded-md border border-cyan-500/30 bg-cyan-950/60 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              {component.category}
            </span>
          </div>
        )}

        <div className="p-6 space-y-3">
          {/* Chapter Counter if image present */}
          {component.image && (
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="text-cyan-400/80 uppercase tracking-wider text-[10px]">
                Hardware Class
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-3 w-3 text-cyan-400" />
                <span>
                  {chapterCount} {chapterCount === 1 ? "Chapter" : "Chapters"}
                </span>
              </span>
            </div>
          )}

          {/* Component Name */}
          <h2 className="text-xl font-bold text-white font-display tracking-tight group-hover:text-cyan-200 transition-colors">
            {component.name}
          </h2>

          {/* Short Summary */}
          <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
            {component.summary || "No description provided."}
          </p>
        </div>
      </div>

      {/* Card Action Button */}
      <div className="p-6 pt-0">
        <Link
          to="/components/$id"
          params={{ id: component.id }}
          className="flex w-full items-center justify-between rounded-xl border border-cyan-500/30 bg-cyan-950/30 px-4 py-2.5 text-xs font-bold text-cyan-300 transition-all duration-200 group-hover:border-cyan-400 group-hover:bg-cyan-950/60 group-hover:text-white group-hover:shadow-[0_0_15px_rgba(0,240,255,0.2)]"
        >
          <span>Open Component Class</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 text-cyan-400" />
        </Link>
      </div>
    </div>
  );
}
