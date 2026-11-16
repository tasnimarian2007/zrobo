import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/zrobo/AppShell";
import {
  Box,
  Eye,
  Layers,
  Radio,
  Cpu,
  RotateCw,
  Sparkles,
  Info,
  Maximize2,
  CheckCircle2,
} from "lucide-react";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        alt?: string;
        "camera-controls"?: boolean;
        "touch-action"?: string;
        "auto-rotate"?: boolean;
        "shadow-intensity"?: string | number;
        exposure?: string | number;
        ar?: boolean;
        poster?: string;
        "environment-image"?: string;
        "skybox-image"?: string;
        "tone-mapping"?: string;
        "lighting-color"?: string;
      };
    }
  }
}

export const Route = createFileRoute("/playground")({
  head: () => ({ meta: [{ title: "3D Robot Playground — ZRobo" }] }),
  component: PlaygroundPage,
});

type SegmentKey = "microcontroller" | "sensors" | "discrete" | "actuators";
type BoardKey =
  | "uno"
  | "esp32"
  | "pico"
  | "hcsr04"
  | "tcrt5000"
  | "ldr"
  | "dht11"
  | "mpu6050"
  | "resistor"
  | "electrolytic_capacitor"
  | "led_5mm"
  | "diode"
  | "push_button"
  | "potentiometer"
  | "breadboard"
  | "jumper_male_male"
  | "jumper_male_female"
  | "buzzer"
  | "dc_motor"
  | "sg90"
  | "nema17"
  | "l298n";

function PlaygroundPage() {
  const [segment, setSegment] = useState<SegmentKey>("microcontroller");
  const [active, setActive] = useState<BoardKey>("uno");
  useEffect(() => {
    if (document.querySelector("script[data-model-viewer]")) return;
    const s = document.createElement("script");
    s.type = "module";
    s.src = "https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js";
    s.setAttribute("data-model-viewer", "true");
    document.head.appendChild(s);
  }, []);

  const boards = {
    uno: {
      title: "Arduino UNO",
      src: "/models/arduino_uno_low_poly.glb",
      alt: "Interactive 3D model of an Arduino UNO board",
      hint: "Drag to rotate. Pinch or scroll to zoom into the board.",
      specsLabel: "Arduino UNO — Key Hardware",
      specs: [
        "ATmega328P microcontroller (the brain)",
        "14 digital I/O pins (6 PWM-capable)",
        "6 analog input pins",
        "USB-B port for power & programming",
        "5V regulator + barrel jack (7–12V in)",
      ],
    },
    esp32: {
      title: "ESP32 (WROOM)",
      src: "https://sketchfab.com/models/a09ed2e58a4248ffb1ab5e6597754f18/embed",
      alt: "Interactive 3D model of a NodeMCU ESP32",
      hint: "Drag to rotate. Use scroll to zoom into the module.",
      specsLabel: "ESP32 — Key Hardware",
      specs: [
        "Dual-core Xtensa CPU up to 240 MHz",
        "Built-in Wi-Fi + Bluetooth / BLE",
        "Operates strictly on 3.3V logic",
        "30+ GPIO pins with PWM, ADC, DAC, I2C, SPI",
        "Micro-USB for power & programming",
      ],
    },
    pico: {
      title: "Raspberry Pi Pico",
      src: "https://sketchfab.com/models/70f1136808f44fb3956fcfcabe697141/embed?ui_theme=dark",
      alt: "Interactive 3D model of a Raspberry Pi Pico",
      hint: "Drag to rotate. Use scroll to zoom into the board.",
      specsLabel: "Raspberry Pi Pico — Key Hardware",
      specs: [
        "RP2040 dual-core Arm Cortex-M0+ @ 133 MHz",
        "264 KB SRAM + 2 MB onboard QSPI flash",
        "26 multi-function GPIO pins (3 ADC, 16 PWM)",
        "USB 1.1 for power & mass-storage programming",
        "Micro-USB port — drag-and-drop firmware loading",
      ],
    },
    hcsr04: {
      title: "HC-SR04",
      src: "/models/hc_sr04_ultrasonic.glb",
      alt: "Interactive 3D model of an HC-SR04 ultrasonic distance sensor",
      hint: "Drag to rotate. Pinch or scroll to zoom into the sensor.",
      specsLabel: "HC-SR04 — Key Hardware",
      specs: [
        "Ultrasonic distance sensor (2 cm – 400 cm range)",
        "Operating voltage: 5V DC, ~15 mA current draw",
        "4 pins: VCC, Trig, Echo, GND",
        "Measurement angle: ~15°, accuracy ±3 mm",
        "40 kHz ultrasonic burst — uses time-of-flight",
      ],
    },
    tcrt5000: {
      title: "TCRT5000",
      src: "/models/tcrt5000_module.glb",
      alt: "Interactive 3D model of a TCRT5000 IR line tracker sensor",
      hint: "Drag to rotate. Pinch or scroll to zoom into the IR sensor.",
      specsLabel: "TCRT5000 — Key Hardware",
      specs: [
        "Reflective IR sensor — pairs IR LED + phototransistor",
        "Detection range: ~1 mm to 25 mm (line-following sweet spot)",
        "Operating voltage: 3.3V – 5V DC",
        "Outputs: digital (DO) + analog (AO) on the module",
        "Onboard LM393 comparator with adjustable threshold pot",
      ],
    },
    ldr: {
      title: "LDR Module",
      src: "/models/ldr_module.glb",
      alt: "Interactive 3D model of an LDR (Light Dependent Resistor) photoresistor module",
      hint: "Drag to rotate. Pinch or scroll to zoom into the sensor.",
      specsLabel: "LDR Module — Key Hardware",
      specs: [
        "Light Dependent Resistor (photoresistor) — resistance drops as light rises",
        "Operating voltage: 3.3V – 5V DC",
        "Outputs: digital (DO) + analog (AO) for light intensity",
        "Onboard LM393 comparator with adjustable threshold pot",
        "Great for ambient light sensing, day/night detection, line-following",
      ],
    },
    dht11: {
      title: "DHT11",
      src: "https://sketchfab.com/models/77a5f7b07f3740678a8cf3edab612723/embed",
      alt: "Interactive 3D model of a DHT11 temperature and humidity sensor",
      hint: "Drag to rotate. Use scroll to zoom into the sensor.",
      specsLabel: "DHT11 — Key Hardware",
      specs: [
        "Digital temperature + humidity sensor in one package",
        "Temperature range: 0–50 °C (±2 °C accuracy)",
        "Humidity range: 20–90% RH (±5% accuracy)",
        "Operating voltage: 3.3V – 5V DC, single-wire digital output",
        "Sampling rate: 1 reading per second (1 Hz)",
      ],
    },
    mpu6050: {
      title: "MPU6050",
      src: "https://sketchfab.com/models/b0da9e02dbdc4074aeca63accee69186/embed",
      alt: "Interactive 3D model of an MPU6050 accelerometer and gyroscope module",
      hint: "Drag to rotate. Use scroll to zoom into the module.",
      specsLabel: "MPU6050 — Key Hardware",
      specs: [
        "3-axis accelerometer + 3-axis gyroscope in one chip",
        "I2C / SPI interface for communication",
        "Operating voltage: 3.3V – 5V DC",
        "Built-in Digital Motion Processor (DMP) for sensor fusion",
        "Widely used for motion tracking, robotics, and drone stabilization",
      ],
    },
    resistor: {
      title: "Resistor",
      src: "/models/resistor.glb",
      alt: "Interactive 3D model of a through-hole resistor",
      hint: "Drag to rotate. Pinch or scroll to zoom into the component.",
      specsLabel: "Resistor — Key Hardware",
      specs: [
        "Passive 2-terminal component that limits current flow",
        "Value measured in ohms (Ω) — read via color band code",
        "Typical tolerances: ±1% (4-band), ±5% (gold), ±10% (silver)",
        "Power ratings: 1/8 W, 1/4 W, 1/2 W, 1 W (through-hole common)",
        "Used for current limiting, voltage division, and pull-up / pull-down",
      ],
    },
    electrolytic_capacitor: {
      title: "Electrolytic Capacitor",
      src: "https://sketchfab.com/models/1091103af3204765b519be8e04ffec90/embed",
      alt: "Interactive 3D model of an electrolytic capacitor",
      hint: "Drag to rotate. Use scroll to zoom into the component.",
      specsLabel: "Electrolytic Capacitor — Key Hardware",
      specs: [
        "Polarized capacitor with high capacitance per unit volume",
        "Capacitance range: 1 µF to several thousand µF (common: 10 µF – 1000 µF)",
        "Voltage rating: 6.3 V to 450 V — always choose above circuit voltage",
        "Anode (+) and cathode (−) marked; reverse polarity can damage or explode",
        "Used for power supply filtering, coupling, decoupling, and energy storage",
      ],
    },
    led_5mm: {
      title: "5mm LED",
      src: "https://sketchfab.com/models/aa96ce364eff4e869f50d20d04677034/embed",
      alt: "Interactive 3D model of a 5mm red LED",
      hint: "Drag to rotate. Use scroll to zoom into the LED.",
      specsLabel: "5mm LED — Key Hardware",
      specs: [
        "Light-emitting diode — emits light when forward biased",
        "Typical forward voltage: 1.8 V – 2.2 V (red), ~20 mA operating current",
        "Clear / diffused 5 mm epoxy lens; long lead = anode (+)",
        "Must use a current-limiting resistor to prevent burnout",
        "Common in indicator lamps, displays, and low-power lighting",
      ],
    },
    diode: {
      title: "Diode",
      src: "https://sketchfab.com/models/053abfdf28cf45b29eddc119120f198b/embed",
      alt: "Interactive 3D model of a light-emitting diode (LED)",
      hint: "Drag to rotate. Use scroll to zoom into the diode.",
      specsLabel: "Diode — Key Hardware",
      specs: [
        "Semiconductor device allowing current flow in one direction only",
        "Forward voltage drop: ~0.7 V (silicon), ~0.3 V (Schottky), ~2 V (LED)",
        "Anode (+) and cathode (−) — cathode band marks negative side",
        "Used for rectification, signal clipping, reverse polarity protection",
        "Must not exceed maximum reverse voltage or forward current ratings",
      ],
    },
    push_button: {
      title: "Push Button",
      src: "https://sketchfab.com/models/caa7bb6a632249daa4032eb7f7eaa1e5/embed",
      alt: "Interactive 3D model of a two-pin tactile push button",
      hint: "Drag to rotate. Use scroll to zoom into the button.",
      specsLabel: "Push Button — Key Hardware",
      specs: [
        "Momentary tactile switch — closes circuit only while pressed",
        "Two-pin through-hole or surface-mount package",
        "Typical lifespan: 100,000 – 1,000,000 actuations",
        "Operating voltage: up to 12 V DC, current rating ~50 mA",
        "Used for reset, user input, mode selection, and triggering events",
      ],
    },
    potentiometer: {
      title: "Potentiometer",
      src: "https://sketchfab.com/models/a4cab519bdab46b580a5c9bd172fbeef/embed",
      alt: "Interactive 3D model of a 10K potentiometer",
      hint: "Drag to rotate. Use scroll to zoom into the potentiometer.",
      specsLabel: "Potentiometer — Key Hardware",
      specs: [
        "Three-terminal variable resistor — adjustable voltage divider",
        "Common values: 1K, 5K, 10K, 100K ohms",
        "Rotary shaft or trimmer form factor",
        "Wiper position sets resistance ratio between CW and CCW terminals",
        "Used for tuning, calibration, volume control, and sensor thresholds",
      ],
    },
    breadboard: {
      title: "Breadboard",
      src: "https://sketchfab.com/models/2896ec32409241e1b2085bddce8a7235/embed",
      alt: "Interactive 3D model of a solderless breadboard",
      hint: "Drag to rotate. Use scroll to zoom into the breadboard.",
      specsLabel: "Breadboard — Key Hardware",
      specs: [
        "Solderless prototyping board with spring-clip connection grid",
        "Rows and columns of interconnected metal clips underneath",
        "Standard pitch: 2.54 mm (0.1 inch) — fits DIP ICs and through-hole parts",
        "Power rails along the edges: dual supply rails for easy power distribution",
        "Reusable — ideal for temporary circuits, testing, and education",
      ],
    },
    jumper_male_male: {
      title: "JumperWire (Male to Male)",
      src: "https://sketchfab.com/models/afed8ad2c91947049b87712cf760758f/embed",
      alt: "Interactive 3D model of a male-to-male jumper wire",
      hint: "Drag to rotate. Use scroll to zoom into the jumper wire.",
      specsLabel: "JumperWire (Male to Male) — Key Hardware",
      specs: [
        "Male-to-male pin header connector on both ends",
        "Flexible stranded wire with PVC insulation",
        "Typical lengths: 10 cm, 20 cm, 30 cm",
        "Used for breadboard connections and module linking",
        "Color-coded insulation for easy circuit tracing",
      ],
    },
    jumper_male_female: {
      title: "JumperWire (Male to Female)",
      src: "https://sketchfab.com/models/04a9112bf62e436193827fbc6ed5a534/embed",
      alt: "Interactive 3D model of a male-to-female jumper wire",
      hint: "Drag to rotate. Use scroll to zoom into the jumper wire.",
      specsLabel: "JumperWire (Male to Female) — Key Hardware",
      specs: [
        "Male pin on one end, female socket on the other",
        "Flexible stranded wire with PVC insulation",
        "Typical lengths: 10 cm, 20 cm, 30 cm",
        "Used to connect male headers to female sockets or sensors",
        "Color-coded insulation for easy circuit tracing",
      ],
    },
    buzzer: {
      title: "Buzzer Module",
      src: "https://sketchfab.com/models/e5890a29eaec43ba93de8a5100275632/embed",
      alt: "Interactive 3D model of an Arduino buzzer module",
      hint: "Drag to rotate. Use scroll to zoom into the buzzer module.",
      specsLabel: "Buzzer Module — Key Hardware",
      specs: [
        "Active/passive piezo buzzer for audio feedback and alerts",
        "Operating voltage: 3.3V – 5V DC",
        "Frequency range: 2 kHz – 5 kHz (adjustable on passive types)",
        "Single I/O pin control — digital HIGH to activate (active type)",
        "Used for alarms, notifications, tones, and interactive feedback",
      ],
    },
    dc_motor: {
      title: "DC Motor",
      src: "https://sketchfab.com/models/53cf8b9b454047d5bb3ceec11bed6f9c/embed",
      alt: "Interactive 3D model of a DC motor",
      hint: "Drag to rotate. Use scroll to zoom into the motor.",
      specsLabel: "DC Motor — Key Hardware",
      specs: [
        "Brushed DC motor — converts electrical energy into mechanical rotation",
        "Operating voltage: 3V – 12V DC (common hobby range)",
        "Speed proportional to voltage; direction reverses with polarity swap",
        "Stall current can be 5–10x running current — use driver or H-bridge",
        "Used in wheels, fans, pumps, conveyors, and small robotics projects",
      ],
    },
    sg90: {
      title: "SG90 Micro Servo",
      src: "https://sketchfab.com/models/863b04f543a94b82ad5f660aafd997de/embed",
      alt: "Interactive 3D model of an SG90 micro servo motor",
      hint: "Drag to rotate. Use scroll to zoom into the servo.",
      specsLabel: "SG90 Micro Servo — Key Hardware",
      specs: [
        "9g micro servo motor — widely used in small robotics and RC projects",
        "Operating voltage: 4.8V – 6V DC",
        "Torque: ~1.8 kgf·cm at 4.8V, ~2.5 kgf·cm at 6V",
        "Rotation range: 180° (or 360° continuous modification)",
        "Control via PWM pulse: 1 ms = 0°, 1.5 ms = 90°, 2 ms = 180°",
      ],
    },
    nema17: {
      title: "NEMA 17 Stepper Motor",
      src: "https://sketchfab.com/models/b970d52c4b554768a1b576cb381abf07/embed",
      alt: "Interactive 3D model of a NEMA 17 stepper motor",
      hint: "Drag to rotate. Use scroll to zoom into the motor.",
      specsLabel: "NEMA 17 Stepper Motor — Key Hardware",
      specs: [
        "Standard NEMA 17 frame size: 42 mm × 42 mm face (1.7 inch)",
        "Step angle: 1.8° per step (200 steps per revolution)",
        "Holding torque: 40–80 N·cm depending on model length",
        "Rated current: 0.4 A – 2 A per phase (4-, 6-, or 8-wire)",
        "Used in 3D printers, CNC machines, laser engravers, and precision positioning systems",
      ],
    },
    l298n: {
      title: "L298N Motor Driver",
      src: "https://sketchfab.com/models/d0855802156c46539d7c2eaf96600c16/embed",
      alt: "Interactive 3D model of an L298N H-bridge motor driver",
      hint: "Drag to rotate. Use scroll to zoom into the driver board.",
      specsLabel: "L298N Motor Driver — Key Hardware",
      specs: [
        "Dual H-bridge motor driver — controls 2 DC motors or 1 stepper",
        "Input voltage: 5V – 35V DC (onboard 5V regulator when jumper set)",
        "Peak current: 2A per channel (3A non-repetitive)",
        "Logic levels: 5V TTL / CMOS compatible (ENA, ENB, IN1–IN4)",
        "Built-in flyback diodes, heat sink, and screw terminals for motors & power",
      ],
    },
  } as const;

  const segments: Record<SegmentKey, { label: string; boards: readonly BoardKey[] }> = {
    microcontroller: { label: "Microcontroller", boards: ["uno", "esp32", "pico"] },
    sensors: { label: "Sensors", boards: ["hcsr04", "tcrt5000", "ldr", "dht11", "mpu6050"] },
    discrete: {
      label: "Discrete Components",
      boards: [
        "resistor",
        "electrolytic_capacitor",
        "led_5mm",
        "diode",
        "push_button",
        "potentiometer",
        "breadboard",
        "jumper_male_male",
        "jumper_male_female",
        "buzzer",
      ],
    },
    actuators: { label: "Actuators & Drivers", boards: ["dc_motor", "sg90", "nema17", "l298n"] },
  };
  const board = boards[active];
  const currentSegment = segments[segment];

  return (
    <AppShell activeTab="playground">
      <div className="space-y-6 pb-16">
        {/* ==================================================================== */}
        {/* HERO COMMAND DECK & SEGMENT SWITCHER                                 */}
        {/* ==================================================================== */}
        <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card/60 p-6 backdrop-blur-xl shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className="grid h-12 w-12 place-items-center rounded-2xl border-2 text-2xl"
                style={{
                  borderColor: "var(--neon-cyan)",
                  boxShadow: "0 0 15px rgba(0, 242, 254, 0.4)",
                  background: "oklch(0.18 0.04 270 / 0.8)",
                }}
              >
                🔬
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-foreground">
                    3D Spatial Hardware Lab
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                    <Radio className="h-2.5 w-2.5 animate-pulse text-primary" />
                    DIGITAL TWIN
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Interactive CAD models, pinout topologies & engineering datasheets for robotics hardware
                </p>
              </div>
            </div>

            {/* Segment Selector Tabs */}
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-background/50 p-1.5 backdrop-blur-md">
              {(Object.keys(segments) as SegmentKey[]).map((k) => {
                const isCurrent = segment === k;
                return (
                  <button
                    key={k}
                    onClick={() => {
                      setSegment(k);
                      setActive(segments[k].boards[0]);
                    }}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all duration-200 ${
                      isCurrent
                        ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(0,242,254,0.4)]"
                        : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    }`}
                  >
                    {segments[k].label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* WIDESCREEN DUAL-PANEL 3D WORKSPACE                                   */}
        {/* ==================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ------------------------------------------------------------------ */}
          {/* LEFT PANEL: CATALOG LIST & HARDWARE SPECS (4 cols)                 */}
          {/* ------------------------------------------------------------------ */}
          <div className="lg:col-span-4 space-y-5">
            {/* Component Catalog List */}
            <div className="rounded-3xl border border-white/10 bg-card/50 p-5 backdrop-blur-xl shadow-md">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <p className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                  <Layers className="h-4 w-4" />
                  {currentSegment.label}
                </p>
                <span className="font-mono text-xs text-muted-foreground">
                  {currentSegment.boards.length} components
                </span>
              </div>

              <ul className="mt-3.5 max-h-[340px] space-y-1.5 overflow-y-auto pr-1">
                {currentSegment.boards.map((k, i) => {
                  const isActive = active === k;
                  return (
                    <li key={k}>
                      <button
                        onClick={() => setActive(k)}
                        className={`group flex w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200 ${
                          isActive
                            ? "border-primary bg-primary/15 text-foreground shadow-[0_0_15px_rgba(0,242,254,0.2)]"
                            : "border-white/5 bg-background/30 text-muted-foreground hover:border-white/15 hover:bg-card/70 hover:text-foreground"
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold tabular-nums ${
                            isActive
                              ? "bg-primary text-primary-foreground font-black"
                              : "bg-muted/40 text-muted-foreground"
                          }`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="flex-1 truncate text-xs sm:text-sm font-semibold">
                          {boards[k].title}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider ${
                            isActive ? "text-primary" : "text-muted-foreground/60"
                          }`}
                        >
                          {isActive ? "● Active" : "Inspect"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Hardware Engineering Specifications Card */}
            <div className="rounded-3xl border border-white/10 bg-card/50 p-5 backdrop-blur-xl shadow-md">
              <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                <Cpu className="h-4 w-4 text-secondary" />
                <h3 className="font-heading text-sm font-bold text-foreground">
                  {board.specsLabel}
                </h3>
              </div>

              <ul className="mt-3.5 space-y-2 text-xs text-foreground/90 leading-relaxed">
                {board.specs.map((s, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-white/5 bg-background/30 p-2.5"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* RIGHT PANEL: 3D VIEWPORT & TELEMETRY CONTROLS (8 cols)             */}
          {/* ------------------------------------------------------------------ */}
          <div className="lg:col-span-8 space-y-4">
            <div
              key={active}
              className="relative overflow-hidden rounded-3xl border border-cyan-500/40 bg-[#0A1226]/85 backdrop-blur-2xl shadow-[0_0_35px_rgba(6,182,212,0.18)]"
            >
              {/* Viewport Top Bar */}
              <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/60 px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-extrabold text-cyan-400">
                    [3D_TWIN]
                  </span>
                  <span className="font-heading text-sm font-bold text-white font-display">
                    {board.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <RotateCw className="h-3.5 w-3.5 text-cyan-400 animate-spin" style={{ animationDuration: "12s" }} />
                  <span className="hidden sm:inline">360° SPATIAL RENDER</span>
                </div>
              </div>

              {/* 3D Canvas / iframe */}
              <div className="relative w-full h-[400px] lg:h-[540px] bg-[#030610] flex items-center justify-center hud-corner-box">
                {active === "esp32" ||
                active === "pico" ||
                active === "dht11" ||
                active === "mpu6050" ||
                active === "electrolytic_capacitor" ||
                active === "led_5mm" ||
                active === "diode" ||
                active === "push_button" ||
                active === "potentiometer" ||
                active === "breadboard" ||
                active === "jumper_male_male" ||
                active === "jumper_male_female" ||
                active === "buzzer" ||
                active === "dc_motor" ||
                active === "sg90" ||
                active === "nema17" ||
                active === "l298n" ? (
                  <iframe
                    title={board.alt}
                    src={board.src}
                    frameBorder={0}
                    allowFullScreen
                    allow="autoplay; fullscreen; xr-spatial-tracking"
                    style={{
                      width: "100%",
                      height: "100%",
                      backgroundColor: "transparent",
                      display: "block",
                    }}
                  />
                ) : (
                  <model-viewer
                    src={board.src}
                    alt={board.alt}
                    camera-controls
                    touch-action="none"
                    auto-rotate
                    shadow-intensity="1"
                    exposure="1.1"
                    environment-image="neutral"
                    tone-mapping="neutral"
                    style={{
                      width: "100%",
                      height: "100%",
                      backgroundColor: "#070A12",
                      ...(active === "tcrt5000"
                        ? {
                            filter: "saturate(1.4) contrast(1.15) brightness(1.1) hue-rotate(195deg)",
                          }
                        : {}),
                    }}
                  />
                )}
              </div>

              {/* Viewport Control Strip & Hints */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/10 bg-background/60 px-5 py-3 text-xs">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Info className="h-3.5 w-3.5 text-primary" />
                  {board.hint}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground/80">
                  Left-Click: Orbit • Right-Click: Pan • Scroll: Zoom
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
