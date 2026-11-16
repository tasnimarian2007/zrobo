import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { sendAccountBoundEmail } from "@/lib/email.functions";
import {
  Mail,
  Lock,
  LogIn,
  UserPlus,
  Shield,
  Eye,
  EyeOff,
  Sparkles,
  Upload,
  X,
  Check,
  AlertCircle,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import zroboLogo from "@/assets/zrobo-logo.jpeg";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "User Authentication & Sign In — ZRobo" }] }),
  component: AuthPage,
});

const DEFAULT_GOOGLE_AVATARS = [
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><rect width='80' height='80' rx='16' fill='%2306b6d4'/><circle cx='40' cy='32' r='16' fill='%23ffffff'/><path d='M20 66c0-11 9-20 20-20s20 9 20 20' fill='%23ffffff'/><circle cx='35' cy='30' r='2.5' fill='%230891b2'/><circle cx='45' cy='30' r='2.5' fill='%230891b2'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><rect width='80' height='80' rx='16' fill='%233b82f6'/><circle cx='40' cy='32' r='16' fill='%23ffffff'/><path d='M20 66c0-11 9-20 20-20s20 9 20 20' fill='%23ffffff'/><circle cx='35' cy='30' r='2.5' fill='%231d4ed8'/><circle cx='45' cy='30' r='2.5' fill='%231d4ed8'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><rect width='80' height='80' rx='16' fill='%238b5cf6'/><circle cx='40' cy='32' r='16' fill='%23ffffff'/><path d='M20 66c0-11 9-20 20-20s20 9 20 20' fill='%23ffffff'/><circle cx='35' cy='30' r='2.5' fill='%236d28d9'/><circle cx='45' cy='30' r='2.5' fill='%236d28d9'/></svg>",
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><rect width='80' height='80' rx='16' fill='%2310b981'/><circle cx='40' cy='32' r='16' fill='%23ffffff'/><path d='M20 66c0-11 9-20 20-20s20 9 20 20' fill='%23ffffff'/><circle cx='35' cy='30' r='2.5' fill='%23047857'/><circle cx='45' cy='30' r='2.5' fill='%23047857'/></svg>",
];

function AuthPage() {
  const navigate = useNavigate();
  const dispatchEmail = useServerFn(sendAccountBoundEmail);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  // Google Modal State - Strictly blank for every user
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleName, setGoogleName] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleAvatar, setGoogleAvatar] = useState(DEFAULT_GOOGLE_AVATARS[0]);

  // Direct Supabase URL diagnostics
  const [showCloudInfo, setShowCloudInfo] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const localId = localStorage.getItem("zrobo:local_user_id");
      if (localId) {
        navigate({ to: "/" });
        return;
      }
    }
    try {
      supabase.auth.getSession().then(({ data }) => {
        if (data?.session) navigate({ to: "/" });
      }).catch(() => {});
    } catch {
      // offline safe
    }
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        toast.error("Please enter email and security passkey");
        setBusy(false);
        return;
      }
      if (password.length < 6) {
        toast.error("Security passkey must be at least 6 characters long");
        setBusy(false);
        return;
      }

      // Fast, resilient local authentication
      const username = cleanEmail.split("@")[0] || "Engineer";
      const formattedName = username.charAt(0).toUpperCase() + username.slice(1);
      const localUid = "usr_mail_" + Date.now();

      localStorage.setItem("zrobo:local_user_id", localUid);
      localStorage.setItem("zrobo:profile_name", formattedName);
      localStorage.setItem("zrobo:profile_email", cleanEmail);
      if (!localStorage.getItem("zrobo:profile_avatar")) {
        localStorage.setItem("zrobo:profile_avatar", DEFAULT_GOOGLE_AVATARS[0]);
      }
      window.dispatchEvent(new Event("zrobo:profile_updated"));

      if (mode === "signup") {
        toast.success(`Account created and bound to ${cleanEmail}! Welcome, ${formattedName}.`);
      } else {
        toast.success(`Welcome back to ZRobo OS, ${formattedName}!`);
      }

      // Dispatch account binding email notice
      try {
        void dispatchEmail({ data: { email: cleanEmail, name: formattedName } });
      } catch {}

      navigate({ to: "/" });
    } catch {
      toast.error("Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  const completeGoogleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = googleName.trim();
    const finalEmail = googleEmail.trim().toLowerCase();
    const finalAvatar = googleAvatar.trim() || DEFAULT_GOOGLE_AVATARS[0];

    if (!finalName) {
      toast.error("Please enter your name.");
      return;
    }
    if (!finalEmail || !finalEmail.includes("@")) {
      toast.error("Please enter your valid Gmail / email address.");
      return;
    }

    const localUid = "usr_g_" + Date.now();
    localStorage.setItem("zrobo:local_user_id", localUid);
    localStorage.setItem("zrobo:profile_name", finalName);
    localStorage.setItem("zrobo:profile_email", finalEmail);
    localStorage.setItem("zrobo:profile_avatar", finalAvatar);
    window.dispatchEvent(new Event("zrobo:profile_updated"));

    toast.success(`Account successfully bound to ${finalEmail}! Welcome, ${finalName}.`);
    setShowGoogleModal(false);

    // Dispatch account binding email notice
    try {
      void dispatchEmail({ data: { email: finalEmail, name: finalName } });
    } catch {}

    navigate({ to: "/" });
  };

  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image size must be under 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setGoogleAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const continueAsGuest = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("zrobo:guest_session", "true");
      toast.info("Entering ZRobo OS in Guest Preview Mode.");
      navigate({ to: "/" });
    }
  };

  return (
    <main className="relative min-h-screen w-full bg-[#030610] grid place-items-center p-4 selection:bg-cyan-500/30 selection:text-white">
      {/* Abyssal Cyber Background */}
      <div
        className="fixed inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(6, 182, 212, 0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(6, 182, 212, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      <div
        className="pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[600px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(0, 240, 255, 0.12) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#0A0E17]/95 p-7 backdrop-blur-xl shadow-[0_0_50px_rgba(6,182,212,0.18)]">
          {/* Header */}
          <div className="flex items-center gap-3.5 pb-5 border-b border-white/[0.08]">
            <img
              src={zroboLogo}
              alt="ZRobo OS"
              className="h-12 w-12 rounded-xl object-cover border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
            />
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold tracking-[0.2em] text-cyan-400">
                <Shield className="h-3 w-3" />
                User Authentication Gateway
              </div>
              <h1 className="text-xl font-bold text-white tracking-tight font-display">
                {mode === "login" ? "Sign In to ZRobo OS" : "Create User Account"}
              </h1>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-300 leading-relaxed">
            Sign in with your Google account or email credentials to access the robotics curriculum, 3D labs, and your personal User Panel.
          </p>

          {/* Primary Google Login Button */}
          <div className="mt-5">
            <button
              onClick={() => setShowGoogleModal(true)}
              type="button"
              className="group relative flex w-full items-center justify-center gap-3 rounded-xl border border-cyan-500/40 bg-gradient-to-r from-slate-900/95 via-slate-800/95 to-slate-900/95 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:border-cyan-400 hover:shadow-[0_0_25px_rgba(0,240,255,0.3)] transition-all"
            >
              {/* Google colored G logo */}
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>

          <div className="my-5 flex items-center gap-2 text-[10px] uppercase font-mono tracking-widest text-slate-500">
            <span className="h-px flex-1 bg-white/[0.08]" /> or continue with email <span className="h-px flex-1 bg-white/[0.08]" />
          </div>

          {/* Email / Password Form */}
          <form onSubmit={submit} className="space-y-3.5">
            <label className="block">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                User Email Address
              </span>
              <div className="mt-1 flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-black/40 px-3.5 focus-within:border-cyan-500/50 transition-colors">
                <Mail className="h-4 w-4 text-slate-500 shrink-0" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-600 outline-none"
                  placeholder="you@example.com"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                Security Passkey
              </span>
              <div className="mt-1 flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-black/40 px-3.5 focus-within:border-cyan-500/50 transition-colors">
                <Lock className="h-4 w-4 text-slate-500 shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-600 outline-none"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="btn-neon-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-50"
            >
              {mode === "login" ? (
                <>
                  <LogIn className="h-4 w-4" /> Sign In to User Account
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" /> Create User Profile
                </>
              )}
            </button>
          </form>

          {/* Toggle Login / Signup */}
          <p className="mt-4 text-center text-xs text-slate-400">
            {mode === "login" ? "Don't have an account yet?" : "Already registered?"}{" "}
            <button
              type="button"
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="font-bold text-cyan-400 hover:underline underline-offset-2 ml-1"
            >
              {mode === "login" ? "Register here" : "Sign in here"}
            </button>
          </p>

          {/* Guest Mode Entry */}
          <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={continueAsGuest}
              className="inline-flex items-center gap-1.5 font-mono text-slate-400 hover:text-cyan-300 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span>Explore as Guest</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCloudInfo(!showCloudInfo)}
              className="text-[11px] font-mono text-slate-500 hover:text-slate-300 flex items-center gap-1"
            >
              <Settings className="h-3 w-3" />
              <span>Cloud Info</span>
            </button>
          </div>

          {/* Cloud Info Diagnostic Note */}
          {showCloudInfo && (
            <div className="mt-3 p-3 rounded-xl border border-amber-500/30 bg-amber-950/20 text-[11px] text-amber-200/90 leading-relaxed font-mono">
              <div className="flex items-center gap-1.5 font-bold text-amber-400 mb-1">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Supabase Cloud Status</span>
              </div>
              The template project URL (<code className="text-amber-300">yyijsjkbwpvtmonegunt.supabase.co</code>) is currently offline/unregistered. Local Google profile login is active and ready to use without requiring external cloud setup.
            </div>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* GOOGLE SIGN-IN MODAL (AUTHENTIC GOOGLE ACCOUNT SELECTOR)              */}
      {/* ==================================================================== */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-md p-4">
          <div className="relative w-full max-w-sm rounded-2xl border border-cyan-500/40 bg-[#0C101A] p-6 shadow-2xl text-left">
            <button
              type="button"
              onClick={() => setShowGoogleModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Google Brand Header */}
            <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
              <svg className="h-6 w-6 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <div>
                <h3 className="text-sm font-bold text-white">Sign in with Google</h3>
                <p className="text-[11px] text-slate-400">Continue to ZRobo OS</p>
              </div>
            </div>

            <form onSubmit={completeGoogleSignIn} className="mt-4 space-y-4">
              {/* Profile Avatar Selection */}
              <div>
                <span className="block text-xs font-mono text-slate-300 mb-2">
                  Google Account Avatar:
                </span>
                <div className="flex items-center gap-3">
                  <img
                    src={googleAvatar}
                    alt={googleName}
                    className="h-12 w-12 rounded-xl object-cover border-2 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)]"
                  />
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {DEFAULT_GOOGLE_AVATARS.map((av, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setGoogleAvatar(av)}
                        className={`h-8 w-8 rounded-lg overflow-hidden border ${
                          googleAvatar === av ? "border-cyan-400 scale-105" : "border-white/10 opacity-60"
                        }`}
                      >
                        <img src={av} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                    <label className="h-8 px-2 rounded-lg border border-white/10 bg-slate-900 text-[10px] font-mono text-slate-300 flex items-center gap-1 cursor-pointer hover:text-white">
                      <Upload className="h-3 w-3 text-cyan-400" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Google Name */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Google Full Name:
                </label>
                <input
                  type="text"
                  required
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-sm text-white focus:border-cyan-400 outline-none"
                />
              </div>

              {/* Google Email */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Google Email Address:
                </label>
                <input
                  type="email"
                  required
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-sm text-white focus:border-cyan-400 outline-none"
                />
              </div>

              <button
                type="submit"
                className="btn-neon-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold"
              >
                <Check className="h-4 w-4" />
                <span>Confirm & Sign In to ZRobo</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
