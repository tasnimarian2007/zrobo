import { useEffect, useMemo, useState } from "react";
import {
  Clock,
  Flame,
  Trophy,
  Sparkles,
  TrendingUp,
  PieChart as PieChartIcon,
  Calendar,
  CheckCircle2,
  Award,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  getTelemetrySummary,
  loadTelemetryState,
  type TelemetryState,
} from "@/lib/telemetry";

const PIE_COLORS = [
  "#06b6d4",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
];

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ${seconds % 60}s`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
}

function LiveClockDisplay() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!now) {
    return (
      <div>
        <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-400 font-bold">
          Live Telemetry Clock
        </p>
        <p className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-white tabular-nums">
          --:--:--
        </p>
      </div>
    );
  }

  const liveTimeStr = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const liveDateStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-400 font-bold">
        Live Telemetry Clock · {liveDateStr}
      </p>
      <p className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-white tabular-nums">
        {liveTimeStr}
      </p>
    </div>
  );
}

export function UserTelemetrySection() {
  const [telemetry, setTelemetry] = useState<TelemetryState | null>(null);

  useEffect(() => {
    setTelemetry(loadTelemetryState(new Date()));

    const onUpdate = () => {
      setTelemetry(loadTelemetryState(new Date()));
    };
    window.addEventListener("zrobo:telemetry", onUpdate);
    window.addEventListener("storage", onUpdate);

    return () => {
      window.removeEventListener("zrobo:telemetry", onUpdate);
      window.removeEventListener("storage", onUpdate);
    };
  }, []);

  const summary = useMemo(() => {
    if (!telemetry) return null;
    return getTelemetrySummary(telemetry, new Date());
  }, [telemetry]);

  if (!telemetry || !summary) {
    return null;
  }

  const bonusEntries = Object.values(telemetry.quizBonuses).sort(
    (a, b) => a.chapterId - b.chapterId,
  );

  return (
    <div className="space-y-6 mt-6">
      {/* LIVE CLOCK + WEEKLY ATTENDANCE & STREAK STATUS */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F19]/95 p-6 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <Clock className="h-6 w-6" />
            </div>
            <LiveClockDisplay />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/[0.08] bg-black/40 px-4 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Days Active This Week
              </p>
              <p className="font-mono text-lg font-bold text-white">
                {summary.daysOpenedThisWeek} / 7 Days
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                Streak Status
              </p>
              <p className="font-mono text-lg font-bold text-amber-400 flex items-center gap-1.5">
                <Flame className="h-4 w-4" />
                {summary.currentStreak}d (Best {summary.longestStreak}d)
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                Monthly Cycle
              </p>
              <p className="font-mono text-xs font-bold text-emerald-400 mt-0.5">
                {telemetry.activeMonth} · Auto-resets
              </p>
            </div>
          </div>
        </div>

        {/* 7-day attendance strip */}
        <div className="mt-5 grid grid-cols-7 gap-2">
          {summary.weeklyDays.map((day) => (
            <div
              key={day.date}
              className={`rounded-xl border p-2.5 text-center transition ${
                day.active
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-white/[0.06] bg-black/30 text-slate-500"
              }`}
            >
              <p className="font-mono text-[10px] uppercase font-bold">{day.label}</p>
              <p className="mt-1 font-mono text-xs font-semibold">
                {day.active ? "✓ Active" : "Missed"}
              </p>
              <p className="text-[10px] opacity-75 mt-0.5">{day.minutes}m</p>
            </div>
          ))}
        </div>
      </div>

      {/* STREAK CHALLENGES + QUIZ BONUS POINTS + STUDY RATIO */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Streak Challenges */}
        <div className="lg:col-span-2 rounded-2xl border border-white/[0.08] bg-[#0B0F19]/95 p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider font-mono">
              <Trophy className="h-4 w-4 text-amber-400" />
              Streak Mastery Challenges
            </h3>
            <span className="font-mono text-xs font-bold text-amber-400">
              +{summary.challengeBonusPoints} Challenge Pts
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {summary.challenges.map((ch) => {
              const pct = Math.min(100, Math.round((ch.progressDays / ch.targetDays) * 100));
              return (
                <div
                  key={ch.id}
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    ch.unlocked
                      ? "border-amber-400/40 bg-amber-500/10"
                      : "border-white/[0.07] bg-black/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      {ch.unlocked && <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />}
                      {ch.label}
                    </span>
                    <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                      +{ch.rewardPoints.toLocaleString()} pts
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-cyan-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between font-mono text-[10px] text-slate-400">
                    <span>
                      {ch.progressDays} / {ch.targetDays} days
                    </span>
                    <span>{ch.unlocked ? "Unlocked" : `${pct}%`}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiz Bonus Points & Study Ratio */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F19]/95 p-6 shadow-lg space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider font-mono">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                Quiz Bonus Points (&gt;7/10)
              </h3>
              <span className="font-mono text-sm font-bold text-cyan-400">
                +{summary.quizBonusPoints} pts
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Score more than 7 questions in any chapter quiz to earn +50 base &amp; +15 per extra
              correct answer.
            </p>
            {bonusEntries.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {bonusEntries.map((b) => (
                  <span
                    key={b.chapterId}
                    className="inline-flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300"
                  >
                    <Award className="h-3 w-3" /> Ch.{b.chapterId} ({b.score}/{b.total}) +
                    {b.bonusPoints}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-[11px] font-mono text-slate-500">
                No &gt;7 quiz bonuses yet — challenge a chapter quiz!
              </p>
            )}
          </div>

          <div className="border-t border-white/[0.06] pt-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider font-mono">
                <Activity className="h-4 w-4 text-emerald-400" />
                Study / Engagement Ratio
              </h4>
              <span className="font-mono text-xs font-bold text-emerald-400">
                {summary.studyRatioPercent}% : {summary.engagementRatioPercent}%
              </span>
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="bg-emerald-500 transition-all"
                style={{ width: `${summary.studyRatioPercent}%` }}
                title={`Study: ${formatDuration(summary.studyMonthSeconds)}`}
              />
              <div
                className="bg-blue-500 transition-all"
                style={{ width: `${summary.engagementRatioPercent}%` }}
                title={`Community & Portal: ${formatDuration(summary.engagementMonthSeconds)}`}
              />
            </div>
            <div className="flex justify-between font-mono text-[10px] text-slate-400">
              <span>Study: {formatDuration(summary.studyMonthSeconds)}</span>
              <span>Portal/Connect: {formatDuration(summary.engagementMonthSeconds)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* WEEKLY REPORT LINE GRAPH + FEATURE TIME PIE CHART */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Weekly Line Graph */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F19]/95 p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider font-mono">
              <TrendingUp className="h-4 w-4 text-cyan-400" />
              Weekly Activity Report (Minutes / Day)
            </h3>
            <span className="font-mono text-[11px] text-slate-400">Last 7 Days</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summary.weeklyDays}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} unit="m" />
                <Tooltip
                  itemStyle={{ color: "#ffffff" }}
                  labelStyle={{ color: "#94a3b8" }}
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "rgba(6,182,212,0.35)",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "#ffffff",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="minutes"
                  name="Total (min)"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#06b6d4" }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="studyMinutes"
                  name="Study (min)"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#10b981" }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Feature Time Pie Chart */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F19]/95 p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider font-mono">
              <PieChartIcon className="h-4 w-4 text-blue-400" />
              Time Spent By Feature
            </h3>
            {summary.topFeature && (
              <span className="rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-300">
                Top: {summary.topFeature.name}
              </span>
            )}
          </div>

          {summary.featurePieData.length > 0 ? (
            <div className="grid sm:grid-cols-2 items-center gap-4">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={summary.featurePieData}
                      dataKey="seconds"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={76}
                      paddingAngle={3}
                      isAnimationActive={false}
                    >
                      {summary.featurePieData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => formatDuration(Number(val) || 0)}
                      itemStyle={{ color: "#ffffff" }}
                      labelStyle={{ color: "#94a3b8" }}
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "rgba(59,130,246,0.35)",
                        borderRadius: "10px",
                        fontSize: "12px",
                        color: "#ffffff",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {summary.featurePieData.map((item, idx) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-300 truncate">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-mono text-[11px] font-bold text-white shrink-0">
                      {item.percent}% ({formatDuration(item.seconds)})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-52 items-center justify-center text-xs font-mono text-slate-500">
              Recording feature activity...
            </div>
          )}
        </div>
      </div>

      {/* MONTHLY PER-DAY TIME LOG (RESETS AT END OF MONTH) */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F19]/95 p-6 shadow-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider font-mono">
            <Calendar className="h-4 w-4 text-emerald-400" />
            Daily Time Log ({telemetry.activeMonth})
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            Total this month: {formatDuration(summary.totalMonthSeconds)} · Resets automatically next month
          </span>
        </div>

        <div className="max-h-48 overflow-y-auto rounded-xl border border-white/[0.06] bg-black/30">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.06] font-mono text-[10px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Total Time</th>
                <th className="px-4 py-2.5">Study Time</th>
                <th className="px-4 py-2.5">Portal / Connect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04] font-mono text-[11px] text-slate-300">
              {summary.sortedDailyLogs.map((log) => (
                <tr key={log.date}>
                  <td className="px-4 py-2 text-white font-semibold">{log.date}</td>
                  <td className="px-4 py-2 text-cyan-300">{formatDuration(log.totalSeconds)}</td>
                  <td className="px-4 py-2 text-emerald-300">{formatDuration(log.studySeconds)}</td>
                  <td className="px-4 py-2 text-slate-400">
                    {formatDuration(log.engagementSeconds)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
