import type { Chapter, Lesson } from "./curriculum";
import {
  Bot,
  Zap,
  Cpu,
  Code2,
  Radar,
  Cog,
  BatteryCharging,
  Wrench,
  GitBranch,
  Rocket,
  Terminal,
  Orbit,
  CircuitBoard,
  Gauge,
  Eye,
  Radio,
  PlugZap,
  Box,
  Trophy,
  Brain,
  Layers,
  Briefcase,
  type LucideIcon,
} from "lucide-react";

export type ChapterPattern =
  | "robotics"
  | "circuits"
  | "silicon"
  | "code"
  | "sonar"
  | "motion"
  | "power"
  | "mechanics"
  | "cad"
  | "neural";

export interface ChapterTheme {
  id: number;
  tag: string;
  icon: LucideIcon;
  accentHex: string;
  accentSecondaryHex: string;
  pattern: ChapterPattern;
  lightTintBg: string;
  lightTintBorder: string;
  lightBadgeText: string;
}

export const CHAPTER_THEMES: Record<number, ChapterTheme> = {
  1: {
    id: 1,
    tag: "ROBOTICS CORE",
    icon: Bot,
    accentHex: "#2563EB",
    accentSecondaryHex: "#06B6D4",
    pattern: "robotics",
    lightTintBg: "bg-blue-50",
    lightTintBorder: "border-blue-200",
    lightBadgeText: "text-blue-700",
  },
  2: {
    id: 2,
    tag: "ELECTRICAL LAWS",
    icon: Zap,
    accentHex: "#D97706",
    accentSecondaryHex: "#F59E0B",
    pattern: "circuits",
    lightTintBg: "bg-amber-50",
    lightTintBorder: "border-amber-200",
    lightBadgeText: "text-amber-700",
  },
  3: {
    id: 3,
    tag: "SILICON MCU",
    icon: Cpu,
    accentHex: "#4F46E5",
    accentSecondaryHex: "#818CF8",
    pattern: "silicon",
    lightTintBg: "bg-indigo-50",
    lightTintBorder: "border-indigo-200",
    lightBadgeText: "text-indigo-700",
  },
  4: {
    id: 4,
    tag: "EMBEDDED CODE",
    icon: Code2,
    accentHex: "#059669",
    accentSecondaryHex: "#10B981",
    pattern: "code",
    lightTintBg: "bg-emerald-50",
    lightTintBorder: "border-emerald-200",
    lightBadgeText: "text-emerald-700",
  },
  5: {
    id: 5,
    tag: "PERCEPTION & SONAR",
    icon: Radar,
    accentHex: "#0891B2",
    accentSecondaryHex: "#22D3EE",
    pattern: "sonar",
    lightTintBg: "bg-cyan-50",
    lightTintBorder: "border-cyan-200",
    lightBadgeText: "text-cyan-700",
  },
  6: {
    id: 6,
    tag: "MOTORS & TORQUE",
    icon: Cog,
    accentHex: "#E11D48",
    accentSecondaryHex: "#FB7185",
    pattern: "motion",
    lightTintBg: "bg-rose-50",
    lightTintBorder: "border-rose-200",
    lightBadgeText: "text-rose-700",
  },
  7: {
    id: 7,
    tag: "POWER & LIPO",
    icon: BatteryCharging,
    accentHex: "#EA580C",
    accentSecondaryHex: "#FB923C",
    pattern: "power",
    lightTintBg: "bg-orange-50",
    lightTintBorder: "border-orange-200",
    lightBadgeText: "text-orange-700",
  },
  8: {
    id: 8,
    tag: "CHASSIS MECHANICS",
    icon: Wrench,
    accentHex: "#475569",
    accentSecondaryHex: "#64748B",
    pattern: "mechanics",
    lightTintBg: "bg-slate-100",
    lightTintBorder: "border-slate-300",
    lightBadgeText: "text-slate-700",
  },
  9: {
    id: 9,
    tag: "SYSTEM WORKFLOW",
    icon: GitBranch,
    accentHex: "#7C3AED",
    accentSecondaryHex: "#A78BFA",
    pattern: "neural",
    lightTintBg: "bg-violet-50",
    lightTintBorder: "border-violet-200",
    lightBadgeText: "text-violet-700",
  },
  10: {
    id: 10,
    tag: "MAKER BUILDS",
    icon: Rocket,
    accentHex: "#0284C7",
    accentSecondaryHex: "#38BDF8",
    pattern: "robotics",
    lightTintBg: "bg-sky-50",
    lightTintBorder: "border-sky-200",
    lightBadgeText: "text-sky-700",
  },
  11: {
    id: 11,
    tag: "DEV TOOLCHAIN",
    icon: Terminal,
    accentHex: "#0D9488",
    accentSecondaryHex: "#2DD4BF",
    pattern: "code",
    lightTintBg: "bg-teal-50",
    lightTintBorder: "border-teal-200",
    lightBadgeText: "text-teal-700",
  },
  12: {
    id: 12,
    tag: "FUTURE FRONTIERS",
    icon: Orbit,
    accentHex: "#9333EA",
    accentSecondaryHex: "#C084FC",
    pattern: "neural",
    lightTintBg: "bg-purple-50",
    lightTintBorder: "border-purple-200",
    lightBadgeText: "text-purple-700",
  },
  13: {
    id: 13,
    tag: "EDGE COMPUTE & SBC",
    icon: CircuitBoard,
    accentHex: "#4338CA",
    accentSecondaryHex: "#6366F1",
    pattern: "silicon",
    lightTintBg: "bg-indigo-50",
    lightTintBorder: "border-indigo-200",
    lightBadgeText: "text-indigo-700",
  },
  14: {
    id: 14,
    tag: "SMART ACTUATION",
    icon: Gauge,
    accentHex: "#DC2626",
    accentSecondaryHex: "#F87171",
    pattern: "motion",
    lightTintBg: "bg-red-50",
    lightTintBorder: "border-red-200",
    lightBadgeText: "text-red-700",
  },
  15: {
    id: 15,
    tag: "LIDAR & FUSION",
    icon: Eye,
    accentHex: "#0E7490",
    accentSecondaryHex: "#06B6D4",
    pattern: "sonar",
    lightTintBg: "bg-cyan-50",
    lightTintBorder: "border-cyan-200",
    lightBadgeText: "text-cyan-800",
  },
  16: {
    id: 16,
    tag: "CAN / I2C / SPI BUS",
    icon: Radio,
    accentHex: "#16A34A",
    accentSecondaryHex: "#4ADE80",
    pattern: "circuits",
    lightTintBg: "bg-green-50",
    lightTintBorder: "border-green-200",
    lightBadgeText: "text-green-700",
  },
  17: {
    id: 17,
    tag: "SMART BMS & POWER",
    icon: PlugZap,
    accentHex: "#B45309",
    accentSecondaryHex: "#FBBF24",
    pattern: "power",
    lightTintBg: "bg-amber-50",
    lightTintBorder: "border-amber-200",
    lightBadgeText: "text-amber-800",
  },
  18: {
    id: 18,
    tag: "DIGITAL CAD & FEA",
    icon: Box,
    accentHex: "#C026D3",
    accentSecondaryHex: "#E879F9",
    pattern: "cad",
    lightTintBg: "bg-fuchsia-50",
    lightTintBorder: "border-fuchsia-200",
    lightBadgeText: "text-fuchsia-700",
  },
  19: {
    id: 19,
    tag: "GLOBAL ARENAS",
    icon: Trophy,
    accentHex: "#CA8A04",
    accentSecondaryHex: "#FACC15",
    pattern: "mechanics",
    lightTintBg: "bg-yellow-50",
    lightTintBorder: "border-yellow-200",
    lightBadgeText: "text-yellow-800",
  },
  20: {
    id: 20,
    tag: "AI CAPSTONES",
    icon: Brain,
    accentHex: "#6D28D9",
    accentSecondaryHex: "#A855F7",
    pattern: "neural",
    lightTintBg: "bg-violet-50",
    lightTintBorder: "border-violet-200",
    lightBadgeText: "text-violet-700",
  },
  21: {
    id: 21,
    tag: "AUTONOMOUS SYSTEMS",
    icon: Layers,
    accentHex: "#1D4ED8",
    accentSecondaryHex: "#60A5FA",
    pattern: "robotics",
    lightTintBg: "bg-blue-50",
    lightTintBorder: "border-blue-200",
    lightBadgeText: "text-blue-700",
  },
  22: {
    id: 22,
    tag: "CAREERS & RESEARCH",
    icon: Briefcase,
    accentHex: "#047857",
    accentSecondaryHex: "#34D399",
    pattern: "cad",
    lightTintBg: "bg-emerald-50",
    lightTintBorder: "border-emerald-200",
    lightBadgeText: "text-emerald-700",
  },
};

export function getChapterTheme(chapterId: number): ChapterTheme {
  return CHAPTER_THEMES[chapterId] ?? CHAPTER_THEMES[1];
}

/**
 * Extracts a real, topic-matched picture from the active lesson (or chapter fallback).
 */
export function getLessonOrChapterImage(
  chapter: Chapter,
  activeLesson?: Lesson
): { src: string; alt: string } | null {
  if (activeLesson?.content) {
    const imgBlock = activeLesson.content.find((b) => b.type === "image");
    if (imgBlock && imgBlock.type === "image") {
      return { src: imgBlock.src, alt: imgBlock.alt };
    }
  }
  for (const l of chapter.lessons) {
    const imgBlock = l.content?.find((b) => b.type === "image");
    if (imgBlock && imgBlock.type === "image") {
      return { src: imgBlock.src, alt: imgBlock.alt };
    }
  }
  return null;
}
