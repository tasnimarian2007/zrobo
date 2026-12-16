import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/zrobo/AppShell";
import { CURRICULUM } from "@/data/curriculum";
import { useProgress } from "@/lib/progress";
import {
  Trophy,
  Award,
  Flame,
  Gem,
  BookOpen,
  LogIn,
  LogOut,
  Cloud,
  CloudOff,
  Sparkles,
  Rocket,
  Lock,
  Cpu,
  Zap,
  Activity,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Radio,
  Sliders,
  Compass,
  Terminal,
  Box,
  Edit3,
  Camera,
  Check,
  X,
  Upload,
  User,
  Image as ImageIcon,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { lazy, Suspense, useEffect, useState, useMemo } from "react";
import { TiltCard } from "@/components/zrobo/TiltCard";

const LazyUserTelemetrySection = lazy(() =>
  import("@/components/zrobo/UserTelemetrySection").then((m) => ({
    default: m.UserTelemetrySection,
  })),
);

export const Route = createFileRoute("/me")({
  head: () => ({ meta: [{ title: "User Panel & Profile Telemetry — ZRobo" }] }),
  component: MePage,
});

const CYBER_AVATAR_PRESETS = [
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80",
];

function MePage() {
  const {
    completed,
    gems,
    streak,
    chapterProgress,
    isChapterComplete,
    userId,
    resetAllProgress,
  } = useProgress();
  const totalLessons = useMemo(() => CURRICULUM.reduce((n, c) => n + c.lessons.length, 0), []);
  const completedCount = completed.size;
  const overallPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const badges = useMemo(() => CURRICULUM.filter((c) => isChapterComplete(c.id)), [isChapterComplete]);
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("zrobo:profile_name") || "Engineering User";
    }
    return "Engineering User";
  });
  const [avatarUrl, setAvatarUrl] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("zrobo:profile_avatar") || "";
    }
    return "";
  });
  const [userEmail, setUserEmail] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("zrobo:profile_email") || "";
    }
    return "";
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(displayName);
  const [editAvatar, setEditAvatar] = useState(avatarUrl);
  const [isSaving, setIsSaving] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const handleConfirmReset = async () => {
    setIsResetting(true);
    try {
      resetAllProgress();
      toast.success("Progress reset! Starting from Lesson 1.1");
      setShowResetModal(false);
      navigate({ to: "/lesson/$lessonId", params: { lessonId: "1.1" } });
    } catch {
      toast.error("Failed to reset progress");
    } finally {
      setIsResetting(false);
    }
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        if (user.email) setUserEmail(user.email);
        const gName = user.user_metadata?.full_name || user.user_metadata?.name;
        const gAvatar = user.user_metadata?.avatar_url || user.user_metadata?.picture;
        if (gName && !localStorage.getItem("zrobo:profile_name")) {
          setDisplayName(gName);
          setEditName(gName);
          localStorage.setItem("zrobo:profile_name", gName);
        }
        if (gAvatar && !localStorage.getItem("zrobo:profile_avatar")) {
          setAvatarUrl(gAvatar);
          setEditAvatar(gAvatar);
          localStorage.setItem("zrobo:profile_avatar", gAvatar);
        }
      }
    });
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const finalName = editName.trim() || "Engineering User";
      const finalAvatar = editAvatar.trim();
      localStorage.setItem("zrobo:profile_name", finalName);
      localStorage.setItem("zrobo:profile_avatar", finalAvatar);
      setDisplayName(finalName);
      setAvatarUrl(finalAvatar);
      window.dispatchEvent(new Event("zrobo:profile_updated"));

      if (userId) {
        await supabase.auth.updateUser({
          data: {
            full_name: finalName,
            avatar_url: finalAvatar,
          },
        });
      }
      toast.success("User Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image file size must be under 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setEditAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const signOut = async () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("zrobo:guest_session");
      localStorage.removeItem("zrobo:local_user_id");
      localStorage.removeItem("zrobo:profile_name");
      localStorage.removeItem("zrobo:profile_email");
      localStorage.removeItem("zrobo:profile_avatar");
      window.dispatchEvent(new Event("zrobo:profile_updated"));
    }
    try {
      await supabase.auth.signOut();
    } catch {
      // offline safe
    }
    toast.success("Signed out successfully");
    navigate({ to: "/auth" });
  };

  // Find next uncompleted lesson to recommend
  const nextLesson = useMemo(() => {
    for (const ch of CURRICULUM) {
      for (const lesson of ch.lessons) {
        if (!completed.has(lesson.id)) {
          return { chapter: ch, lesson };
        }
      }
    }
    return null;
  }, [completed]);

  return (
    <AppShell customTitle="User Panel & Telemetry" customCategory="Profile">
      <div className="space-y-8">
        {/* ==================================================================== */}
        {/* TOP USER IDENTITY HERO                                               */}
        {/* ==================================================================== */}
        <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-6 sm:p-8 backdrop-blur-xl shadow-xl">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500/60 via-blue-500 to-transparent" />
          <span className="absolute top-3 right-4 font-mono text-[9px] text-slate-500 select-none uppercase tracking-widest hidden sm:inline-block">
            USER.ID://ZR-{userId ? userId.slice(0, 8).toUpperCase() : "LOCAL-PROFILE"}
          </span>

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            {/* User Identity Info */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative group">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="h-20 w-20 rounded-2xl object-cover border-2 border-cyan-500/40 shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                  />
                ) : (
                  <div className="grid h-20 w-20 place-items-center rounded-2xl border border-cyan-500/30 bg-[#121927] text-cyan-400 font-extrabold text-2xl shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                    {displayName ? displayName[0].toUpperCase() : "U"}
                  </div>
                )}
                {/* Active telemetry heartbeat dot */}
                <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-[#0D1118] bg-emerald-500" />
                </span>

                {/* Edit Photo Overlay Button */}
                <button
                  type="button"
                  onClick={() => {
                    setEditName(displayName);
                    setEditAvatar(avatarUrl);
                    setIsEditing(!isEditing);
                  }}
                  className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-semibold gap-1"
                  title="Change photo or name"
                >
                  <Camera className="h-4 w-4 text-cyan-300" />
                </button>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-display">
                    {displayName}
                  </h1>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-mono font-bold text-cyan-300">
                    <Radio className="h-2.5 w-2.5 animate-pulse text-cyan-400" />
                    USER ACTIVE
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditName(displayName);
                      setEditAvatar(avatarUrl);
                      setIsEditing(!isEditing);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300 border border-cyan-500/30 bg-cyan-950/40 rounded-lg px-2.5 py-1 transition"
                  >
                    <Edit3 className="h-3 w-3" />
                    <span>{isEditing ? "Close Editor" : "Edit Profile"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetModal(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 hover:text-rose-300 border border-rose-500/30 bg-rose-950/40 hover:bg-rose-900/40 rounded-lg px-2.5 py-1 transition"
                    title="Reset all lesson progress and restart from Chapter 1"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset Progress</span>
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {userEmail ? (
                    <span className="text-slate-300 font-mono">{userEmail} • </span>
                  ) : null}
                  Specialization: <span className="font-semibold text-slate-200">Autonomous Robotics & Micro-actuation</span>
                </p>

                {/* Cloud Sync Status */}
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-mono">
                    {userId ? (
                      <>
                        <Cloud className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Google / Cloud Account Linked</span>
                      </>
                    ) : (
                      <>
                        <CloudOff className="h-3.5 w-3.5 text-amber-400" />
                        <span className="text-slate-400">Local Cache (Guest Mode)</span>
                      </>
                    )}
                  </div>
                  <span className="text-slate-700">•</span>
                  {userId ? (
                    <button
                      onClick={signOut}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-rose-400 transition-colors"
                    >
                      <LogOut className="h-3 w-3" /> Sign Out
                    </button>
                  ) : (
                    <Link
                      to="/auth"
                      className="inline-flex items-center gap-1 text-xs font-bold text-cyan-400 hover:underline underline-offset-2"
                    >
                      <LogIn className="h-3 w-3" /> Connect Account
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Live Telemetry KPI Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiTile
                icon={<Flame className="h-4 w-4 text-amber-400" />}
                label="Streak"
                value={`${streak} Days`}
                tone="amber"
              />
              <KpiTile
                icon={<Gem className="h-4 w-4 text-blue-400" />}
                label="Knowledge Gems"
                value={gems}
                tone="blue"
              />
              <KpiTile
                icon={<BookOpen className="h-4 w-4 text-cyan-400" />}
                label="Lessons Done"
                value={`${completedCount}/${totalLessons}`}
                tone="cyan"
              />
              <KpiTile
                icon={<Trophy className="h-4 w-4 text-emerald-400" />}
                label="Certifications"
                value={`${badges.length}/${CURRICULUM.length}`}
                tone="emerald"
              />
            </div>
          </div>

          {/* ==================================================================== */}
          {/* INLINE PROFILE CUSTOMIZATION EDITOR                                  */}
          {/* ==================================================================== */}
          {isEditing && (
            <form onSubmit={handleSaveProfile} className="mt-6 pt-5 border-t border-cyan-500/20 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-cyan-300 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  Customize User Profile & Avatar
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="text-slate-400 hover:text-white text-xs font-mono"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Display Name Input */}
                <div>
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    placeholder="e.g. Sarah Connor / Alex Chen"
                    className="w-full rounded-xl border border-cyan-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 outline-none transition"
                  />
                </div>

                {/* Avatar URL Input */}
                <div>
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">
                    Profile Picture URL
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={editAvatar}
                      onChange={(e) => setEditAvatar(e.target.value)}
                      placeholder="https://.../photo.jpg"
                      className="w-full rounded-xl border border-cyan-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 outline-none transition"
                    />
                    <label className="shrink-0 flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer transition">
                      <Upload className="h-3.5 w-3.5 text-cyan-400" />
                      <span className="hidden sm:inline">Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Preset Cyber Avatars */}
              <div>
                <span className="block text-[11px] font-mono text-slate-400 mb-2">
                  Or pick a Cyber Avatar preset:
                </span>
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {CYBER_AVATAR_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setEditAvatar(preset)}
                      className={`relative h-11 w-11 shrink-0 rounded-xl overflow-hidden border-2 transition ${
                        editAvatar === preset
                          ? "border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.5)] scale-105"
                          : "border-white/10 hover:border-cyan-500/40 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={preset} alt={`Preset ${idx}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setEditAvatar("")}
                    className="h-11 px-3 shrink-0 rounded-xl border border-white/10 bg-slate-900/80 text-xs text-slate-400 hover:text-white"
                  >
                    Clear Photo
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-neon-primary flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{isSaving ? "Saving..." : "Save Profile"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 bg-slate-900/80 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Overall Curriculum Progress Bar */}
          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-slate-400 uppercase tracking-wider font-mono text-[10px]">
                <Activity className="h-3.5 w-3.5 text-blue-400" />
                Academy Syllabus Completion
              </span>
              <span className="text-blue-400 font-mono text-xs">{overallPercent}% Cleared ({completedCount} of {totalLessons} modules)</span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800/80 border border-white/[0.04]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-400 to-emerald-400 transition-all duration-700 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* MAIN WIDESCREEN DUAL-PANEL GRID                                      */}
        {/* ==================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: CHAPTERS & BADGES (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Certification Badges Trophy Display */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-6 backdrop-blur-xl shadow-lg space-y-5">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-400" />
                    Certification Badges & Field Honors
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Unlock official credentials by mastering every lesson and boss assessment in a chapter.
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-mono font-bold text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> {badges.length} of {CURRICULUM.length} Certified
                </span>
              </div>

              {/* Badge Tracks */}
              <div className="space-y-5">
                <DesktopBadgeTrack
                  tone="blue"
                  icon={<Sparkles className="h-4 w-4" />}
                  label="Track 01: Hardware & Circuit Foundations (Ch. 1 – 12)"
                  chapters={CURRICULUM.filter((c) => c.id <= 12)}
                  isChapterComplete={isChapterComplete}
                />

                <DesktopBadgeTrack
                  tone="cyan"
                  icon={<Rocket className="h-4 w-4" />}
                  label="Track 02: Kinematics & Robotics OS (Ch. 13 – 18)"
                  chapters={CURRICULUM.filter((c) => c.id >= 13)}
                  isChapterComplete={isChapterComplete}
                />
              </div>
            </div>

            {/* Chapter Mastery Matrix */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-6 backdrop-blur-xl shadow-lg">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Sliders className="h-5 w-5 text-blue-400" />
                    Curriculum Telemetry Matrix
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time status across all active curriculum modules.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {CURRICULUM.map((c) => {
                  const p = chapterProgress(c.id);
                  const isDone = p.done === p.total && p.total > 0;
                  return (
                    <div
                      key={c.id}
                      className="group relative rounded-xl border border-white/[0.06] bg-black/30 p-4 transition-all duration-200 hover:border-blue-500/30 hover:bg-[#121927]"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded border border-white/[0.08] bg-white/[0.02] px-1.5 py-0.5 font-mono text-[10px] font-bold text-blue-400">
                              Ch.{c.id < 10 ? `0${c.id}` : c.id}
                            </span>
                            {isDone && (
                              <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400">
                                <CheckCircle2 className="h-3 w-3" /> Cleared
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1.5 text-xs font-semibold text-white group-hover:text-blue-300 transition-colors">
                            {c.title}
                          </h3>
                        </div>
                        <span className="font-mono text-xs text-slate-500">
                          {p.done}/{p.total}
                        </span>
                      </div>

                      {/* Mini Progress Bar */}
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all duration-500 ease-out bg-blue-500"
                          style={{ width: `${p.percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: SKILLS TELEMETRY & RESUME CTA (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Quick Resume Active Training Card */}
            {nextLesson && (
              <div className="relative overflow-hidden rounded-2xl border border-blue-500/30 bg-[#0E1524] p-5 backdrop-blur-xl shadow-lg">
                <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-blue-400 uppercase tracking-wider">
                  <Zap className="h-3.5 w-3.5" />
                  Recommended Next Unit
                </div>
                <h3 className="mt-2 text-base font-bold text-white">
                  {nextLesson.lesson.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Chapter {nextLesson.chapter.id}: {nextLesson.chapter.title}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3">
                  <span className="flex items-center gap-1 text-xs font-mono font-bold text-blue-400">
                    <Gem className="h-3.5 w-3.5" /> +15 XP
                  </span>
                  <Link
                    to="/lesson/$lessonId"
                    params={{ lessonId: nextLesson.lesson.id }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    Launch <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* Robotics Skill Radar / Proficiency Specs */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-5 backdrop-blur-xl shadow-lg">
              <h3 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-2 border-b border-white/[0.08] pb-3 tracking-wider">
                <Cpu className="h-3.5 w-3.5 text-blue-400" />
                Technical Competency Index
              </h3>

              <div className="mt-4 space-y-3.5">
                <SkillMeter
                  title="Circuit Analysis & Ohm's Law"
                  level={Math.min(100, Math.round(overallPercent * 1.2))}
                  category="Hardware"
                />
                <SkillMeter
                  title="Microcontroller Firmware (C++)"
                  level={Math.min(100, Math.round(overallPercent * 0.9))}
                  category="Firmware"
                />
                <SkillMeter
                  title="PWM & Servo Kinematics"
                  level={Math.min(100, Math.round(overallPercent * 0.8))}
                  category="Actuation"
                />
                <SkillMeter
                  title="Sensor Telemetry (IMU & LiDAR)"
                  level={Math.min(100, Math.round(overallPercent * 0.7))}
                  category="Sensors"
                />
                <SkillMeter
                  title="ROS 2 Nodes & Communication"
                  level={Math.min(100, Math.round(overallPercent * 0.5))}
                  category="Robotics OS"
                />
              </div>
            </div>

            {/* Academy Field Honors */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-5 backdrop-blur-xl shadow-lg">
              <h3 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-2 border-b border-white/[0.08] pb-3 tracking-wider">
                <Award className="h-3.5 w-3.5 text-amber-400" />
                User Milestones
              </h3>

              <div className="mt-4 space-y-2.5">
                <AchievementItem
                  title="First Spark Connected"
                  desc="Completed your first circuit simulation"
                  unlocked={completedCount >= 1}
                />
                <AchievementItem
                  title="Telemetry Consistency"
                  desc="Maintained a 3-day active learning streak"
                  unlocked={streak >= 3}
                />
                <AchievementItem
                  title="Hardware Architect"
                  desc="Earned your first Chapter Boss certification badge"
                  unlocked={badges.length >= 1}
                />
                <AchievementItem
                  title="Robotics OS Pioneer"
                  desc="Mastered all foundation modules in Track 01"
                  unlocked={CURRICULUM.filter((c) => c.id <= 12).every((c) => isChapterComplete(c.id))}
                />
              </div>
            </div>

            {/* Quick Links */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-4 text-xs">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                Tactical Shortcuts
              </p>
              <div className="mt-2.5 flex flex-col gap-2">
                <Link
                  to="/roadmap"
                  className="flex items-center justify-between rounded-lg border border-cyan-500/20 bg-[#030610]/60 px-3 py-2 text-slate-300 hover:text-white hover:border-cyan-400/50 hover:bg-cyan-950/30 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Compass className="h-3.5 w-3.5 text-cyan-400" /> Interactive Roadmap
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                </Link>
                <Link
                  to="/playground"
                  className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2 text-slate-300 hover:text-white hover:border-blue-500/30 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Box className="h-3.5 w-3.5 text-blue-400" /> 3D Robotics Studio
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* LIVE TELEMETRY, STREAK CHALLENGES, WEEKLY LINE GRAPH & FEATURE PIE CHART */}
        <Suspense
          fallback={
            <div className="rounded-2xl border border-white/10 bg-[#0d1424]/70 p-6 text-xs font-mono text-slate-400">
              Loading live telemetry &amp; analytics...
            </div>
          }
        >
          <LazyUserTelemetrySection />
        </Suspense>

        {/* DANGER ZONE / CURRICULUM PROGRESS RESET */}
        <div className="rounded-2xl border border-rose-500/30 bg-[#140b12]/70 p-6 backdrop-blur-xl shadow-lg mt-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-rose-300 flex items-center gap-2 font-mono uppercase tracking-wider">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                Academy Progress Reset
              </h3>
              <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                Want to restart your engineering journey from scratch? This clears all completed modules, resets your Knowledge Gems and streak counter, and takes you back to Chapter 1, Lesson 1.1.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/60 hover:bg-rose-900/80 px-4 py-2.5 text-xs font-bold text-rose-300 hover:text-white shadow-[0_0_15px_rgba(244,63,94,0.2)] transition-all active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All Progress
            </button>
          </div>
        </div>
      </div>

      {/* RESET CONFIRMATION MODAL */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md rounded-2xl border border-rose-500/40 bg-[#0B0F19] p-6 shadow-[0_0_50px_rgba(244,63,94,0.3)] space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-400 grid place-items-center">
                <AlertTriangle className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white font-display">
                  Reset All Academy Progress?
                </h3>
                <p className="text-xs font-mono text-rose-400">
                  ACTION CANNOT BE REVERSED
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              This will wipe all completed lessons, reset your Knowledge Gems to 0, clear your active learning streak, and return your course progress back to <strong className="text-white">Chapter 1, Lesson 1.1</strong>.
            </p>

            <div className="rounded-xl border border-white/[0.08] bg-black/40 p-3 text-[11px] text-slate-400 font-mono space-y-1">
              <div className="flex justify-between">
                <span>Current Completed:</span>
                <span className="text-white font-bold">{completedCount} lessons</span>
              </div>
              <div className="flex justify-between">
                <span>Knowledge Gems:</span>
                <span className="text-white font-bold">{gems} XP</span>
              </div>
              <div className="flex justify-between">
                <span>Target Destination:</span>
                <span className="text-cyan-400 font-bold">Lesson 1.1 (Foundations)</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isResetting}
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2.5 rounded-xl border border-white/10 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isResetting}
                onClick={handleConfirmReset}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-500 bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white shadow-[0_0_15px_rgba(244,63,94,0.4)] transition active:scale-95"
              >
                <RotateCcw className={`h-3.5 w-3.5 ${isResetting ? "animate-spin" : ""}`} />
                <span>{isResetting ? "Resetting..." : "Confirm & Reset to Lesson 1.1"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function KpiTile({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  tone: "amber" | "blue" | "cyan" | "emerald";
}) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-black/40 p-3 backdrop-blur-md">
      <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <p className="mt-1 font-mono text-base sm:text-lg font-bold text-white">
        <AnimatedValue textValue={String(value)} />
      </p>
    </div>
  );
}

function SkillMeter({
  title,
  level,
  category,
}: {
  title: string;
  level: number;
  category: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <div>
          <span className="font-medium text-slate-200">{title}</span>
          <span className="ml-2 font-mono text-[10px] text-slate-500">({category})</span>
        </div>
        <span className="font-mono text-xs font-bold text-blue-400">
          {level}%
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-blue-500 transition-all duration-500 ease-out"
          style={{ width: `${level}%` }}
        />
      </div>
    </div>
  );
}

function AchievementItem({
  title,
  desc,
  unlocked,
}: {
  title: string;
  desc: string;
  unlocked: boolean;
}) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border p-2.5 transition-colors ${
        unlocked
          ? "border-emerald-500/30 bg-emerald-500/5 text-white"
          : "border-white/[0.04] bg-black/20 opacity-40 text-slate-500"
      }`}
    >
      <div
        className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border ${
          unlocked
            ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-400"
            : "border-slate-800 bg-slate-900 text-slate-600"
        }`}
      >
        {unlocked ? <Award className="h-3.5 w-3.5" /> : <Lock className="h-3 w-3" />}
      </div>
      <div>
        <p className="text-xs font-semibold">{title}</p>
        <p className="text-[10px] text-slate-400 mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

function DesktopBadgeTrack({
  tone,
  icon,
  label,
  chapters,
  isChapterComplete,
}: {
  tone: "blue" | "cyan";
  icon: React.ReactNode;
  label: string;
  chapters: typeof CURRICULUM;
  isChapterComplete: (id: number) => boolean;
}) {
  const earnedCount = chapters.filter((c) => isChapterComplete(c.id)).length;

  return (
    <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
      <div className="mb-3.5 flex items-center justify-between">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
          <span className="grid h-5 w-5 place-items-center rounded border border-blue-500/30 bg-blue-500/10 text-blue-400">
            {icon}
          </span>
          {label}
        </p>
        <span className="font-mono text-xs font-bold text-slate-400">
          {earnedCount} / {chapters.length} Certified
        </span>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
        {chapters.map((c) => {
          const earned = isChapterComplete(c.id);
          return (
            <div key={c.id} className="group relative flex flex-col items-center text-center">
              <div
                className={`grid h-12 w-12 place-items-center rounded-xl border transition-all duration-200 ${
                  earned
                    ? "border-amber-400/50 bg-amber-500/10 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.2)] hover:border-amber-400 hover:shadow-[0_0_18px_rgba(245,158,11,0.35)]"
                    : "border-white/[0.06] bg-black/20 text-slate-600 opacity-60"
                }`}
                title={earned ? `Chapter ${c.id}: ${c.title} (Credential Earned!)` : `Chapter ${c.id}: ${c.title} (Locked)`}
              >
                {earned ? (
                  <Award className="h-6 w-6 text-amber-400" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
              </div>
              <span className="mt-1 font-mono text-[10px] font-semibold text-slate-400 group-hover:text-white transition-colors">
                Ch.{c.id}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AnimatedValue({ textValue }: { textValue: string }) {
  const match = textValue.match(/^(\d+)(\/(\d+))?$/);
  const targetNum = match ? parseInt(match[1], 10) : parseInt(textValue, 10);
  const suffix = match && match[2] ? match[2] : "";
  const isNumber = !isNaN(targetNum);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isNumber) return;
    const duration = 600;
    const steps = Math.min(targetNum, 25);
    const stepTime = duration / Math.max(steps, 1);
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      setDisplay(Math.round(targetNum * progress));
      if (step >= steps) {
        clearInterval(timer);
        setDisplay(targetNum);
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [targetNum, isNumber]);

  return <span>{isNumber ? `${display}${suffix}` : textValue}</span>;
}
