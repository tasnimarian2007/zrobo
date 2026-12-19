import { useCallback, useSyncExternalStore } from "react";
import { CURRICULUM, allLessonIds } from "@/data/curriculum";
import { supabase } from "@/integrations/supabase/client";

const KEY_COMPLETED = "zrobo:completed";
const KEY_CURRENT_CHAPTER = "zrobo:currentChapter";
const KEY_GEMS = "zrobo:gems";
const KEY_STREAK = "zrobo:streak";
const KEY_AWARDED_SOURCES = "zrobo:awarded_sources";

type ProgressSnapshot = {
  completed: Set<string>;
  currentChapter: number;
  gems: number;
  streak: number;
  userId: string | null;
  authReady: boolean;
};

const DEFAULT_SNAPSHOT: ProgressSnapshot = {
  completed: new Set(),
  currentChapter: 1,
  gems: 0,
  streak: 0,
  userId: null,
  authReady: false,
};

const STORAGE_KEYS = new Set([KEY_COMPLETED, KEY_CURRENT_CHAPTER, KEY_GEMS, KEY_STREAK]);
const listeners = new Set<() => void>();

let snapshot: ProgressSnapshot = DEFAULT_SNAPSHOT;
let initialized = false;
let syncVersion = 0;

function readSet(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(KEY_COMPLETED);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function emit() {
  window.dispatchEvent(new Event("zrobo:progress"));
}

function readNumber(key: string, fallback: number) {
  if (typeof window === "undefined") return fallback;
  const value = Number(localStorage.getItem(key) ?? String(fallback));
  return Number.isFinite(value) ? value : fallback;
}

function readSnapshotFromStorage(): Pick<
  ProgressSnapshot,
  "completed" | "currentChapter" | "gems" | "streak"
> {
  return {
    completed: readSet(),
    currentChapter: Math.max(1, readNumber(KEY_CURRENT_CHAPTER, 1)),
    gems: Math.max(0, readNumber(KEY_GEMS, 0)),
    streak: Math.max(0, readNumber(KEY_STREAK, 0)),
  };
}

function writeSnapshotToStorage(next: ProgressSnapshot) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY_COMPLETED, JSON.stringify([...next.completed]));
  localStorage.setItem(KEY_CURRENT_CHAPTER, String(next.currentChapter));
  localStorage.setItem(KEY_GEMS, String(next.gems));
  localStorage.setItem(KEY_STREAK, String(next.streak));
}

function publish(next: ProgressSnapshot, persist = true) {
  snapshot = {
    ...next,
    completed: new Set(next.completed),
  };
  if (persist && typeof window !== "undefined") {
    writeSnapshotToStorage(snapshot);
    emit();
  }
  listeners.forEach((listener) => listener());
}

async function syncFromCloud(userId: string) {
  if (userId.startsWith("usr_")) return;
  const version = ++syncVersion;
  const [{ data: progress, error: progressError }, { data: stats, error: statsError }] =
    await Promise.all([
      supabase.from("user_progress").select("lesson_id").eq("user_id", userId),
      supabase
        .from("user_stats")
        .select("gems,streak,current_chapter")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

  if (progressError) console.error(progressError);
  if (statsError) console.error(statsError);
  if (snapshot.userId !== userId || version !== syncVersion) return;

  const cloudIds = new Set((progress ?? []).map((r) => r.lesson_id as string));
  const latestLocal = readSnapshotFromStorage();
  const mergedCompleted = new Set([...cloudIds, ...latestLocal.completed]);
  const localOnly = [...mergedCompleted].filter((id) => !cloudIds.has(id));

  if (localOnly.length) {
    const { error } = await supabase
      .from("user_progress")
      .insert(localOnly.map((lesson_id) => ({ user_id: userId, lesson_id })));
    if (error) console.error(error);
  }

  if (snapshot.userId !== userId || version !== syncVersion) return;

  const mergedGems = Math.max(latestLocal.gems, stats?.gems ?? 0);
  const mergedStreak = Math.max(latestLocal.streak, stats?.streak ?? 0);
  const mergedCurrentChapter = Math.max(latestLocal.currentChapter, stats?.current_chapter ?? 1);

  if (
    !stats ||
    stats.gems !== mergedGems ||
    stats.streak !== mergedStreak ||
    stats.current_chapter !== mergedCurrentChapter
  ) {
    const { error } = await supabase.from("user_stats").upsert(
      {
        user_id: userId,
        gems: mergedGems,
        streak: mergedStreak,
        current_chapter: mergedCurrentChapter,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );

    if (error) console.error(error);
  }

  if (snapshot.userId !== userId || version !== syncVersion) return;

  publish(
    {
      ...snapshot,
      completed: mergedCompleted,
      gems: mergedGems,
      streak: mergedStreak,
      currentChapter: mergedCurrentChapter,
      userId,
      authReady: true,
    },
    true,
  );
}

export function awardZRoboGems(amount: number, sourceKey?: string): boolean {
  if (typeof window === "undefined" || amount <= 0) return false;
  if (sourceKey) {
    try {
      const raw = localStorage.getItem(KEY_AWARDED_SOURCES);
      const awarded = new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
      if (awarded.has(sourceKey)) return false;
      awarded.add(sourceKey);
      localStorage.setItem(KEY_AWARDED_SOURCES, JSON.stringify([...awarded]));
    } catch {
      // ignore storage errors
    }
  }

  syncVersion += 1;
  const baseGems = Math.max(snapshot.gems, readNumber(KEY_GEMS, 0));
  const next = {
    ...snapshot,
    gems: baseGems + amount,
  };
  publish(next, true);

  if (snapshot.userId) {
    void supabase
      .from("user_stats")
      .upsert(
        { user_id: snapshot.userId, gems: next.gems, updated_at: new Date().toISOString() },
        { onConflict: "user_id" },
      );
  }
  return true;
}

export function useProgress() {
  const ensureInitialized = () => {
    if (initialized || typeof window === "undefined") return;

    initialized = true;
    snapshot = { ...snapshot, ...readSnapshotFromStorage() };

    window.addEventListener("storage", (event) => {
      if (event.storageArea !== window.localStorage) return;
      if (event.key && !STORAGE_KEYS.has(event.key)) return;
      publish({ ...snapshot, ...readSnapshotFromStorage() }, false);
    });

    window.addEventListener("zrobo:profile_updated", () => {
      const effectiveUid =
        typeof window !== "undefined"
          ? localStorage.getItem("zrobo:local_user_id")
          : null;
      publish({ ...snapshot, userId: effectiveUid, authReady: true }, false);
    });

    const applyAuth = (sessionUser: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    } | null) => {
      const uid = sessionUser?.id ?? null;
      if (sessionUser && typeof window !== "undefined") {
        const meta = sessionUser.user_metadata ?? {};
        const fullName =
          (typeof meta.full_name === "string" && meta.full_name) ||
          (typeof meta.name === "string" && meta.name) ||
          sessionUser.email?.split("@")[0] ||
          "";
        const avatar =
          (typeof meta.avatar_url === "string" && meta.avatar_url) ||
          (typeof meta.picture === "string" && meta.picture) ||
          "";
        localStorage.setItem("zrobo:local_user_id", sessionUser.id);
        if (fullName && !localStorage.getItem("zrobo:profile_name")) {
          localStorage.setItem("zrobo:profile_name", fullName);
        }
        if (sessionUser.email) {
          localStorage.setItem("zrobo:profile_email", sessionUser.email);
        }
        if (avatar && !localStorage.getItem("zrobo:profile_avatar")) {
          localStorage.setItem("zrobo:profile_avatar", avatar);
        }
        window.dispatchEvent(new Event("zrobo:profile_updated"));
      }
      const effectiveUid =
        uid ||
        (typeof window !== "undefined"
          ? localStorage.getItem("zrobo:local_user_id")
          : null);
      publish({ ...snapshot, userId: effectiveUid, authReady: true }, false);
      if (uid) {
        void syncFromCloud(uid);
      }
    };

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => {
        applyAuth(session?.user ?? null);
      }, 0);
    });

    void supabase.auth.getSession().then(({ data }) => {
      applyAuth(data.session?.user ?? null);
    });

    void authSub;
  };

  const subscribe = (listener: () => void) => {
    ensureInitialized();
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const getClientSnapshot = () => {
    ensureInitialized();
    return snapshot;
  };

  const state = useSyncExternalStore(subscribe, getClientSnapshot, () => DEFAULT_SNAPSHOT);

  const completeLesson = useCallback((id: string) => {
    ensureInitialized();
    if (snapshot.completed.has(id)) return;

    syncVersion += 1;

    const next = {
      ...snapshot,
      completed: new Set([...snapshot.completed, id]),
      gems: snapshot.gems + 15,
    };

    publish(next, true);

    if (snapshot.userId) {
      void supabase.from("user_progress").insert({ user_id: snapshot.userId, lesson_id: id });
      void supabase
        .from("user_stats")
        .upsert(
          { user_id: snapshot.userId, gems: next.gems, updated_at: new Date().toISOString() },
          { onConflict: "user_id" },
        );
    }
  }, []);

  const resetLesson = useCallback((id: string) => {
    ensureInitialized();
    if (!snapshot.completed.has(id)) return;

    syncVersion += 1;

    const nextCompleted = new Set(snapshot.completed);
    nextCompleted.delete(id);
    publish({ ...snapshot, completed: nextCompleted }, true);

    if (snapshot.userId) {
      void supabase
        .from("user_progress")
        .delete()
        .eq("user_id", snapshot.userId)
        .eq("lesson_id", id);
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    ensureInitialized();
    syncVersion += 1;
    publish(
      {
        ...snapshot,
        completed: new Set(),
        currentChapter: 1,
        gems: 0,
        streak: 0,
      },
      true,
    );

    if (snapshot.userId) {
      void supabase
        .from("user_progress")
        .delete()
        .eq("user_id", snapshot.userId);
      void supabase
        .from("user_stats")
        .upsert(
          {
            user_id: snapshot.userId,
            current_chapter: 1,
            gems: 0,
            streak: 0,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" },
        );
    }
  }, []);

  const setCurrentChapter = useCallback((id: number) => {
    ensureInitialized();
    syncVersion += 1;
    publish({ ...snapshot, currentChapter: id }, true);

    if (snapshot.userId) {
      void supabase
        .from("user_stats")
        .upsert(
          { user_id: snapshot.userId, current_chapter: id, updated_at: new Date().toISOString() },
          { onConflict: "user_id" },
        );
    }
  }, []);

  const isCompleted = useCallback((id: string) => state.completed.has(id), [state.completed]);

  const chapterProgress = useCallback(
    (chapterId: number) => {
      const ch = CURRICULUM.find((c) => c.id === chapterId);
      if (!ch) return { done: 0, total: 0, percent: 0 };
      const done = ch.lessons.filter((l) => state.completed.has(l.id)).length;
      return {
        done,
        total: ch.lessons.length,
        percent: Math.round((done / ch.lessons.length) * 100),
      };
    },
    [state.completed],
  );

  const isChapterComplete = useCallback(
    (chapterId: number) => {
      const p = chapterProgress(chapterId);
      return p.total > 0 && p.done === p.total;
    },
    [chapterProgress],
  );

  const nextLessonId = useCallback(() => {
    const all = allLessonIds();
    return all.find((id) => !state.completed.has(id));
  }, [state.completed]);

  return {
    completed: state.completed,
    isCompleted,
    completeLesson,
    resetLesson,
    resetAllProgress,
    currentChapter: state.currentChapter,
    setCurrentChapter,
    chapterProgress,
    isChapterComplete,
    nextLessonId,
    gems: state.gems,
    streak: state.streak,
    userId: state.userId,
    authReady: state.authReady,
  };
}
