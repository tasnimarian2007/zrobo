# ⚡ ZRobo — The Autonomous AI Robotics Academy

[![Live Demo](https://img.shields.io/badge/Live%20Demo-zrobo.tasnimarian.workers.dev-00f2fe?style=for-the-badge&logo=cloudflare)](https://zrobo.tasnimarian.workers.dev)
[![React](https://img.shields.io/badge/React-19.2-61dafb?style=for-the-badge&logo=react)](https://react.dev)
[![TanStack](https://img.shields.io/badge/TanStack-Start%20%26%20Router-ff4154?style=for-the-badge&logo=tanstack)](https://tanstack.com)
[![Cloudflare Workers](https://img.shields.io/badge/Edge%20Runtime-Cloudflare%20Workers-f38020?style=for-the-badge&logo=cloudflare)](https://workers.cloudflare.com)
[![Google Gemini](https://img.shields.io/badge/AI%20Core-Gemini%20Flash-4285f4?style=for-the-badge&logo=google)](https://deepmind.google/technologies/gemini/)

> **Democratizing Robotics Education:** A free, interactive robotics engineering platform combining 3D component digital twins, lag-free simulation labs, and an embedded AI Neural Tutor to teach hardware, electronic mechanisms, and code without requiring expensive physical kits.

---

## 🌟 Key Features

### 1. 🔬 Interactive 3D Component Studio
Inspect true-to-life 3D digital twins of sensors, microcontrollers (Arduino, ESP32, STM32), and actuators. Learn exact pinouts, voltage tolerances, and electrical physics before buying or wiring physical hardware.

### 2. ⚡ Lag-Free Real-Time Simulation Labs
Test real scientific equations and circuit mechanisms in real time:
- **3-DOF Robotic Arm Inverse Kinematics:** Live Cartesian coordinate solving and joint angle visualization.
- **DC Motor H-Bridge Driver:** Directional truth-table simulation and back-EMF analysis.
- **PWM Speed & Oscilloscope:** Real-time duty-cycle square-wave generation.
- **Ultrasonic Sonar Simulator:** Real-time speed-of-sound time-of-flight waveform calculations: $\text{Distance} = \frac{\text{Time} \times 343\,\text{m/s}}{2}$.
- **Digital Logic Gates Bench:** Visual AND, OR, NAND, NOR, and XOR gate testing.

### 3. 🧠 Embedded AI Neural Tutor (Gemini-Powered)
An in-context robotics mentor accessible from every lesson and workbench.
- Understands robotics acronyms (e.g., LFR $\rightarrow$ Line Follower Robot).
- Evaluates queries through the engineering pipeline: **Sense $\rightarrow$ Think $\rightarrow$ Act**.
- Mandates electrical safety guidelines (common ground rails, pull-up resistors, flyback protection).

### 4. 🗺️ Gamified Interactive Skill Tree
Explore a step-by-step curriculum track from introductory robotics fundamentals up to advanced kinematics, autonomous navigation, and ROS 2 architecture. Earn XP and unlock engineering achievements.

---

## 🛠️ Tech Stack & Architecture

- **Frontend & Routing:** React 19, TanStack Start (SSR), TanStack Router
- **3D & Visualization:** Three.js, HTML5 WebGL Canvas, Recharts, Lucide Icons
- **Styling:** Tailwind CSS with a futuristic cyber-dark aesthetic
- **AI & Reasoning:** Google Gemini API (Gemini Flash) with structured RAG chunking
- **Backend & Auth:** Supabase PostgreSQL with anonymous & Google authentication
- **Edge Infrastructure:** Cloudflare Workers Serverless Edge Runtime

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js 20+ installed
- npm or bun

### Installation
```bash
# Clone the repository
git clone https://github.com/tasnimarian2007/zrobo.git
cd zrobo

# Install dependencies
npm install

# Start development server
npm run dev
```

### Production Build & Deployment
```bash
# Build production bundle
npm run build

# Deploy to Cloudflare Workers
npx wrangler deploy
```

---

## 🌐 Live Platform
Experience ZRobo live in production:  
👉 **[https://zrobo.tasnimarian.workers.dev](https://zrobo.tasnimarian.workers.dev)**

---

## 📜 License
Built with passion for the **AI Builders Competition** by CloudCamp & Daffodil International University.
All rights reserved © 2026 ZRobo Team.
