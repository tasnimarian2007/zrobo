import { describe, it, expect } from "vitest";
import {
  applyMonthlyResetIfNeeded,
  calculateQuizBonusPoints,
  classifyPathname,
  computeStreakFromDates,
  createEmptyTelemetryState,
  formatLocalDateKey,
} from "../telemetry";

describe("User telemetry, streaks, quiz bonuses & monthly reset", () => {
  it("calculates consecutive daily streak accurately", () => {
    const today = new Date(2026, 11, 11);
    const d1 = formatLocalDateKey(new Date(2026, 11, 11));
    const d2 = formatLocalDateKey(new Date(2026, 11, 10));
    const d3 = formatLocalDateKey(new Date(2026, 11, 9));
    expect(computeStreakFromDates([d3, d2, d1], today)).toBe(3);
  });

  it("awards quiz bonus points only when score > 7", () => {
    expect(calculateQuizBonusPoints(7)).toBe(0);
    expect(calculateQuizBonusPoints(8)).toBe(65);
    expect(calculateQuizBonusPoints(10)).toBe(95);
  });

  it("classifies study vs browsing routes accurately", () => {
    expect(classifyPathname("/lesson/1.1")).toEqual({
      bucket: "Curriculum & Quizzes",
      isStudy: true,
    });
    expect(classifyPathname("/z-circuit")).toEqual({
      bucket: "Circuit & Component Sim",
      isStudy: true,
    });
    expect(classifyPathname("/connect")).toEqual({
      bucket: "Z Project & Connect",
      isStudy: false,
    });
  });

  it("resets daily logs when a new month starts", () => {
    const dec = createEmptyTelemetryState(new Date(2026, 11, 11));
    dec.dailyLogs["2026-12-11"] = {
      date: "2026-12-11",
      totalSeconds: 600,
      studySeconds: 500,
      engagementSeconds: 100,
      byFeature: {
        "Curriculum & Quizzes": 500,
        "Circuit & Component Sim": 0,
        "3D & Robo Playground": 0,
        "AI Neural Tutor": 0,
        "Z Project & Connect": 0,
        "Components & Portal": 100,
      },
    };
    const jan = applyMonthlyResetIfNeeded(dec, new Date(2027, 0, 1));
    expect(jan.activeMonth).toBe("2027-01");
    expect(Object.keys(jan.dailyLogs)).toHaveLength(0);
  });
});
