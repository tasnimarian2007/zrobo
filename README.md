# ⚡ ZRobo — Autonomous AI Robotics Academy

> **Free, interactive robotics engineering directly in your browser.**  
> Learn hardware anatomy in 3D, simulate real circuits on virtual breadboards, drive rovers in 3D sensor arenas, build real-world robot projects, collaborate globally, and learn with a multimodal AI Neural Tutor—no expensive kits required.

[![Live Demo](https://img.shields.io/badge/Live%20Platform-zrobo.tasnimarian.workers.dev-00f2fe?style=for-the-badge&logo=cloudflare)](https://zrobo.tasnimarian.workers.dev)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/tasnimarian2007/zrobo)

---

## 🎯 The Big Picture (What is ZRobo?)

- **The Problem:** Robotics kits, microcontrollers, and university lab courses cost hundreds of dollars. Beginners don't even know what components look like, how they work, or how to connect them without burning circuits.
- **Our Solution:** A 100% free, full-stack web academy where students inspect **3D digital twins** of components, test circuits in **real-time simulation labs**, program virtual **Arduino UNO R3** boards, drive **3D autonomous rovers**, build **hands-on robot projects**, connect with **engineers globally**, and ask questions to a **multimodal AI tutor** embedded right inside the platform.
- **The Impact:** Anyone with an internet connection can master electronics, mechanisms, kinematics, and microcontroller code before spending a single dollar on physical hardware.

---

## 💻 Languages & Technologies Used (Full Stack Breakdown)

### Languages
| Language | Where It Is Used | Purpose |
|---|---|---|
| **TypeScript (`.ts`, `.tsx`)** | `src/routes/**`, `src/features/**`, `src/lib/**`, `src/components/**` | Type-safe UI, simulation engines, physics/kinematics math, server functions, and unit tests |
| **HTML5 & CSS3 (`.html`, `.css`)** | `src/styles.css`, `GlassySidebar.css`, `CircularCarousel.css`, `CircularGallery.css`, `z-circuit.css`, `component-simulation.css`, `public/zrobo-intro.html`, `public/sensei-zoro-robot-class.html` | Tailwind CSS v4 design tokens, glassmorphic UI, 3D CSS transforms, and standalone HTML5 Canvas sandboxes |
| **JavaScript (`.js`, `.mjs`)** | `src/data/componentsData.js`, `eslint.config.js`, `public/*.html` | Component hardware catalog, linting config, and WebAudio/Canvas2D intro & classroom engines |
| **Arduino C / C++ (`.ino` / simulated)** | `src/features/component-simulation/sim/transpile.ts`, `src/features/z-circuit/core/firmware.ts`, `src/routes/zproject-*.tsx` | Interactive Arduino sketch execution, pinMode/digitalWrite parsing, and robot firmware lessons |
| **JSON / Config** | `package.json`, `tsconfig.json`, `wrangler.jsonc`, `firebase-applet-config.json` | Dependencies, strict TypeScript config, Cloudflare Worker deployment, and Firebase project binding |

### Frontend, 3D & UI Stack
- **Core Framework:** React 19, TanStack Start (SSR), TanStack Router (file-based routing in `src/routes/`)
- **Build Tool:** Vite 7 (`@vitejs/plugin-react`, `@lovable.dev/vite-tanstack-config`)
- **Styling & UI Primitives:** Tailwind CSS v4, Radix UI (`dialog`, `tabs`, `tooltip`, `select`, `slider`, etc.), `lucide-react` icons, `sonner` toast notifications, `motion` (`motion/react`)
- **3D & Graphics:** Three.js (WebGL), HTML5 Canvas 2D, SVG vector hardware & circuit artwork
- **Data Visualization:** Recharts (`LineChart`, `PieChart`, `ResponsiveContainer`) for live User Panel analytics

### Backend, AI, Databases & Edge Cloud
- **Edge Hosting & SSR:** Cloudflare Workers (V8 Serverless Isolates via `wrangler.jsonc` & `src/server.ts`) — deployed across 300+ global edge locations with sub-50ms latency
- **Serverless RPC Layer:** TanStack Start `createServerFn` (`src/lib/tutor.functions.ts`, `src/lib/circuitMentor.functions.ts`, `src/lib/quiz.functions.ts`, `src/lib/email.functions.ts`)
- **AI Engine:** Google Gemini Flash API (`gemini-2.5-flash`) with multimodal vision + file inspection, separate API keys (`GEMINI_API_KEY` for AI Neural Tutor, `GEMINI_CIRCUIT_API_KEY` for Z Circuit Mentor & AI Quizzes)
- **Primary Academy Database & Auth:** Supabase (PostgreSQL) + LocalStorage/SessionStorage fallback (`src/integrations/supabase/`)
- **Community Database, Auth & Storage:** Firebase (Google Sign-In via Firebase Auth, Cloud Firestore named database, Firebase Storage) for ZRobo Connect (`firebase-applet-config.json`, `src/features/zrobo-connect/lib/firebase.ts`)
- **Testing:** Vitest (`5` test suites, `32` passing unit tests) + strict `tsc --noEmit`

---

## 🧭 Architecture at a Glance (Presentation Cheat Sheet)

### 1. Frontend & Routing
- **Tech:** React 19, TypeScript, TanStack Start, TanStack Router, Vite 7
- **Files:** `src/routes/`, `src/router.tsx`, `src/routeTree.gen.ts`
- **Why it matters:** Server-Side Rendered (SSR) with route-level code splitting for instant page loads and smooth navigation across mobile and desktop.

### 2. Edge Cloud Deployment
- **Tech:** Cloudflare Workers (V8 Serverless Isolates)
- **Files:** `wrangler.jsonc`, `src/server.ts`
- **Why it matters:** Deployed globally on Cloudflare's edge network with zero traditional server maintenance.

### 3. Glassy UI, Intro Splash & Auth Design
- **ZRobo OS Boot Intro (`public/zrobo-intro.html`, `src/components/zrobo/ZRoboIntroPopup.tsx`):**
  - *Tech:* Vanilla JS timeline engine, SVG stroke-draw circuit logo, Canvas2D particle field, WebAudio API synthesizer (boot blips, scan whoosh, charge, impact chord).
  - *Behaviour:* Pops up automatically after login/signup and whenever the Home page (`/`) is reloaded, with a **SKIP INTRO ›** button and sound toggle.
- **Glassy Dual-Pane Sidebar & TopBar (`src/components/zrobo/SidebarNav.tsx`, `GlassySidebar.css`, `TopBar.tsx`, `AppShell.tsx`):**
  - *Tech:* CSS3 glassmorphism, collapsible rail, quick-action hover shortcuts, live user profile/name sync (clicking the profile footer navigates to `/me`), and custom ZRobo logo (`src/assets/zrobo-logo.jpeg`).
- **Home Page & 3D Galleries (`src/routes/index.tsx`, `AnimatedTypingMotion.tsx`, `CircularCarousel.tsx`, `CircularGallery.tsx`):**
  - *Tech:* Custom 3D CSS perspective circular carousel/gallery showcasing hardware components and animated typewriter hero text.
- **Interactive Desk Lamp Auth (`/auth` — `src/routes/auth.tsx`):**
  - *Tech:* Interactive SVG pull-chain desk lamp with spring physics, ambient Canvas2D dust particles, Supabase + LocalStorage auth, Google sign-in modal, and Guest Preview mode.
- **About, Roadmap & Curriculum (`/about`, `/roadmap`, `/path`, `/lesson/$lessonId`, `/quiz/$chapterId`):**
  - *Tech:* 18-chapter interactive robotics skill tree (`src/components/zrobo/Roadmap.tsx`, `src/data/curriculum.ts`, `src/data/chapterThemes.ts`) and AI-assisted chapter certification quizzes (`src/lib/quiz.functions.ts`).

---

## 🔬 Feature-by-Feature Engineering Breakdown

### 1. The 5 Virtual Simulation Labs (`/lab`)
- **Tech:** TypeScript, React, HTML5 Canvas, pure mathematical physics (`src/routes/lab.*.tsx`)
1. **3-DOF Robotic Arm (`/lab/arm`):** Real-time **Inverse Kinematics** solver—drag the end-effector and watch all 3 joint angles compute live.
2. **DC Motor H-Bridge Driver (`/lab/hbridge`):** Visualizes transistor switching states (Forward, Reverse, Coast, Brake) with shoot-through protection.
3. **Ultrasonic Sonar Sensor (`/lab/sonar`):** Acoustic **Time-of-Flight** physics: `Distance = (Time × 343 m/s) / 2`.
4. **PWM Motor Speed & Oscilloscope (`/lab/pwm`):** Live duty-cycle waveform and motor RPM regulation.
5. **Digital Logic Gates Bench (`/lab/gates`):** Real-time truth table evaluation for **AND, OR, NOT, NAND, NOR, and XOR** gates with interactive switches and LEDs.

### 2. Z Circuit Simulation (`/z-circuit`)
- **Tech:** TypeScript, React, SVG/Canvas Breadboard Engine, Deterministic Diagnostics, Gemini AI (`src/features/z-circuit/`, `src/lib/circuitMentor.functions.ts`)
- **Capabilities:**
  - Full interactive breadboard workbench (`core/breadboard.ts`, `core/graph.ts`, `core/registry.ts`).
  - Deterministic electrical rule checker (`core/diagnostics.ts`) classifying issues as `confirmed`, `potential`, `warning`, or `info`.
  - Firmware fact extraction (`core/firmware.ts`) and live simulation (`core/simulation.ts`).
  - **Active Zoro Mentor** (`ui/ZoroMentorPanel.tsx`) powered by `askZCircuitMentor` (`GEMINI_CIRCUIT_API_KEY`) grounded strictly in the live circuit graph.

### 3. Component Simulation (`/component-simulation`)
- **Tech:** TypeScript, React, Isometric SVG Scene Renderer, Arduino Sketch Transpiler & Runtime (`src/features/component-simulation/`)
- **Capabilities:**
  - **15 interactive lessons** (`data/lessons/01-meet.ts` to `16-project.ts`): Blink, Button, Potentiometer, RGB LED, Ultrasonic Sonar, Buzzer, 5-Key Piano, DC Motor, Heat Sensor, Servo, Wheel, Plant Moisture, Force Sensor, and Capstone Project.
  - Real-time isometric component rendering (`scene/`), physics & pin state runtime (`sim/`), interactive code editor (`ui/Editor.tsx`), schematic panel, and step-by-step callouts.

### 4. Robo Playground (`/robo-playground`)
- **Tech:** TypeScript, Three.js (WebGL), Custom 2D Kinematics & SAT Collision Physics, Vitest (`src/features/robo-playground/`)
- **Capabilities:**
  - 3D arena with `OrbitControls`, `TransformControls`, top-view & follow-robot cameras (`render/CameraRig.ts`, `render/SceneRenderer.ts`).
  - Differential-drive wheel kinematics (`core/robot/kinematics.ts`, `motorModel.ts`), Separating Axis Theorem (SAT) 2D collision resolution (`core/collision/sat.ts`, `resolve.ts`).
  - Configurable ultrasonic sensor raycasting (`core/sensors/raycast.ts`, `UltrasonicSensor.ts`) and mission runner (`core/missions/`).
  - Keyboard (`WASD`/Arrows/`Space` E-stop) + on-screen D-pad controls.

### 5. Interactive 3D Component Studio (`/components`, `/playground`)
- **Tech:** Three.js & WebGL (`src/routes/components.$id.tsx`, `src/routes/playground.tsx`, `src/data/componentsData.js`)
- **Capabilities:** Rotate and inspect 3D models of microcontrollers and sensors, learning pinouts, operating voltages, and wiring safety before building real circuits.

### 6. Z Project — Hands-On Builds with Sensei Zoro (`/zproject`)
- **Tech:** TypeScript, React, HTML5 Canvas2D, SVG Animation (`src/routes/zproject*.tsx`, `public/sensei-zoro-robot-class.html`)
- **Projects:**
  1. **Lesson 01 — Obstacle Avoiding Robot (`/zproject-obstacle-avoiding`):** Complete BOM, wiring diagrams, Arduino code, checklist, plus an embedded square-frame **Sensei Zoro's Robot Class** 5-step interactive simulation sandbox (clickable students, parts inspector, animated wiring, code walkthrough, and live obstacle-dropping arena).
  2. **Lesson 02 — Line Following Robot (`/zproject-line-following`):** Dual-IR sensor array logic, L298N wiring, and track tuning.
  3. **Lesson 03 — Bluetooth Controlled RC Robot Car (`/zproject-bluetooth-rc`):** HC-05 UART communication, 1kΩ/2kΩ voltage divider protection, and Android Bluetooth command protocol (`F/B/L/R/S`).

### 7. Multimodal AI Neural Tutor (`/tutor`)
- **Tech:** Google Gemini Flash Vision/Multimodal API via `createServerFn` (`src/routes/tutor.tsx`, `src/lib/tutor.functions.ts`)
- **Capabilities:**
  - **Photo & File Inspection:** Upload or paste circuit photos, schematics, PDFs, and `.ino`/`.py`/`.cpp` code files for direct AI analysis.
  - **Platform-Aware Guidance:** Directs cadets to exact ZRobo curriculum chapters, Components Library pages, Labs, and Z Projects.
  - **Session History Log:** Persistent chat session history with one-click restore and delete controls.

### 8. ZRobo Connect (`/connect`)
- **Tech:** React, TypeScript, `motion/react`, Firebase Auth (Google Sign-In), Cloud Firestore, Firebase Storage (`src/features/zrobo-connect/`, `firebase-applet-config.json`)
- **Capabilities:**
  - **Community Feed:** Share builds, ask technical questions, attach code/images, and mark accepted answers as **Solved**.
  - **Project Showcase:** Publish structured robotics case studies with BOM, problem statement, architecture notes, and **Remix** support.
  - **Engineer Directory & Real-Time Messaging:** Follow engineers, send/accept connection requests, and chat via connection-gated real-time Firestore messaging.
  - **Robo Opportunities & Admin Moderation:** Discover competitions/hackathons/articles, submit new opportunities, and review submissions in the Admin queue.

### 9. User Panel & Live Telemetry (`/me`)
- **Tech:** React, TypeScript, Recharts (`LineChart`, `PieChart`), LocalStorage Persistence (`src/routes/me.tsx`, `src/components/zrobo/UserTelemetrySection.tsx`, `src/lib/telemetry.ts`)
- **Capabilities:**
  - **Live Time & Weekly Attendance:** Real-time ticking clock (`LiveClockDisplay`), active days this week (`X / 7`), and 7-day streak strip.
  - **Streak Mastery Challenges:** `7-Day` (+100 pts), `1-Month` (+500 pts), `6-Month` (+2,500 pts), and `1-Year` (+10,000 pts) challenges.
  - **Quiz Bonus Points (`>7` Questions):** Automatic bonus points (`+50` base + `+15` per extra correct answer) whenever a student scores above 7 in chapter quizzes.
  - **Study / Engagement Ratio:** Tracks study time vs. portal/community time across all routes.
  - **Weekly Line Graph & Feature Pie Chart:** Visualizes daily active minutes over 7 days and highlights the `#1` most-used feature.
  - **Monthly-Reset Daily Time Log:** Records exact daily active time and automatically resets the monthly log at the start of each new month.

---

## 💡 Why Judges & Educators Love ZRobo

- **Zero-Friction Learning:** Everything runs in the browser. No software installation, no heavy PC requirements, and no burning real components.
- **Embedded AI Mentorship:** Students never have to leave the tab to ask ChatGPT or search Google. Both the **AI Neural Tutor** and **Active Zoro Circuit Mentor** inspect live circuits, images, and code directly.
- **True Engineering Depth:** Covers topics usually locked behind expensive university curricula—from logic gates, PWM, and breadboard ERC to inverse kinematics, SAT collision physics, PID tuning, and ROS 2 architecture.
- **Production Hardening & Accessibility:** Deployed on Cloudflare Workers with HTTP security headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`), immutable static asset caching, `sitemap.xml`, `robots.txt`, `llms.txt`, JSON-LD structured data, and keyboard skip-navigation support.

---

## 🛠️ Quick Commands

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Type-check & run unit tests (32 tests across 5 Vitest suites)
npx tsc --noEmit
npx vitest run

# Build for production (client + Cloudflare Worker server)
npm run build

# Deploy to Cloudflare Workers
npx wrangler deploy
```

> **Environment Variables:** Configure `.env` locally with `GEMINI_API_KEY`, `GEMINI_CIRCUIT_API_KEY`, and Supabase keys (`.env` is gitignored and never committed).

---

## 🌐 Live Access

- **Live URL:** [https://zrobo.tasnimarian.workers.dev](https://zrobo.tasnimarian.workers.dev)
- **Built for:** International AI Builders Congress — CloudCamp & Daffodil International University (2026)
- **Author:** Md. Tasnim Anam Arian (`tasnimarian2007`)
