import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/zrobo/AppShell";
import {
  Compass,
  Workflow,
  Cpu,
  CircuitBoard,
  Box,
  Bot,
  User,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  GraduationCap,
  Code2,
  Heart,
  Lightbulb,
  Layers,
  Terminal,
  Activity,
  Zap,
} from "lucide-react";
import developerPhoto from "@/assets/developer-arian.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About ZRobo OS & The Developer — Virtual Robotics Academy" },
      {
        name: "description",
        content:
          "Discover ZRobo OS: our mission to democratize robotics education virtually for beginners and freshers, architecture breakdown, and message from the developer.",
      },
    ],
  }),
  component: AboutPage,
});

const APP_FEATURES = [
  {
    title: "1. Interactive Roadmap",
    route: "/roadmap",
    icon: Workflow,
    color: "from-cyan-500/20 to-blue-500/20",
    border: "border-cyan-500/30",
    textTone: "text-cyan-400",
    badge: "Visual Node Tree",
    summary:
      "A responsive, node-based curriculum tree mapping all 22 progressive chapters from first principles to autonomous capstones.",
    howToUse:
      "Click through interconnected nodes to follow structured learning paths. Each node presents estimated lesson duration, reward gems, and an instant launch portal into the lesson's 3D workspace.",
    whatYouLearn:
      "Curriculum sequencing, prerequisite flows, and how theoretical concepts connect into complex robotic machinery.",
  },
  {
    title: "2. Comprehensive Curriculum",
    route: "/path",
    icon: Compass,
    color: "from-blue-500/20 to-indigo-500/20",
    border: "border-blue-500/30",
    textTone: "text-blue-400",
    badge: "22 Full Chapters",
    summary:
      "A complete index divided into Track 01 (Hardware & Circuit Foundations) and Track 02 (Kinematics & Robotics OS) with 104+ technical modules.",
    howToUse:
      "Review chapter syllabi, inspect detailed lesson outlines, track individual completion checkmarks, and unlock Chapter Boss assessments to earn verified certification badges.",
    whatYouLearn:
      "Ohm's law, digital signal logic, sensor physics, BLDC motor control, battery management systems, ROS 2 nodes, and edge-AI computer vision.",
  },
  {
    title: "3. Component Encyclopedia",
    route: "/components",
    icon: Cpu,
    color: "from-emerald-500/20 to-teal-500/20",
    border: "border-emerald-500/30",
    textTone: "text-emerald-400",
    badge: "Hardware Matrix",
    summary:
      "An in-depth technical catalog covering microcontrollers, sensors, motor drivers, and power ICs with interactive pinouts and real-world specs.",
    howToUse:
      "Search and filter by category (Microcontroller, Sensor, Actuator). Read wiring guidelines, observe voltage limits, and copy ready-to-flash C++/Arduino driver code.",
    whatYouLearn:
      "How to evaluate datasheets, calculate sensor time-of-flight, interface I2C/SPI buses, and choose the ideal hardware for any robotics build.",
  },
  {
    title: "4. Virtual Circuit Lab",
    route: "/lab",
    icon: CircuitBoard,
    color: "from-amber-500/20 to-orange-500/20",
    border: "border-amber-500/30",
    textTone: "text-amber-400",
    badge: "Zero-Risk Simulation",
    summary:
      "Real-time interactive engineering benches including Ohm's law analyzers, H-bridge motor drivers, PWM generators, logic gate testers, and MCU benchmarks.",
    howToUse:
      "Adjust input sliders for voltage, resistance, and PWM duty cycles. Toggle logic switches and observe real-time current flow, voltage drops, and simulated motor spin directions.",
    whatYouLearn:
      "Deep circuit intuition, troubleshooting faulty components, avoiding electrical burnouts, and observing waveform timing before wiring physical boards.",
  },
  {
    title: "5. 3D Spatial Studio",
    route: "/playground",
    icon: Box,
    color: "from-purple-500/20 to-pink-500/20",
    border: "border-purple-500/30",
    textTone: "text-purple-400",
    badge: "3D Digital Twins",
    summary:
      "High-fidelity WebGL spatial environment hosting interactive 3D digital twins: articulated robotic arms, Mars exploration rovers, quadcopters, and balancing platforms.",
    howToUse:
      "Orbit, pan, and zoom around 3D assemblies. Toggle wireframe, exploded-view inspection, and joint angle telemetry to see how physical linkages move.",
    whatYouLearn:
      "Spatial mechanics, degrees of freedom (DOF), forward & inverse kinematics, center of gravity (CoG), and structural chassis integration.",
  },
  {
    title: "6. AI Neural Tutor",
    route: "/tutor",
    icon: Bot,
    color: "from-rose-500/20 to-pink-500/20",
    border: "border-rose-500/30",
    textTone: "text-rose-400",
    badge: "24/7 AI Co-Pilot",
    summary:
      "An intelligent robotics mentor trained on embedded C++, kinematics equations, circuit safety tolerances, and ROS 2 middleware.",
    howToUse:
      "Type any robotics question, paste bugged firmware code, or ask for circuit calculations. The AI breaks down complex engineering formulas into step-by-step solutions.",
    whatYouLearn:
      "Fast debugging, math derivation, algorithm optimization, and round-the-clock guidance whenever you encounter blockers in your learning journey.",
  },
  {
    title: "7. User Panel & Dossier",
    route: "/me",
    icon: User,
    color: "from-cyan-500/20 to-emerald-500/20",
    border: "border-cyan-500/30",
    textTone: "text-cyan-300",
    badge: "Telemetry & Profile",
    summary:
      "Your personal mission control center tracking learning streaks, knowledge gems (XP), syllabus milestones, and verified certification badges.",
    howToUse:
      "Customize your display name and cyber avatar, monitor your study streak, review certification achievements, or perform a complete progress reset if you want to restart from Chapter 1.1.",
    whatYouLearn:
      "Goal setting, disciplined learning habits, and verifiable credentials showing your growth from robotics beginner to competent systems engineer.",
  },
];

const BEGINNER_STEPS = [
  {
    step: "01",
    title: "Start With First Principles",
    description:
      "Open Chapter 1 on the Roadmap. Learn what separates an intelligent robot from a simple appliance through the Sense-Think-Act control loop.",
  },
  {
    step: "02",
    title: "Experiment in Virtual Circuit Labs",
    description:
      "Before spending money on physical hardware, jump into the Circuit Lab. Tweak Ohm's law sliders and test motor H-bridges without risking damaged chips.",
  },
  {
    step: "03",
    title: "Study Real Hardware & Firmware",
    description:
      "Use the Components Library to inspect Arduino, ESP32, and sensor pinouts. Copy and flash starter C++ code into your own physical kits when you're ready.",
  },
  {
    step: "04",
    title: "Never Get Stuck with the AI Tutor",
    description:
      "Have a question about pulse-width modulation or voltage dividers? Ask the AI Neural Tutor 24/7 for instant explanations and formula breakdowns.",
  },
];

function AboutPage() {
  return (
    <AppShell activeTab="none" customTitle="About ZRobo & The Developer" customCategory="Documentation">
      <div className="space-y-16 lg:space-y-24 max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* ==================================================================== */}
        {/* SECTION 1: HERO & MISSION STATEMENT                                  */}
        {/* ==================================================================== */}
        <section className="text-center space-y-6 pt-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-4 py-1.5 text-xs font-mono uppercase tracking-widest text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span>Open & Accessible Virtual Robotics Education</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight font-display text-white">
            Democratizing Robotics for <br className="hidden sm:inline" />
            <span className="text-hero-gradient">Beginners, Freshers & Future Pioneers</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            <strong>ZRobo OS</strong> is an interactive spatial engineering platform engineered to bridge the gap between abstract academic theory and hands-on physical hardware. By combining 3D digital twins, real-time circuit simulation, structured curriculum roadmaps, and an AI co-pilot, ZRobo makes modern robotics accessible to anyone with a browser—no expensive physical lab required.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/roadmap"
              className="btn-neon-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold uppercase tracking-wider text-[#030610]"
            >
              <Workflow className="h-4 w-4" />
              Explore Interactive Roadmap
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/lab"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-cyan-300 hover:border-cyan-400 hover:text-white transition-all shadow-[0_0_15px_rgba(6,182,212,0.15)]"
            >
              <CircuitBoard className="h-4 w-4 text-cyan-400" />
              Launch Circuit Lab
            </Link>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* SECTION 2: HOW BEGINNERS & FRESHERS BENEFIT                          */}
        {/* ==================================================================== */}
        <section className="rounded-3xl border border-white/[0.08] bg-[#0A0F1D]/80 p-8 sm:p-10 backdrop-blur-xl shadow-xl space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display flex items-center justify-center gap-2.5">
              <GraduationCap className="h-6 w-6 text-cyan-400" />
              How Freshers & Beginners Can Learn
            </h2>
            <p className="text-sm text-slate-400">
              Robotics can feel intimidating with its blend of electrical engineering, C++ programming, and complex mechanics. Here is how ZRobo simplifies the journey:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {BEGINNER_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-white/[0.06] bg-black/40 p-5 space-y-3 relative group hover:border-cyan-500/30 transition-all"
              >
                <div className="font-mono text-2xl font-black text-cyan-400/40 group-hover:text-cyan-400 transition-colors">
                  {s.step}
                </div>
                <h3 className="text-sm font-bold text-white font-display">
                  {s.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================================== */}
        {/* SECTION 3: FEATURE-BY-FEATURE ARCHITECTURE GUIDE                     */}
        {/* ==================================================================== */}
        <section className="space-y-6">
          <div className="border-b border-white/[0.08] pb-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 mb-1">
              <Layers className="h-4 w-4" />
              Feature Architecture
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
              What Each Feature Does & What You Will Master
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {APP_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className={`rounded-2xl border ${feat.border} bg-[#0D121F]/90 p-6 backdrop-blur-xl shadow-lg flex flex-col justify-between hover:scale-[1.01] transition-all duration-200`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${feat.color} border ${feat.border} grid place-items-center`}>
                          <Icon className={`h-5 w-5 ${feat.textTone}`} />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-white font-display">
                            {feat.title}
                          </h3>
                          <span className="text-[10px] font-mono text-slate-400">
                            Route: {feat.route}
                          </span>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${feat.border} bg-black/40 ${feat.textTone}`}>
                        {feat.badge}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {feat.summary}
                    </p>

                    <div className="space-y-2 pt-2 border-t border-white/[0.06] text-xs">
                      <div>
                        <span className="font-mono text-[10px] uppercase font-bold text-cyan-400 block mb-0.5">
                          How to Use It:
                        </span>
                        <p className="text-slate-400 text-[11px] leading-relaxed">
                          {feat.howToUse}
                        </p>
                      </div>

                      <div>
                        <span className="font-mono text-[10px] uppercase font-bold text-emerald-400 block mb-0.5">
                          What You Will Learn:
                        </span>
                        <p className="text-slate-400 text-[11px] leading-relaxed">
                          {feat.whatYouLearn}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-white/[0.06]">
                    <Link
                      to={feat.route}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 group transition-colors"
                    >
                      <span>Open {feat.title.split(". ")[1]}</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ==================================================================== */}
        {/* SECTION 4: THE DEVELOPER STATEMENT & PROFILE                         */}
        {/* ==================================================================== */}
        <section className="relative overflow-hidden rounded-3xl border border-cyan-500/40 bg-gradient-to-br from-[#0B132B]/90 via-[#070B16]/95 to-[#050811]/95 p-8 sm:p-12 backdrop-blur-2xl shadow-[0_0_60px_rgba(6,182,212,0.18)]">
          {/* Ambient Corner Glows */}
          <div
            className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(6,182,212,0.25) 0%, transparent 70%)",
              filter: "blur(40px)",
            }}
          />
          <div
            className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)",
              filter: "blur(40px)",
            }}
          />

          <div className="relative z-10 space-y-8">
            {/* Header Badge */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/40 bg-cyan-950/60 px-3.5 py-1 text-xs font-mono font-bold text-cyan-300">
                <Code2 className="h-3.5 w-3.5 text-cyan-400" />
                <span>ABOUT THE DEVELOPER & ARCHITECT</span>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-mono text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Active Engineering Creator
              </span>
            </div>

            {/* Developer Card Layout: Photo + Bio */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Photo & Badge Column */}
              <div className="lg:col-span-4 flex flex-col items-center text-center space-y-4">
                <div className="relative group">
                  {/* Glowing frame */}
                  <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-cyan-500 to-blue-600 opacity-60 blur-md group-hover:opacity-90 transition duration-500" />
                  
                  <div className="relative h-56 w-56 sm:h-64 sm:w-64 overflow-hidden rounded-2xl border-2 border-cyan-400/80 bg-slate-900 shadow-2xl">
                    <img
                      src={developerPhoto}
                      alt="Md Tasnim Anam Arian — Developer of ZRobo OS"
                      className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Active heartbeat indicator */}
                  <span className="absolute bottom-2 right-2 flex h-4 w-4">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-[#030610] bg-emerald-500" />
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                    Md Tasnim Anam Arian
                  </h3>
                  <p className="text-xs font-mono font-semibold text-cyan-300">
                    Founder & Lead Developer of ZRobo OS
                  </p>
                  <p className="text-xs text-slate-400">
                    Computer Science & Engineering (CSE) Student
                  </p>
                  <p className="text-xs font-medium text-slate-300">
                    Independent University, Bangladesh (IUB)
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                  <span className="rounded-md border border-cyan-500/30 bg-cyan-950/40 px-2 py-0.5 text-[10px] font-mono text-cyan-300">
                    Robotics Engineering
                  </span>
                  <span className="rounded-md border border-blue-500/30 bg-blue-950/40 px-2 py-0.5 text-[10px] font-mono text-blue-300">
                    CSE Student
                  </span>
                  <span className="rounded-md border border-emerald-500/30 bg-emerald-950/40 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
                    Embedded Systems
                  </span>
                </div>
              </div>

              {/* Developer Heartfelt Statement Column */}
              <div className="lg:col-span-8 space-y-5">
                <div className="rounded-2xl border border-white/[0.08] bg-black/40 p-6 sm:p-7 space-y-4">
                  <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-wider font-bold">
                    <Heart className="h-4 w-4 text-rose-400 fill-rose-400/20" />
                    <span>Personal Statement & Vision</span>
                  </div>

                  <blockquote className="space-y-3.5 text-sm sm:text-base text-slate-200 leading-relaxed font-sans italic border-l-2 border-cyan-500/50 pl-4">
                    <p>
                      &ldquo;Hello everyone! My name is <strong>Md Tasnim Anam Arian</strong>. I am currently a Computer Science & Engineering (CSE) student at <strong>Independent University</strong>.
                    </p>
                    <p>
                      Robotics has always fascinated me. I have always been captivated by the mechanisms of how these small electrical components and circuits can have such a profound, transformative effect on our society. Yet, unlike conventional computer science or other popular trending disciplines, robotics has often been one of the most ignored or inaccessible fields of study in many places due to high hardware costs and limited academic resources.
                    </p>
                    <p>
                      When I studied and completed an expensive robotics course myself, I realized that robotics is a deep, harmonious blend of physical hardware and theoretical science. Simply assembling hardware is never enough—you need to understand the engineering principles and the industry landscape right from the very beginning.
                    </p>
                    <p>
                      Since knowledge is power, every small step forward can unlock incredible opportunities to dive deeper into this industry. That is why I poured my dedication into developing <strong>ZRobo OS</strong>—a system where any student, fresher, or enthusiast can learn and master robotics virtually.
                    </p>
                    <p>
                      I know there is still much room for improvement, but I firmly believe this small step will be meaningful and useful for humanity. I will keep striving to build everything I can to help you learn robotics virtually and turn ideas into reality.
                    </p>
                    <p className="not-italic font-semibold text-cyan-300 pt-1">
                      God bless you all, and good luck on your journey!&rdquo;
                    </p>
                  </blockquote>

                  <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                    <span className="font-mono text-[11px]">
                      Written with ❤️ for the global robotics & engineering student community.
                    </span>
                    <span className="font-mono font-bold text-cyan-400 text-[11px]">
                      ZRobo OS • Designed & Built by Arian
                    </span>
                  </div>
                </div>

                {/* Quick Call to Action Row */}
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/roadmap"
                    className="btn-neon-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#030610]"
                  >
                    <Workflow className="h-3.5 w-3.5" />
                    Start Learning from Roadmap
                  </Link>

                  <Link
                    to="/tutor"
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-slate-900/80 px-5 py-2.5 text-xs font-semibold text-cyan-300 hover:border-cyan-400 hover:text-white transition-all"
                  >
                    <Bot className="h-3.5 w-3.5 text-cyan-400" />
                    Ask AI Tutor Any Question
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

