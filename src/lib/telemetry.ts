export type FeatureBucket =
  | "Curriculum & Quizzes"
  | "Circuit & Component Sim"
  | "3D & Robo Playground"
  | "AI Neural Tutor"
  | "Z Project & Connect"
  | "Components & Portal";

export interface DailyTelemetryRecord {
  date: string; // YYYY-MM-DD
  totalSeconds: number;
  studySeconds: number;
  engagementSeconds: number;
  byFeature: Record<FeatureBucket, number>;
}

export interface StreakChallenge {
  id: string;
  label: string;
  targetDays: number;
  rewardPoints: number;
  unlocked: boolean;
  progressDays: number;
}

export interface QuizBonusEntry {
  chapterId: number;
  score: number;
  total: number;
  bonusPoints: number;
  awardedAt: string;
}

export interface TelemetryState {
  activeMonth: string; // YYYY-MM
  dailyLogs: Record<string, DailyTelemetryRecord>;
  activeDatesAllTime: string[]; // YYYY-MM-DD list for streak calculation
  longestStreak: number;
  quizBonuses: Record<number, QuizBonusEntry>;
  claimedChallengeIds: string[];
}

const STORAGE_KEY = "zrobo:telemetry_v1";

export const FEATURE_BUCKETS: FeatureBucket[] = [
  "Curriculum & Quizzes",
  "Circuit & Component Sim",
  "3D & Robo Playground",
  "AI Neural Tutor",
  "Z Project & Connect",
  "Components & Portal",
];

export const STREAK_CHALLENGE_DEFS = [
  { id: "streak-7", label: "7-Day Streak", targetDays: 7, rewardPoints: 100 },
  { id: "streak-30", label: "1-Month Streak", targetDays: 30, rewardPoints: 500 },
  { id: "streak-180", label: "6-Month Streak", targetDays: 180, rewardPoints: 2500 },
  { id: "streak-365", label: "1-Year Streak", targetDays: 365, rewardPoints: 10000 },
] as const;

export function formatLocalDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatMonthKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function emptyFeatureMap(): Record<FeatureBucket, number> {
  return {
    "Curriculum & Quizzes": 0,
    "Circuit & Component Sim": 0,
    "3D & Robo Playground": 0,
    "AI Neural Tutor": 0,
    "Z Project & Connect": 0,
    "Components & Portal": 0,
  };
}

export function classifyPathname(pathname: string): {
  bucket: FeatureBucket;
  isStudy: boolean;
} {
  if (
    pathname.startsWith("/path") ||
    pathname.startsWith("/lesson") ||
    pathname.startsWith("/quiz") ||
    pathname.startsWith("/roadmap")
  ) {
    return { bucket: "Curriculum & Quizzes", isStudy: true };
  }
  if (
    pathname.startsWith("/lab") ||
    pathname.startsWith("/component-simulation") ||
    pathname.startsWith("/z-circuit")
  ) {
    return { bucket: "Circuit & Component Sim", isStudy: true };
  }
  if (pathname.startsWith("/playground") || pathname.startsWith("/robo-playground")) {
    return { bucket: "3D & Robo Playground", isStudy: true };
  }
  if (pathname.startsWith("/tutor")) {
    return { bucket: "AI Neural Tutor", isStudy: true };
  }
  if (pathname.startsWith("/zproject") || pathname.startsWith("/connect")) {
    return {
      bucket: "Z Project & Connect",
      isStudy: pathname.startsWith("/zproject"),
    };
  }
  if (pathname.startsWith("/components")) {
    return { bucket: "Components & Portal", isStudy: true };
  }
  return { bucket: "Components & Portal", isStudy: false };
}

export function createEmptyTelemetryState(now = new Date()): TelemetryState {
  return {
    activeMonth: formatMonthKey(now),
    dailyLogs: {},
    activeDatesAllTime: [],
    longestStreak: 0,
    quizBonuses: {},
    claimedChallengeIds: [],
  };
}

export function applyMonthlyResetIfNeeded(
  state: TelemetryState,
  now = new Date(),
): TelemetryState {
  const currentMonth = formatMonthKey(now);
  if (state.activeMonth === currentMonth) return state;
  // Reset per-day & monthly feature logs at the end of the month
  return {
    ...state,
    activeMonth: currentMonth,
    dailyLogs: {},
  };
}

export function computeStreakFromDates(dates: string[], today = new Date()): number {
  if (dates.length === 0) return 0;
  const set = new Set(dates);
  const todayKey = formatLocalDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = formatLocalDateKey(yesterday);

  let cursor = set.has(todayKey)
    ? new Date(today)
    : set.has(yesterdayKey)
      ? yesterday
      : null;

  if (!cursor) return 0;

  let streak = 0;
  while (set.has(formatLocalDateKey(cursor))) {
    streak += 1;
    cursor = new Date(cursor);
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function loadTelemetryState(now = new Date()): TelemetryState {
  if (typeof window === "undefined") return createEmptyTelemetryState(now);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyTelemetryState(now);
    const parsed = JSON.parse(raw) as TelemetryState;
    if (!parsed || typeof parsed !== "object") return createEmptyTelemetryState(now);
    return applyMonthlyResetIfNeeded(
      {
        activeMonth: parsed.activeMonth || formatMonthKey(now),
        dailyLogs: parsed.dailyLogs || {},
        activeDatesAllTime: Array.isArray(parsed.activeDatesAllTime)
          ? parsed.activeDatesAllTime
          : [],
        longestStreak: Number(parsed.longestStreak) || 0,
        quizBonuses: parsed.quizBonuses || {},
        claimedChallengeIds: Array.isArray(parsed.claimedChallengeIds)
          ? parsed.claimedChallengeIds
          : [],
      },
      now,
    );
  } catch {
    return createEmptyTelemetryState(now);
  }
}

export function saveTelemetryState(state: TelemetryState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event("zrobo:telemetry"));
  } catch {
    // ignore storage quota errors
  }
}

export function recordActiveTime(
  pathname: string,
  seconds: number,
  now = new Date(),
): TelemetryState {
  const base = loadTelemetryState(now);
  const dateKey = formatLocalDateKey(now);
  const { bucket, isStudy } = classifyPathname(pathname);

  const existing = base.dailyLogs[dateKey] || {
    date: dateKey,
    totalSeconds: 0,
    studySeconds: 0,
    engagementSeconds: 0,
    byFeature: emptyFeatureMap(),
  };

  const updatedRecord: DailyTelemetryRecord = {
    date: dateKey,
    totalSeconds: existing.totalSeconds + seconds,
    studySeconds: existing.studySeconds + (isStudy ? seconds : 0),
    engagementSeconds: existing.engagementSeconds + (isStudy ? 0 : seconds),
    byFeature: {
      ...emptyFeatureMap(),
      ...existing.byFeature,
      [bucket]: (existing.byFeature?.[bucket] || 0) + seconds,
    },
  };

  const activeDatesSet = new Set(base.activeDatesAllTime);
  activeDatesSet.add(dateKey);
  const activeDatesAllTime = Array.from(activeDatesSet).sort();
  const currentStreak = computeStreakFromDates(activeDatesAllTime, now);
  const longestStreak = Math.max(base.longestStreak, currentStreak);

  const claimedSet = new Set(base.claimedChallengeIds);
  for (const ch of STREAK_CHALLENGE_DEFS) {
    if (currentStreak >= ch.targetDays) {
      claimedSet.add(ch.id);
    }
  }

  const next: TelemetryState = {
    ...base,
    dailyLogs: {
      ...base.dailyLogs,
      [dateKey]: updatedRecord,
    },
    activeDatesAllTime,
    longestStreak,
    claimedChallengeIds: Array.from(claimedSet),
  };

  saveTelemetryState(next);
  return next;
}

export function calculateQuizBonusPoints(score: number): number {
  if (score <= 7) return 0;
  // Base +50 bonus for scoring > 7, plus +15 per extra correct answer above 7
  return 50 + (score - 7) * 15;
}

export function recordQuizBonusIfEligible(
  chapterId: number,
  score: number,
  total: number,
  now = new Date(),
): number {
  const bonusPoints = calculateQuizBonusPoints(score);
  if (bonusPoints <= 0) return 0;

  const state = loadTelemetryState(now);
  const prev = state.quizBonuses[chapterId];
  if (prev && prev.bonusPoints >= bonusPoints) {
    return 0;
  }

  const next: TelemetryState = {
    ...state,
    quizBonuses: {
      ...state.quizBonuses,
      [chapterId]: {
        chapterId,
        score,
        total,
        bonusPoints,
        awardedAt: now.toISOString(),
      },
    },
  };
  saveTelemetryState(next);
  return bonusPoints - (prev?.bonusPoints || 0);
}

export function getTelemetrySummary(state: TelemetryState, now = new Date()) {
  const currentStreak = computeStreakFromDates(state.activeDatesAllTime, now);
  const effectiveLongest = Math.max(state.longestStreak, currentStreak);
  const activeDatesSet = new Set(state.activeDatesAllTime);

  // Last 7 days (oldest -> today)
  const weeklyDays: {
    date: string;
    label: string;
    minutes: number;
    studyMinutes: number;
    active: boolean;
  }[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = formatLocalDateKey(d);
    const log = state.dailyLogs[key];
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    weeklyDays.push({
      date: key,
      label,
      minutes: log ? Math.round((log.totalSeconds / 60) * 10) / 10 : 0,
      studyMinutes: log ? Math.round((log.studySeconds / 60) * 10) / 10 : 0,
      active: activeDatesSet.has(key) || (log ? log.totalSeconds > 0 : false),
    });
  }

  const daysOpenedThisWeek = weeklyDays.filter((d) => d.active).length;

  let totalMonthSeconds = 0;
  let studyMonthSeconds = 0;
  let engagementMonthSeconds = 0;
  const featureTotals = emptyFeatureMap();

  for (const log of Object.values(state.dailyLogs)) {
    totalMonthSeconds += log.totalSeconds;
    studyMonthSeconds += log.studySeconds;
    engagementMonthSeconds += log.engagementSeconds;
    for (const bucket of FEATURE_BUCKETS) {
      featureTotals[bucket] += log.byFeature?.[bucket] || 0;
    }
  }

  const studyRatioPercent =
    totalMonthSeconds > 0 ? Math.round((studyMonthSeconds / totalMonthSeconds) * 100) : 100;
  const engagementRatioPercent = 100 - studyRatioPercent;

  const featurePieData = FEATURE_BUCKETS.map((bucket) => ({
    name: bucket,
    seconds: featureTotals[bucket],
    minutes: Math.round((featureTotals[bucket] / 60) * 10) / 10,
    percent:
      totalMonthSeconds > 0
        ? Math.round((featureTotals[bucket] / totalMonthSeconds) * 100)
        : 0,
  })).filter((d) => d.seconds > 0);

  const topFeature =
    featurePieData.length > 0
      ? [...featurePieData].sort((a, b) => b.seconds - a.seconds)[0]
      : null;

  const challenges: StreakChallenge[] = STREAK_CHALLENGE_DEFS.map((def) => ({
    id: def.id,
    label: def.label,
    targetDays: def.targetDays,
    rewardPoints: def.rewardPoints,
    unlocked:
      state.claimedChallengeIds.includes(def.id) || effectiveLongest >= def.targetDays,
    progressDays: Math.min(currentStreak, def.targetDays),
  }));

  const challengeBonusPoints = challenges
    .filter((c) => c.unlocked)
    .reduce((sum, c) => sum + c.rewardPoints, 0);

  const quizBonusPoints = Object.values(state.quizBonuses).reduce(
    (sum, q) => sum + q.bonusPoints,
    0,
  );

  const sortedDailyLogs = Object.values(state.dailyLogs).sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  return {
    currentStreak,
    longestStreak: effectiveLongest,
    daysOpenedThisWeek,
    weeklyDays,
    totalMonthSeconds,
    studyMonthSeconds,
    engagementMonthSeconds,
    studyRatioPercent,
    engagementRatioPercent,
    featurePieData,
    topFeature,
    challenges,
    challengeBonusPoints,
    quizBonusPoints,
    sortedDailyLogs,
  };
}
