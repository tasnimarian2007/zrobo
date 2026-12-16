import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/zrobo/AppShell";
import { CircularGallery, type GalleryItem } from "@/components/zrobo/CircularGallery";
import {
  Compass,
  Workflow,
  Cpu,
  CircuitBoard,
  Box,
  Bot,
  User,
  ArrowRight,
  GraduationCap,
  Heart,
  Layers,
  Zap,
  Globe,
  FolderGit2,
  Radar,
} from "lucide-react";
import developerPhoto from "@/assets/developer-arian.jpg";
import roverTankImg from "@/assets/carousel/rover-tank.jpg";
import esp32BoardImg from "@/assets/carousel/esp32-board.jpg";
import quadrupedDogImg from "@/assets/carousel/quadruped-dog.jpg";
import bldcDroneImg from "@/assets/carousel/bldc-drone-kit.jpg";
import humanoidRobotImg from "@/assets/carousel/humanoid-robot.jpg";
import electronicsKitImg from "@/assets/carousel/electronics-kit.jpg";
import ultrasonicSensorsImg from "@/assets/carousel/ultrasonic-sensors.jpg";
import servoGearsImg from "@/assets/carousel/servo-gears.jpg";
import aiCompanionImg from "@/assets/carousel/ai-companion.jpg";
import robotGripperImg from "@/assets/carousel/robot-gripper.jpg";

const GALLERY_ITEMS: GalleryItem[] = [
  {
    image: quadrupedDogImg,
    text: "22 Full Chapters",
    description: "From Electricity Fundamentals to Autonomous Robotics Systems",
  },
  {
    image: electronicsKitImg,
    text: "Z Circuit Studio",
    description: "Virtual Breadboard, Deterministic ERC Diagnostics & Active Zoro Mentor",
  },
  {
    image: esp32BoardImg,
    text: "Component Simulation",
    description: "CircuitCamp Arduino UNO R3 Interactive Labs & Sketch Transpiler",
  },
  {
    image: ultrasonicSensorsImg,
    text: "3D Robo Playground",
    description: "Differential-Drive Physics, Ultrasonic Raycasting & Missions",
  },
  {
    image: roverTankImg,
    text: "Z Project Builds",
    description: "Line Follower, Obstacle Avoiding & Bluetooth RC Robot Car Guides",
  },
  {
    image: aiCompanionImg,
    text: "Multimodal AI Tutor",
    description: "Gemini Co-Pilot with Image/File Inspection & Session History",
  },
  {
    image: humanoidRobotImg,
    text: "3D Spatial Studio",
    description: "Inspect 3D Digital Twins & Joint Kinematics",
  },
  {
    image: servoGearsImg,
    text: "Virtual Circuit Lab",
    description: "Zero-Risk Ohm's Law, PWM, H-Bridge & Logic Gate Simulation",
  },
  {
    image: bldcDroneImg,
    text: "ZRobo Connect",
    description: "Global Engineering Showcase, Q&A Feed, Messaging & Opportunities",
  },
  {
    image: robotGripperImg,
    text: "Live User Telemetry",
    description: "Daily Streaks, Bonus Quiz XP, Weekly Line Graph & Pie Analytics",
  },
];

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About ZRobo OS & The Developer — Virtual Robotics Academy" },
      {
        name: "description",
        content:
          "Discover ZRobo OS: our mission to democratize robotics education virtually for beginners and freshers, architecture breakdown, and message from the developer Md Tasnim Anam Arian.",
      },
    ],
  }),
  component: AboutPage,
});

const APP_FEATURES = [
  {
    num: "01",
    title: "Interactive Roadmap",
    route: "/roadmap",
    icon: Workflow,
    badge: "Visual Node Tree",
    summary:
      "A responsive, node-based curriculum tree mapping all 22 progressive chapters from first principles to autonomous capstones.",
    howToUse:
      "Click through interconnected nodes to follow structured learning paths. Each node presents estimated lesson duration, reward gems, and an instant launch portal into the lesson's 3D workspace.",
    whatYouLearn:
      "Curriculum sequencing, prerequisite flows, and how theoretical concepts connect into complex robotic machinery.",
  },
  {
    num: "02",
    title: "Comprehensive Curriculum",
    route: "/path",
    icon: Compass,
    badge: "22 Full Chapters",
    summary:
      "A complete index divided into Track 01 (Hardware & Circuit Foundations) and Track 02 (Kinematics & Robotics OS) with 104+ technical modules.",
    howToUse:
      "Review chapter syllabi, inspect detailed lesson outlines, track individual completion checkmarks, and unlock Chapter Boss assessments to earn verified certification badges.",
    whatYouLearn:
      "Ohm's law, digital signal logic, sensor physics, BLDC motor control, battery management systems, ROS 2 nodes, and edge-AI computer vision.",
  },
  {
    num: "03",
    title: "Component Encyclopedia",
    route: "/components",
    icon: Cpu,
    badge: "Hardware Matrix",
    summary:
      "An in-depth technical catalog covering microcontrollers, sensors, motor drivers, and power ICs with interactive pinouts and real-world specs.",
    howToUse:
      "Search and filter by category (Microcontroller, Sensor, Actuator). Read wiring guidelines, observe voltage limits, and copy ready-to-flash C++/Arduino driver code.",
    whatYouLearn:
      "How to evaluate datasheets, calculate sensor time-of-flight, interface I2C/SPI buses, and choose the ideal hardware for any robotics build.",
  },
  {
    num: "04",
    title: "Virtual Circuit Lab",
    route: "/lab",
    icon: CircuitBoard,
    badge: "Zero-Risk Simulation",
    summary:
      "Real-time interactive engineering benches including Ohm's law analyzers, H-bridge motor drivers, PWM generators, logic gate testers, and MCU benchmarks.",
    howToUse:
      "Adjust input sliders for voltage, resistance, and PWM duty cycles. Toggle logic switches and observe real-time current flow, voltage drops, and simulated motor spin directions.",
    whatYouLearn:
      "Deep circuit intuition, troubleshooting faulty components, avoiding electrical burnouts, and observing waveform timing before wiring physical boards.",
  },
  {
    num: "05",
    title: "3D Spatial Studio",
    route: "/playground",
    icon: Box,
    badge: "3D Digital Twins",
    summary:
      "High-fidelity WebGL spatial environment hosting interactive 3D digital twins: articulated robotic arms, Mars exploration rovers, quadcopters, and balancing platforms.",
    howToUse:
      "Orbit, pan, and zoom around 3D assemblies. Toggle wireframe, exploded-view inspection, and joint angle telemetry to see how physical linkages move.",
    whatYouLearn:
      "Spatial mechanics, degrees of freedom (DOF), forward & inverse kinematics, center of gravity (CoG), and structural chassis integration.",
  },
  {
    num: "06",
    title: "AI Neural Tutor",
    route: "/tutor",
    icon: Bot,
    badge: "24/7 AI Co-Pilot",
    summary:
      "An intelligent robotics mentor trained on embedded C++, kinematics equations, circuit safety tolerances, and ROS 2 middleware.",
    howToUse:
      "Type any robotics question, paste bugged firmware code, or ask for circuit calculations. The AI breaks down complex engineering formulas into step-by-step solutions.",
    whatYouLearn:
      "Fast debugging, math derivation, algorithm optimization, and round-the-clock guidance whenever you encounter blockers in your learning journey.",
  },
  {
    num: "07",
    title: "Z Circuit Studio",
    route: "/z-circuit",
    icon: Zap,
    badge: "Breadboard + ERC",
    summary:
      "Full virtual breadboard and schematic workbench with deterministic Electrical Rule Checks (ERC), Arduino C++ sketch inspection, and Active Zoro Mentor.",
    howToUse:
      "Drop an Arduino Uno, LEDs, resistors, and sensors onto the breadboard, wire pins together, and run diagnostics to catch short circuits or missing resistors before building.",
    whatYouLearn:
      "Real breadboard topology, series resistance, polarity safety, and AI-guided circuit debugging.",
  },
  {
    num: "08",
    title: "Component Simulation",
    route: "/component-simulation",
    icon: Cpu,
    badge: "CircuitCamp UNO R3",
    summary:
      "Hands-on CircuitCamp series featuring interactive Arduino UNO R3 lessons, live C++ transpilation, and editable code-chip parameters.",
    howToUse:
      "Pick a CircuitCamp lesson, tweak pin delays or servo angles inline, and run the simulated microcontroller in your browser.",
    whatYouLearn:
      "GPIO pin control, PWM timing, servo sweeps, and interactive Arduino firmware debugging.",
  },
  {
    num: "09",
    title: "3D Robo Playground",
    route: "/robo-playground",
    icon: Radar,
    badge: "3D Physics + Sensors",
    summary:
      "Browser-based 3D differential-drive robotics arena with custom SAT obstacle collision, ultrasonic sensor raycasting, and playable missions.",
    howToUse:
      "Place obstacles, drive the differential-drive robot via keyboard or on-screen controls, monitor live ultrasonic distance telemetry, and complete missions.",
    whatYouLearn:
      "Differential-drive kinematics, obstacle avoidance geometry, and ultrasonic time-of-flight sensing.",
  },
  {
    num: "10",
    title: "Z Project Guided Builds",
    route: "/zproject",
    icon: FolderGit2,
    badge: "3 Complete Robots",
    summary:
      "Step-by-step robotics build guides for Line Following, Obstacle Avoiding, and Bluetooth Controlled RC Robot Cars with wiring diagrams and Sensei Zoro's interactive simulation.",
    howToUse:
      "Follow the bill of materials, chassis assembly, L298N/HC-05 wiring steps, and upload-ready Arduino sketches.",
    whatYouLearn:
      "End-to-end robot integration combining power systems, motor drivers, sensors, and wireless UART control.",
  },
  {
    num: "11",
    title: "ZRobo Connect",
    route: "/connect",
    icon: Globe,
    badge: "Global Community",
    summary:
      "Global engineering network with Project Showcase, Community Q&A Feed, Engineer Profiles, Direct Messaging, and Robotics Opportunities.",
    howToUse:
      "Browse student builds, ask technical questions, connect with peers, and discover robotics competitions.",
    whatYouLearn:
      "Collaborative engineering, technical documentation, and peer-to-peer robotics problem solving.",
  },
  {
    num: "12",
    title: "User Panel & Live Telemetry",
    route: "/me",
    icon: User,
    badge: "Streaks & Analytics",
    summary:
      "Your personal mission control center tracking live daily study time, 7-day to 1-year streak challenges, weekly line graphs, feature-usage pie charts, and quiz bonus XP.",
    howToUse:
      "Customize your display name and avatar, monitor your weekly engagement graph and feature pie chart, and review verified certification badges.",
    whatYouLearn:
      "Goal setting, disciplined learning habits, and measurable growth from robotics beginner to systems engineer.",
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
    <AppShell
      activeTab="none"
      customTitle="About ZRobo & The Developer"
      customCategory="Documentation"
      lightTheme={true}
      fullBleed={true}
    >
      <div className="w-full">
        {/* ==================================================================== */}
        {/* BAND 1: EDITORIAL DARK HERO (DEVELOPER SPOTLIGHT & MONOLITH FRAME)   */}
        {/* ==================================================================== */}
        <section className="relative bg-[#07090F] px-6 sm:px-10 lg:px-14 pt-12 pb-10 text-white overflow-hidden">
          {/* Dramatic studio spotlight behind monolith */}
          <div
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[420px] w-[520px] rounded-full opacity-40"
            style={{
              background: "radial-gradient(circle, rgba(6,182,212,0.35) 0%, rgba(37,99,235,0.12) 45%, transparent 72%)",
              filter: "blur(55px)",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Headline Block */}
            <div className="lg:col-span-5 space-y-5 text-left">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-400">
                [ FOUNDER &amp; LEAD DEVELOPER ]
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight leading-[1.03] font-display text-white">
                MD TASNIM <br />
                ANAM ARIAN <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
                  ZROBO OS
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
                Computer Science &amp; Engineering (CSE) Student at{" "}
                <strong className="text-white">Independent University, Bangladesh (IUB)</strong>.
                Creator of ZRobo OS — bridging theoretical robotics science and hands-on hardware.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/roadmap"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-[11px] font-mono font-bold uppercase tracking-widest text-white hover:bg-cyan-500 hover:text-black hover:border-cyan-400 transition-all"
                >
                  <span>Explore Roadmap</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Center Monolith Phone/Glass Frame with Developer's Original Photo */}
            <div className="lg:col-span-3 flex justify-center">
              <div className="relative group">
                <div className="absolute -inset-1.5 rounded-[2rem] bg-gradient-to-b from-cyan-400/50 via-blue-500/30 to-transparent blur-md opacity-75 group-hover:opacity-100 transition duration-500" />
                <div className="relative h-72 w-52 sm:h-80 sm:w-56 overflow-hidden rounded-[1.75rem] border-[3px] border-white/20 bg-slate-900 shadow-[0_25px_60px_rgba(0,0,0,0.8)]">
                  <img
                    src={developerPhoto}
                    alt="Md Tasnim Anam Arian — Developer of ZRobo OS"
                    className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                      Active Engineering Creator
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Tags + Giant 2026© Watermark */}
            <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-between space-y-6">
              {/* 3 Mini Hardware Thumbnails + Topic Chips */}
              <div className="space-y-3 w-full max-w-xs lg:text-right">
                <div className="flex items-center lg:justify-end gap-2">
                  {[roverTankImg, esp32BoardImg, bldcDroneImg].map((src, i) => (
                    <div
                      key={i}
                      className="h-12 w-12 overflow-hidden rounded-xl border border-white/20 bg-white/5 shadow-md"
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap lg:justify-end gap-1.5">
                  {[
                    "Robotics Engineering",
                    "CSE Student · IUB",
                    "Embedded Systems",
                    "3D Simulation",
                    "22 Chapters",
                    "AI Neural Co-Pilot",
                  ].map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-mono text-slate-300"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bold Year Watermark */}
              <div className="select-none font-display text-6xl sm:text-7xl font-black tracking-tighter text-white/15 leading-none">
                2026<sup className="text-2xl font-bold text-cyan-400/50">©</sup>
              </div>
            </div>
          </div>

          {/* Bottom Strip: START YOUR --- JOURNEY */}
          <div className="relative z-10 mt-10 pt-4 border-t border-white/10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.35em] text-slate-400">
            <span>START YOUR</span>
            <span className="hidden sm:inline-block h-px flex-1 mx-6 bg-white/10" />
            <span>ROBOTICS JOURNEY</span>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* BAND 2: CRISP WHITE EDITORIAL STATEMENT & FANNED SHOWCASE            */}
        {/* ==================================================================== */}
        <section className="bg-white text-slate-900 px-6 sm:px-10 lg:px-14 py-14 space-y-12">
          {/* Two-Column Mission Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight leading-[1.1] font-display text-slate-950">
                DEMOCRATIZING ROBOTICS FOR BEGINNERS, FRESHERS &amp; FUTURE PIONEERS
              </h2>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                <strong>ZRobo OS</strong> is an interactive spatial engineering platform engineered to bridge the gap between abstract academic theory and hands-on physical hardware—no expensive physical lab required.
              </p>

              <div className="space-y-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  [ KEY ADVANTAGES ]
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs font-medium text-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    <span>Zero-Cost Virtual Circuit Labs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    <span>22 Structured Chapters (104+ Modules)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    <span>3D Spatial Digital Twins</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    <span>24/7 AI Neural Co-Pilot</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    <span>Hardware + Theory Together</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    <span>Runs Smoothly in Any Browser</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive WebGL2 Circular Gallery Showcase */}
          <div className="pt-2">
            <div className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px]">
              <CircularGallery
                items={GALLERY_ITEMS}
                bend={3}
                textColor="#0f172a"
                borderRadius={0.05}
                scrollEase={0.05}
                itemSize={1}
                itemAspect={0.78}
                gap={0.26}
                wave={1}
                fadeEdges={0.12}
                shadow={0.25}
                scrollSpeed={2}
                autoScroll={0}
                snap
                grayscale={false}
                showTitles
                openOnClick
                intro
              />
            </div>

            {/* Center Attribution + Original Heartfelt Statement Word-for-Word */}
            <div className="mt-6 max-w-5xl mx-auto text-center space-y-5">
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-blue-600 flex items-center justify-center gap-1.5">
                  <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500/20" />
                  Personal Statement &amp; Vision
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 font-display">
                  Md Tasnim Anam Arian
                </h3>
                <p className="text-xs font-mono text-slate-500">
                  Founder &amp; Lead Developer of ZRobo OS · CSE Student, Independent University, Bangladesh (IUB)
                </p>
              </div>

              <blockquote className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 sm:p-8 text-left space-y-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed italic shadow-sm">
                <p>
                  &ldquo;Hello everyone! My name is <strong className="text-slate-950 not-italic">Md Tasnim Anam Arian</strong>. I am currently a Computer Science &amp; Engineering (CSE) student at <strong className="text-slate-950 not-italic">Independent University</strong>.
                </p>
                <p>
                  Robotics has always fascinated me. I have always been captivated by the mechanisms of how these small electrical components and circuits can have such a profound, transformative effect on our society. Yet, unlike conventional computer science or other popular trending disciplines, robotics has often been one of the most ignored or inaccessible fields of study in many places due to high hardware costs and limited academic resources.
                </p>
                <p>
                  When I studied and completed an expensive robotics course myself, I realized that robotics is a deep, harmonious blend of physical hardware and theoretical science. Simply assembling hardware is never enough—you need to understand the engineering principles and the industry landscape right from the very beginning.
                </p>
                <p>
                  Since knowledge is power, every small step forward can unlock incredible opportunities to dive deeper into this industry. That is why I poured my dedication into developing <strong className="text-slate-950 not-italic">ZRobo OS</strong>—a system where any student, fresher, or enthusiast can learn and master robotics virtually.
                </p>
                <p>
                  I know there is still much room for improvement, but I firmly believe this small step will be meaningful and useful for humanity. I will keep striving to build everything I can to help you learn robotics virtually and turn ideas into reality.
                </p>
                <p className="not-italic font-bold text-blue-700 pt-1">
                  God bless you all, and good luck on your journey!&rdquo;
                </p>
              </blockquote>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  to="/roadmap"
                  className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-blue-600 transition-all shadow-md"
                >
                  <span>Start Learning From Roadmap</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/tutor"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-800 hover:border-blue-500 hover:text-blue-600 transition-all"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>Ask AI Tutor Any Question</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* BAND 3: LIGHT-GRAY EDITORIAL INDEX (FEATURES & BEGINNER GUIDE)       */}
        {/* ==================================================================== */}
        <section className="bg-[#F4F6FA] text-slate-900 px-6 sm:px-10 lg:px-14 py-14 space-y-12 border-t border-slate-200">
          {/* Numbered Feature Index ([01] .. [07]) */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-blue-600" />
                [ Platform Architecture &amp; Features ]
              </span>
              <Link
                to="/path"
                className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-600 hover:underline"
              >
                VIEW FULL CURRICULUM →
              </Link>
            </div>

            <div className="divide-y divide-slate-200/90">
              {APP_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.num}
                    className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start group"
                  >
                    {/* Left: [01] TITLE */}
                    <div className="lg:col-span-5 flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-slate-400">
                        [{feat.num}]
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight font-display text-slate-800 group-hover:text-blue-600 transition-colors">
                        {feat.title}
                      </h3>
                    </div>

                    {/* Middle: How to Use & What You Will Learn */}
                    <div className="lg:col-span-5 space-y-1.5 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{feat.summary}</p>
                      <p>
                        <strong className="text-blue-700 font-mono text-[10px] uppercase">How to use:</strong>{" "}
                        {feat.howToUse}
                      </p>
                      <p>
                        <strong className="text-emerald-700 font-mono text-[10px] uppercase">What you learn:</strong>{" "}
                        {feat.whatYouLearn}
                      </p>
                    </div>

                    {/* Right: Badge & Launch */}
                    <div className="lg:col-span-2 flex lg:flex-col lg:items-end justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[10px] font-mono font-bold text-slate-700">
                        <Icon className="h-3 w-3 text-blue-600" />
                        {feat.badge}
                      </span>
                      <Link
                        to={feat.route}
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                      >
                        <span>Open</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* How Freshers & Beginners Can Learn (4 Steps) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 font-display flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-blue-600" />
                How Freshers &amp; Beginners Can Learn
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                4-Step Pathway
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {BEGINNER_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2 hover:border-blue-300 transition-colors"
                >
                  <div className="font-mono text-xl font-black text-blue-600/40">{s.step}</div>
                  <h3 className="text-sm font-bold text-slate-900 font-display">{s.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{s.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center text-[11px] font-mono text-slate-500 pt-2">
            Written with ❤️ for the global robotics &amp; engineering student community • ZRobo OS • Designed &amp; Built by Arian
          </div>
        </section>
      </div>
    </AppShell>
  );
}
