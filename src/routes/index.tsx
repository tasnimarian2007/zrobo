import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import { AITutorFab } from "@/components/zrobo/AITutorFab";
import { CircularCarousel, type CarouselItem } from "@/components/zrobo/CircularCarousel";
import { AnimatedTypingMotion } from "@/components/zrobo/AnimatedTypingMotion";
import { useProgress } from "@/lib/progress";
import { useZRoboTheme } from "@/lib/theme";
import { CURRICULUM, type Chapter } from "@/data/curriculum";
import { supabase } from "@/integrations/supabase/client";
import roverTankImg from "@/assets/carousel/rover-tank.jpg";
import esp32BoardImg from "@/assets/carousel/esp32-board.jpg";
import servoGearsImg from "@/assets/carousel/servo-gears.jpg";
import robotGripperImg from "@/assets/carousel/robot-gripper.jpg";
import ultrasonicImg from "@/assets/carousel/ultrasonic-sensors.jpg";
import electronicsKitImg from "@/assets/carousel/electronics-kit.jpg";
import quadrupedDogImg from "@/assets/carousel/quadruped-dog.jpg";
import bldcDroneImg from "@/assets/carousel/bldc-drone-kit.jpg";
import humanoidRobotImg from "@/assets/carousel/humanoid-robot.jpg";
import aiCompanionImg from "@/assets/carousel/ai-companion.jpg";
import {
  ArrowRight,
  Cpu,
  Bot,
  Workflow,
  Box,
  Compass,
  Play,
  Sparkles,
  Layers,
  Activity,
  AlertTriangle,
  BookOpen,
  GraduationCap,
  Code2,
  Trophy,
  TrendingUp,
  Star,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZRobo OS — Spatial Robotics & Hardware Engineering Simulation" },
      {
        name: "description",
        content:
          "Master robotics, embedded hardware, power electronics, and autonomous systems with 3D digital twins and AI guidance.",
      },
    ],
  }),
  component: HomePage,
});

const TESTIMONIALS = [
  {
    name: "Bhaskor Sarker",
    initials: "BS",
    color: "bg-blue-600",
    quote: "The website seems good. Loved the contents!",
  },
  {
    name: "Zarif",
    initials: "ZR",
    color: "bg-indigo-600",
    quote: "The website is awesome. Good thing, I was just searching for something like this!",
    featured: true,
  },
  {
    name: "Nasif",
    initials: "NS",
    color: "bg-cyan-600",
    quote: "Loved the study tracker, progress visualizing. Quizzes were awesome too.",
  },
  {
    name: "Tasnim Arian",
    initials: "TA",
    color: "bg-emerald-600",
    quote: "Testing Ohm's Law and PWM motors in the Circuit Lab saved me from burning real hardware!",
  },
];

const HERO_CAROUSEL_ITEMS: CarouselItem[] = [
  { src: roverTankImg, alt: "Tracked Ultrasonic Rover Tank", title: "Ultrasonic Rover", subtitle: "Autonomous Chassis" },
  { src: esp32BoardImg, alt: "ESP32-WROOM-32 Microcontroller", title: "ESP32-WROOM-32", subtitle: "Wi-Fi & BLE Core" },
  { src: servoGearsImg, alt: "Metal-Gear Servo Internals", title: "High-Torque Servo", subtitle: "Precision Gearbox" },
  { src: robotGripperImg, alt: "Dual-Gripper Robotic Arm", title: "Robotic End-Effector", subtitle: "Dual Gripper" },
  { src: ultrasonicImg, alt: "HC-SR04 Ultrasonic & ToF Sensors", title: "Distance Sensors", subtitle: "Sonar & ToF" },
  { src: electronicsKitImg, alt: "Breadboard, Resistors, LEDs & Jumpers", title: "Electronics Kit", subtitle: "Circuit Prototyping" },
  { src: quadrupedDogImg, alt: "Quadruped Robot Dog", title: "Quadruped Bot", subtitle: "Legged Kinematics" },
  { src: bldcDroneImg, alt: "Brushless Motor, ESC & Flight Controller", title: "BLDC & Flight Stack", subtitle: "Aerial Propulsion" },
  { src: humanoidRobotImg, alt: "Humanoid Bipedal Robot", title: "Bipedal Humanoid", subtitle: "Multi-DOF Actuation" },
  { src: aiCompanionImg, alt: "Desktop AI Companion Robot", title: "AI Companion Bot", subtitle: "Interactive Robotics" },
];

function HomePage() {
  const { currentChapter, chapterProgress, isCompleted } = useProgress();
  const chapter: Chapter =
    CURRICULUM.find((c) => c.id === currentChapter) ?? CURRICULUM[0];
  const { done, total, percent } = chapterProgress(chapter.id);
  const activeLesson =
    chapter.lessons.find((l) => !isCompleted(l.id)) ?? chapter.lessons[0];

  // Shared Light/Dark Mode across Home, Roadmap, and Curriculum
  const { isLight, toggleTheme } = useZRoboTheme();
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const [profileName, setProfileName] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("zrobo:profile_name") || "Cadet";
    }
    return "Cadet";
  });

  useEffect(() => {
    const syncName = () => {
      if (typeof window !== "undefined") {
        setProfileName(localStorage.getItem("zrobo:profile_name") || "Cadet");
      }
    };
    window.addEventListener("zrobo:profile_updated", syncName);
    window.addEventListener("storage", syncName);

    try {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          const gName = user.user_metadata?.full_name || user.user_metadata?.name;
          if (gName && !localStorage.getItem("zrobo:profile_name")) {
            setProfileName(gName);
            localStorage.setItem("zrobo:profile_name", gName);
          }
        }
      }).catch(() => { });
    } catch {
      // offline safe
    }

    return () => {
      window.removeEventListener("zrobo:profile_updated", syncName);
      window.removeEventListener("storage", syncName);
    };
  }, []);

  const visibleTestimonials = [
    TESTIMONIALS[testimonialIdx % TESTIMONIALS.length],
    TESTIMONIALS[(testimonialIdx + 1) % TESTIMONIALS.length],
    TESTIMONIALS[(testimonialIdx + 2) % TESTIMONIALS.length],
  ];

  return (
    <AppShell
      activeTab="home"
      lightTheme={isLight}
      onToggleTheme={toggleTheme}
    >
      <div className="space-y-14 lg:space-y-20 pb-8">
        {/* ════════════════════════════════════════════════════════════
            SECTION A: SPLIT HERO SECTION (REFERENCE DESIGN)
           ════════════════════════════════════════════════════════════ */}
        <section className="max-w-7xl mx-auto pt-4 lg:pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] items-center gap-10 lg:gap-8">
            {/* Left Column: Typography & CTAs */}
            <div className="space-y-6 text-left">
              {/* Top Pill Badges */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${isLight
                    ? "border-slate-200 bg-white text-slate-700 shadow-sm"
                    : "border-cyan-500/30 bg-cyan-950/40 text-cyan-300"
                    }`}
                >
                  <Bot className={`h-3.5 w-3.5 ${isLight ? "text-blue-600" : "text-cyan-400"}`} />
                  <span>Learn • Build • Innovate</span>
                </div>

                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-mono font-bold ${isLight
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-cyan-400/40 bg-cyan-950/80 text-cyan-300"
                    }`}
                >
                  <Sparkles className={`h-3.5 w-3.5 ${isLight ? "text-blue-600" : "text-cyan-400"}`} />
                  <span>WELCOME, {profileName.toUpperCase()}</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
              </div>

              {/* Bold Display Headline */}
              <h1
                className={`text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.08] font-display ${isLight ? "text-[#0B132B]" : "text-white"
                  }`}
              >
                <span className="block tracking-tight">ZROBO</span>
                <AnimatedTypingMotion isLight={isLight} />
              </h1>

              {/* Subtitle */}
              <p
                className={`text-base sm:text-lg max-w-xl leading-relaxed ${isLight ? "text-slate-600" : "text-slate-300"
                  }`}
              >
                Explore robotics, master engineering concepts, and turn your ideas into reality. Learn embedded systems, electronics, 3D digital twins, and AI-guided circuits.
              </p>

              {/* Primary & Secondary Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/roadmap"
                  className={
                    isLight
                      ? "inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-7 py-3.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(37,99,235,0.35)] hover:shadow-[0_12px_28px_rgba(37,99,235,0.45)] hover:-translate-y-0.5 transition-all"
                      : "btn-neon-primary flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-[#030610]"
                  }
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Start Learning</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/path"
                  className={`inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-semibold transition-all ${isLight
                    ? "border-slate-300 bg-white text-slate-800 hover:border-blue-400 hover:text-blue-600 shadow-sm"
                    : "border-cyan-500/30 bg-slate-900/80 text-cyan-300 hover:border-cyan-400 hover:text-white"
                    }`}
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Explore Courses</span>
                </Link>
              </div>

              {/* Direct Lab & AI Tutor Shortcut Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Link
                  to="/lab"
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${isLight
                    ? "border-slate-200 bg-white/90 text-slate-700 hover:border-blue-300 hover:text-blue-600 shadow-sm"
                    : "border-cyan-500/30 bg-slate-900/70 text-cyan-300 hover:border-cyan-400"
                    }`}
                >
                  <Cpu className={`h-3.5 w-3.5 ${isLight ? "text-blue-600" : "text-cyan-400"}`} />
                  <span>Virtual Circuit Lab</span>
                </Link>

                <Link
                  to="/playground"
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${isLight
                    ? "border-slate-200 bg-white/90 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 shadow-sm"
                    : "border-violet-500/30 bg-slate-900/70 text-violet-300 hover:border-violet-400"
                    }`}
                >
                  <Box className={`h-3.5 w-3.5 ${isLight ? "text-indigo-600" : "text-violet-400"}`} />
                  <span>3D Hardware Studio</span>
                </Link>

                <Link
                  to="/tutor"
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${isLight
                    ? "border-slate-200 bg-white/90 text-slate-700 hover:border-emerald-300 hover:text-emerald-600 shadow-sm"
                    : "border-emerald-500/30 bg-slate-900/70 text-emerald-300 hover:border-emerald-400"
                    }`}
                >
                  <Bot className={`h-3.5 w-3.5 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                  <span>Ask AI Neural Tutor</span>
                </Link>
              </div>

              {/* Quick-Jump Topic Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[
                  { label: "Smart BMS & Power", to: "/lesson/17.1" },
                  { label: "CAN Bus Architecture", to: "/lesson/16.3" },
                  { label: "3D CAD Hardware Twins", to: "/playground" },
                  { label: "Virtual Circuit Bench", to: "/lab" },
                  { label: "Slicing & Structural FEA", to: "/lesson/18.2" },
                ].map((pill) => (
                  <Link
                    key={pill.label}
                    to={pill.to}
                    className={`rounded-full border px-3 py-1 text-[11px] font-mono transition-all ${isLight
                      ? "border-slate-200/90 bg-slate-100/70 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      : "border-white/10 bg-slate-900/60 text-slate-400 hover:border-cyan-500/40 hover:text-cyan-300"
                      }`}
                  >
                    # {pill.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Column: Interactive 3D Circular Robotics Gallery */}
            <div className="relative flex items-center justify-center w-full">
              {/* Soft Radial Backdrop Glow */}
              <div
                className={`pointer-events-none absolute h-[320px] w-[320px] sm:h-[420px] sm:w-[420px] rounded-full transition-all duration-500 ${isLight
                  ? "bg-gradient-to-tr from-blue-500/15 via-blue-400/10 to-cyan-300/15 blur-xl"
                  : "bg-gradient-to-tr from-cyan-500/20 via-blue-500/10 to-violet-500/20 blur-2xl"
                  }`}
              />
              <div className="relative z-10 w-full h-[420px] sm:h-[500px] lg:h-[540px]">
                <CircularCarousel
                  items={HERO_CAROUSEL_ITEMS}
                  preset="cylinder"
                  intro="rise"
                  cardWidth={220}
                  aspectRatio={1}
                  speed={14}
                  captions={false}
                  gap={25}
                  tilt={-5}
                  curve={1}
                  perspective={2500}
                  autoplay="drift"
                  interval={3}
                  direction="left"
                  momentum={0.6}
                  snap
                  pauseOnHover
                  focusOnClick
                  draggable
                  parallax={0.3}
                  stretch={0.5}
                  fadeColor={isLight ? "#F5F8FF" : "#030610"}
                  depthFade={0.55}
                  innerShade={0.6}
                  cornerRadius={12}
                />
              </div>
            </div>
          </div>

          {/* ── 4-COLUMN FLOATING FEATURE BAR (EXACT REFERENCE STRIP) ── */}
          <div
            className={`mt-10 rounded-2xl border p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 transition-all ${isLight
              ? "border-slate-200/90 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.06)]"
              : "border-white/10 bg-[#070D1A]/90 shadow-[0_0_30px_rgba(6,182,212,0.12)]"
              }`}
          >
            {[
              {
                icon: GraduationCap,
                title: "Interactive Courses",
                sub: "Learn at your own pace",
                to: "/path",
              },
              {
                icon: Code2,
                title: "Hands-on Projects",
                sub: "Build & simulate real circuits",
                to: "/lab",
              },
              {
                icon: Trophy,
                title: "Quizzes & Challenges",
                sub: "Test your knowledge",
                to: "/roadmap",
              },
              {
                icon: TrendingUp,
                title: "Track Progress",
                sub: "See your growth & XP",
                to: "/me",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.to}
                  className={`group flex items-center gap-3.5 rounded-xl p-2 transition-all ${isLight ? "hover:bg-blue-50/70" : "hover:bg-white/[0.04]"
                    }`}
                >
                  <div
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-transform group-hover:scale-105 ${isLight
                      ? "bg-blue-50 text-blue-600 border border-blue-100"
                      : "bg-cyan-950/70 text-cyan-400 border border-cyan-500/30"
                      }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3
                      className={`text-sm font-bold ${isLight ? "text-slate-900 group-hover:text-blue-600" : "text-white group-hover:text-cyan-300"
                        }`}
                    >
                      {item.title}
                    </h3>
                    <p className={`text-xs ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                      {item.sub}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════
            SECTION B: TESTIMONIALS CAROUSEL ("WHAT OUR LEARNERS SAY")
           ════════════════════════════════════════════════════════════ */}
        <section className="max-w-7xl mx-auto">
          <div
            className={`rounded-3xl border p-6 sm:p-8 transition-all ${isLight
              ? "border-slate-200/90 bg-white/95 shadow-[0_14px_45px_rgba(15,23,42,0.05)]"
              : "border-white/10 bg-[#060B19]/90"
              }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] items-center gap-6 lg:gap-8">
              {/* Left Heading */}
              <div className="space-y-2">
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${isLight ? "text-blue-600" : "text-cyan-400"
                    }`}
                >
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span>What Our Learners Say</span>
                </div>
                <h2
                  className={`text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight font-display ${isLight ? "text-slate-900" : "text-white"
                    }`}
                >
                  Built for{" "}
                  <span className={isLight ? "text-blue-600" : "text-cyan-400"}>
                    Robotics
                  </span>{" "}
                  Builders & Students
                </h2>
                <p className={`text-xs ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                  Feedback from learners exploring ZRobo simulations, circuits, and quizzes.
                </p>
              </div>

              {/* Right Carousel */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonialIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                    }
                    aria-label="Previous testimonial"
                    className={`hidden sm:grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all ${isLight
                      ? "border-slate-200 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-600 shadow-sm"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:border-cyan-400"
                      }`}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                    {visibleTestimonials.map((t, idx) => (
                      <div
                        key={`${t.name}-${idx}`}
                        className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${isLight
                          ? idx === 1
                            ? "border-blue-300 bg-blue-50/40 shadow-[0_8px_24px_rgba(37,99,235,0.08)]"
                            : "border-slate-200/80 bg-white hover:border-blue-200"
                          : idx === 1
                            ? "border-cyan-400/50 bg-cyan-950/20"
                            : "border-white/10 bg-slate-900/60"
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`h-9 w-9 shrink-0 rounded-full ${t.color} text-white grid place-items-center text-xs font-bold`}
                          >
                            {t.initials}
                          </div>
                          <p
                            className={`text-xs leading-relaxed ${isLight ? "text-slate-600" : "text-slate-300"
                              }`}
                          >
                            "{t.quote}"
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 pl-12 text-xs font-semibold">
                          <span className={isLight ? "text-slate-800" : "text-white"}>
                            ~ {t.name}
                          </span>
                          <BadgeCheck
                            className={`h-3.5 w-3.5 ${isLight ? "text-blue-500" : "text-cyan-400"
                              }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length)}
                    aria-label="Next testimonial"
                    className={`hidden sm:grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all ${isLight
                      ? "border-slate-200 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-600 shadow-sm"
                      : "border-white/10 bg-slate-900 text-slate-300 hover:border-cyan-400"
                      }`}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Pagination Dots */}
                <div className="flex items-center justify-center gap-1.5">
                  {TESTIMONIALS.map((t, i) => (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => setTestimonialIdx(i)}
                      aria-label={`Show testimonial ${i + 1}`}
                      className={`h-2 rounded-full transition-all ${testimonialIdx === i
                        ? isLight
                          ? "w-5 bg-blue-600"
                          : "w-5 bg-cyan-400"
                        : isLight
                          ? "w-2 bg-slate-300"
                          : "w-2 bg-slate-700"
                        }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════
            SECTION C: "THE 4 CONNECTED MASTERY STAGES"
           ════════════════════════════════════════════════════════════ */}
        <section className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span
              className={`text-xs font-mono uppercase tracking-[0.22em] font-bold ${isLight ? "text-blue-600" : "text-cyan-400"
                }`}
            >
              END-TO-END ARCHITECTURE
            </span>
            <h2
              className={`text-3xl sm:text-4xl font-bold tracking-tight font-display ${isLight ? "text-slate-900" : "text-white"
                }`}
            >
              The 4 Connected Mastery Stages
            </h2>
            <p className={`text-sm ${isLight ? "text-slate-600" : "text-slate-400"}`}>
              From theoretical circuit laws to interactive 3D hardware inspection, live simulation, and AI-guided debugging.
            </p>
          </div>

          {/* 4-Card Responsive Grid */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Stage 1: Curriculum Node Matrix */}
            <div
              className={`rounded-2xl p-6 flex flex-col justify-between group border transition-all ${isLight
                ? "bg-white border-slate-200/90 shadow-sm hover:border-blue-300 hover:shadow-[0_12px_30px_rgba(37,99,235,0.1)]"
                : "glass-card-cyan"
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${isLight
                      ? "text-blue-700 bg-blue-50 border-blue-200"
                      : "text-cyan-400 bg-cyan-950/70 border-cyan-500/30"
                      }`}
                  >
                    STAGE 01 · CURRICULUM
                  </span>
                  <div
                    className={`h-8 w-8 grid place-items-center rounded-lg border group-hover:scale-110 transition-transform ${isLight
                      ? "bg-blue-50 border-blue-200 text-blue-600"
                      : "bg-cyan-950/60 border-cyan-500/40 text-cyan-300"
                      }`}
                  >
                    <Workflow className="h-4 w-4" />
                  </div>
                </div>
                <h3
                  className={`text-lg font-bold font-display mb-2 transition-colors ${isLight ? "text-slate-900 group-hover:text-blue-600" : "text-white group-hover:text-cyan-300"
                    }`}
                >
                  1. Interactive Node Matrix
                </h3>
                <p className={`text-xs leading-relaxed ${isLight ? "text-slate-600" : "text-slate-300"}`}>
                  Progress through 22 structured engineering chapters covering electronics, microcontrollers, sensors, and autonomous kinematics.
                </p>
              </div>
              <Link
                to="/roadmap"
                className={`mt-6 inline-flex items-center gap-1.5 text-xs font-bold pt-3 border-t ${isLight
                  ? "text-blue-600 hover:text-blue-700 border-slate-100"
                  : "text-cyan-400 hover:text-cyan-300 border-white/[0.08]"
                  }`}
              >
                <span>Explore Roadmap</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Stage 2: 3D Hardware Digital Twins */}
            <div
              className={`rounded-2xl p-6 flex flex-col justify-between group border transition-all ${isLight
                ? "bg-white border-slate-200/90 shadow-sm hover:border-violet-300 hover:shadow-[0_12px_30px_rgba(139,92,246,0.1)]"
                : "glass-card-violet"
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${isLight
                      ? "text-violet-700 bg-violet-50 border-violet-200"
                      : "text-violet-400 bg-violet-950/70 border-violet-500/30"
                      }`}
                  >
                    STAGE 02 · SPATIAL CAD
                  </span>
                  <div
                    className={`h-8 w-8 grid place-items-center rounded-lg border group-hover:scale-110 transition-transform ${isLight
                      ? "bg-violet-50 border-violet-200 text-violet-600"
                      : "bg-violet-950/60 border-violet-500/40 text-violet-300"
                      }`}
                  >
                    <Box className="h-4 w-4" />
                  </div>
                </div>
                <h3
                  className={`text-lg font-bold font-display mb-2 transition-colors ${isLight ? "text-slate-900 group-hover:text-violet-600" : "text-white group-hover:text-violet-300"
                    }`}
                >
                  2. 3D Hardware Digital Twins
                </h3>
                <p className={`text-xs leading-relaxed ${isLight ? "text-slate-600" : "text-slate-300"}`}>
                  Inspect interactive GLTF models of Arduino, ESP32, and custom PCBs with 360° orbital controls and pinout telemetry.
                </p>
              </div>
              <Link
                to="/playground"
                className={`mt-6 inline-flex items-center gap-1.5 text-xs font-bold pt-3 border-t ${isLight
                  ? "text-violet-600 hover:text-violet-700 border-slate-100"
                  : "text-violet-400 hover:text-violet-300 border-white/[0.08]"
                  }`}
              >
                <span>Launch 3D Studio</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Stage 3: Virtual Circuit Workbench */}
            <div
              className={`rounded-2xl p-6 flex flex-col justify-between group border transition-all ${isLight
                ? "bg-white border-slate-200/90 shadow-sm hover:border-rose-300 hover:shadow-[0_12px_30px_rgba(244,63,94,0.1)]"
                : "glass-card-rose"
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${isLight
                      ? "text-rose-700 bg-rose-50 border-rose-200"
                      : "text-rose-400 bg-rose-950/70 border-rose-500/30"
                      }`}
                  >
                    STAGE 03 · SIMULATION
                  </span>
                  <div
                    className={`h-8 w-8 grid place-items-center rounded-lg border group-hover:scale-110 transition-transform ${isLight
                      ? "bg-rose-50 border-rose-200 text-rose-600"
                      : "bg-rose-950/60 border-rose-500/40 text-rose-300"
                      }`}
                  >
                    <Cpu className="h-4 w-4" />
                  </div>
                </div>
                <h3
                  className={`text-lg font-bold font-display mb-2 transition-colors ${isLight ? "text-slate-900 group-hover:text-rose-600" : "text-white group-hover:text-rose-300"
                    }`}
                >
                  3. Virtual Circuit Workbench
                </h3>
                <p className={`text-xs leading-relaxed ${isLight ? "text-slate-600" : "text-slate-300"}`}>
                  Tune voltage rails, test Ohm's law, synthesize PWM signals, and stress-test H-bridge motor drivers with real-time fault protection.
                </p>
              </div>
              <Link
                to="/lab"
                className={`mt-6 inline-flex items-center gap-1.5 text-xs font-bold pt-3 border-t ${isLight
                  ? "text-rose-600 hover:text-rose-700 border-slate-100"
                  : "text-rose-400 hover:text-rose-300 border-white/[0.08]"
                  }`}
              >
                <span>Enter Circuit Lab</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Stage 4: AI Engineering Terminal */}
            <div
              className={`rounded-2xl p-6 flex flex-col justify-between group border transition-all ${isLight
                ? "bg-white border-slate-200/90 shadow-sm hover:border-emerald-300 hover:shadow-[0_12px_30px_rgba(16,185,129,0.1)]"
                : "glass-card-emerald"
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${isLight
                      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                      : "text-emerald-400 bg-emerald-950/70 border-emerald-500/30"
                      }`}
                  >
                    STAGE 04 · NEURAL CO-PILOT
                  </span>
                  <div
                    className={`h-8 w-8 grid place-items-center rounded-lg border group-hover:scale-110 transition-transform ${isLight
                      ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                      : "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
                      }`}
                  >
                    <Bot className="h-4 w-4" />
                  </div>
                </div>
                <h3
                  className={`text-lg font-bold font-display mb-2 transition-colors ${isLight ? "text-slate-900 group-hover:text-emerald-600" : "text-white group-hover:text-emerald-300"
                    }`}
                >
                  4. AI Engineering Terminal
                </h3>
                <p className={`text-xs leading-relaxed ${isLight ? "text-slate-600" : "text-slate-300"}`}>
                  Debug embedded C++ firmware, calculate servo torque, and analyze circuit topologies with a specialized robotics AI mentor.
                </p>
              </div>
              <Link
                to="/tutor"
                className={`mt-6 inline-flex items-center gap-1.5 text-xs font-bold pt-3 border-t ${isLight
                  ? "text-emerald-600 hover:text-emerald-700 border-slate-100"
                  : "text-emerald-400 hover:text-emerald-300 border-white/[0.08]"
                  }`}
              >
                <span>Initialize AI Tutor</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════
            SECTION D: FULL-WIDTH TELEMETRY METRICS BAR
           ════════════════════════════════════════════════════════════ */}
        <section
          className={`w-full rounded-3xl border py-10 transition-all ${isLight
            ? "border-slate-200/90 bg-white/95 shadow-sm"
            : "border-y border-white/[0.08] bg-[#050A18]/80 backdrop-blur-md"
            }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: Compass, value: "22+", label: "Engineering Chapters" },
              { icon: Layers, value: "104+", label: "Interactive Spec Modules" },
              { icon: Cpu, value: "8+", label: "Real-Time Virtual Labs" },
              { icon: Bot, value: "24/7", label: "AI Neural Co-Pilot" },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="space-y-1.5 flex flex-col items-center">
                <div
                  className={`h-10 w-10 grid place-items-center rounded-xl border mb-1 ${isLight
                    ? "bg-blue-50 border-blue-200 text-blue-600"
                    : "bg-cyan-950/50 border-cyan-500/20 text-cyan-400"
                    }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div
                  className={`text-3xl sm:text-4xl font-extrabold font-mono tracking-tight ${isLight ? "text-slate-900" : "text-white"
                    }`}
                >
                  {value}
                </div>
                <div
                  className={`text-xs font-mono uppercase tracking-wider ${isLight ? "text-slate-500" : "text-slate-400"
                    }`}
                >
                  {label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════
            SECTION E: ACTIVE MISSION / QUICK RESUME BANNER
           ════════════════════════════════════════════════════════════ */}
        <section className="max-w-4xl mx-auto">
          <div
            className={`relative rounded-3xl p-8 sm:p-10 text-center overflow-hidden border transition-all ${isLight
              ? "bg-gradient-to-br from-blue-600 to-indigo-700 border-blue-500 text-white shadow-[0_20px_50px_rgba(37,99,235,0.28)]"
              : "bg-gradient-to-b from-[#0F172A]/90 to-[#090D1A]/95 border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.18)]"
              }`}
          >
            <div className="relative z-10 space-y-4">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-mono ${isLight
                  ? "border-white/30 bg-white/15 text-white"
                  : "border-cyan-500/30 bg-cyan-950/60 text-cyan-300"
                  }`}
              >
                <Activity className="h-3.5 w-3.5 animate-pulse" />
                <span>MISSION TELEMETRY</span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white font-display">
                Welcome back, {profileName}! Ready to Resume Your Active Engineering Track?
              </h2>

              <p className={`text-sm sm:text-base max-w-xl mx-auto ${isLight ? "text-blue-100" : "text-slate-300"}`}>
                Currently docked at{" "}
                <strong className={isLight ? "text-white" : "text-cyan-300"}>
                  Chapter {chapter.id}: {chapter.title}
                </strong>{" "}
                — {activeLesson.title} ({done}/{total} completed, {percent}%).
              </p>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/lesson/$lessonId"
                  params={{ lessonId: activeLesson.id }}
                  className={
                    isLight
                      ? "inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-blue-700 shadow-lg hover:bg-blue-50 transition-all"
                      : "btn-neon-primary flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold uppercase tracking-wider text-[#030610]"
                  }
                >
                  <Play className="h-4 w-4 fill-current" />
                  Resume Active Lesson
                </Link>

                <Link
                  to="/path"
                  className={`flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold transition-all ${isLight
                    ? "border-white/40 bg-white/10 text-white hover:bg-white/20"
                    : "border-white/10 bg-slate-900/80 text-slate-300 hover:border-cyan-500/40 hover:text-white"
                    }`}
                >
                  <Compass className="h-4 w-4" />
                  View Full Syllabus
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            SECTION F: AI CONTENT DISCLOSURE & CAUTION NOTICE
           ═══════════════════════════════════════════════════════════ */}
        <section className="max-w-4xl mx-auto pt-2 pb-6">
          <div
            className={`relative rounded-2xl p-6 sm:p-7 overflow-hidden border transition-all ${isLight
              ? "border-amber-200 bg-amber-50/70 text-slate-800 shadow-sm"
              : "border-amber-500/30 bg-gradient-to-b from-[#181510]/80 via-[#0d111a]/90 to-[#070b14]/95 shadow-[0_0_30px_rgba(245,158,11,0.12)]"
              }`}
          >
            <div className="relative z-10 flex flex-col sm:flex-row items-start gap-4 sm:gap-5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${isLight
                  ? "border-amber-300 bg-amber-100 text-amber-600"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)]"
                  }`}
              >
                <AlertTriangle className="h-6 w-6" />
              </div>

              <div className="space-y-2 text-left">
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 text-xs font-mono font-semibold uppercase tracking-wider ${isLight
                    ? "border-amber-300 bg-amber-100 text-amber-800"
                    : "border-amber-500/30 bg-amber-950/40 text-amber-400"
                    }`}
                >
                  Caution Notice & AI Content Disclosure
                </div>

                <h3 className={`text-base sm:text-lg font-bold font-display ${isLight ? "text-slate-900" : "text-white"}`}>
                  Notice Regarding AI-Generated Educational Lessons & Imagery
                </h3>

                <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? "text-slate-700" : "text-slate-300"}`}>
                  Please be advised that most of the curriculum lessons, accompanying visual diagrams, blueprints, and pictures hosted across the{" "}
                  <strong className={isLight ? "text-slate-900" : "text-white"}>ZROBO</strong> platform are created with AI and the assistance of artificial intelligence tools. While all content is synthesized to align with standard robotics, electronics, and engineering physics, these educational materials serve as algorithmic conceptual guides.
                </p>

                <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? "text-slate-600" : "text-slate-400"}`}>
                  If any individual or organization has an issue, dispute, or concern regarding any AI reference, generated asset, or citation, you will be able to submit inquiries and formal complaints directly to our team through future{" "}
                  <strong className={isLight ? "text-slate-800" : "text-slate-300"}>Helpline Support</strong> options.{" "}
                  <em className={isLight ? "text-amber-700 font-medium" : "text-amber-400/90 font-medium"}>
                    Please note that these dedicated helpline support features are currently under development and unavailable in this release of the application.
                  </em>
                </p>

                <div className={`pt-2 flex flex-wrap items-center gap-3 text-xs font-mono ${isLight ? "text-slate-500" : "text-slate-500"}`}>
                  <span className={`flex items-center gap-1.5 ${isLight ? "text-amber-700" : "text-amber-400/80"}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Helpline Support: Currently Unavailable (In Development)
                  </span>
                  <span>•</span>
                  <span>ZROBO Cyber-Engineering OS</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <AITutorFab />
    </AppShell>
  );
}
