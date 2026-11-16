import { useSyncExternalStore, useCallback } from "react";

const KEY = "zrobo:quizBadges";

type Badge = { chapterId: number; score: number; total: number; earnedAt: string };

function read(): Record<number, Badge> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<number, Badge>) : {};
  } catch {
    return {};
  }
}

let cache: Record<number, Badge> = {};
let initialized = false;
const listeners = new Set<() => void>();

function ensureInit() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  cache = read();
  window.addEventListener("storage", (e) => {
    if (e.key && e.key !== KEY) return;
    cache = read();
    listeners.forEach((l) => l());
  });
  window.addEventListener("zrobo:badges", () => {
    cache = read();
    listeners.forEach((l) => l());
  });
}

function subscribe(l: () => void) {
  ensureInit();
  listeners.add(l);
  return () => listeners.delete(l);
}

function getSnapshot() {
  ensureInit();
  return cache;
}

export function useQuizBadges() {
  const badges = useSyncExternalStore(subscribe, getSnapshot, () => ({}) as Record<number, Badge>);

  const saveBadge = useCallback((b: Badge) => {
    ensureInit();
    const next = { ...cache, [b.chapterId]: b };
    cache = next;
    if (typeof window !== "undefined") {
      localStorage.setItem(KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("zrobo:badges"));
    }
  }, []);

  const getBadge = useCallback((chapterId: number) => badges[chapterId], [badges]);

  return { badges, saveBadge, getBadge };
}

export type QuizBadge = Badge;
