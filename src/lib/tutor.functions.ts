import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CURRICULUM } from "@/data/curriculum";
import { COMPONENTS_DATA } from "@/data/componentsData";
import { getServerEnv } from "./serverEnv";

const ZROBO_CURRICULUM_INDEX = CURRICULUM.map(
  (ch) =>
    `- Chapter ${ch.id} — ${ch.title}: ${ch.lessons
      .map((l) => `${l.id} "${l.title}" (/lesson/${l.id})`)
      .join(", ")}`
).join("\n");

const ZROBO_COMPONENTS_INDEX = COMPONENTS_DATA.map(
  (c) => `${c.name} (/components/${c.id})`
).join(", ");

const ZROBO_PLATFORM_GUIDE = `
ZROBO PLATFORM DIRECTORY (You ARE inside the ZRobo website — ALWAYS guide Cadets to these exact pages when relevant, using markdown links like [Lesson 3.2](/lesson/3.2) or [Arduino Uno R3](/components/arduino-uno)):

1. **Core Website Features & Routes**:
   - **Home Launchpad** (\`/\`): Command dashboard & progress overview.
   - **Interactive Roadmap** (\`/roadmap\`): Visual 18-chapter skill tree.
   - **Curriculum** (\`/path\`): Complete 18-chapter robotics course.
   - **Components Library** (\`/components\`): Dedicated component detail pages, pinouts, wiring & specifications.
   - **Circuit Lab** (\`/lab\`): Interactive simulators for Ohm's Law (\`/lab\`), Logic Gates (\`/lab/gates\`), Digital Logic (\`/lab/logic\`), PWM (\`/lab/pwm\`), H-Bridge (\`/lab/hbridge\`), Ultrasonic Sonar (\`/lab/sonar\`), Robotic Arm (\`/lab/arm\`), and Benchmark (\`/lab/benchmark\`).
   - **Z Circuit Simulation** (\`/z-circuit\`): Full breadboard circuit studio with deterministic electrical diagnostics and Active Zoro Mentor.
   - **Component Simulation** (\`/component-simulation\`): 15-lesson interactive Arduino UNO R3 isometric hardware simulator.
   - **3D Studio** (\`/playground\`): 3D hardware model viewer & assembly.
   - **Robo Playground** (\`/robo-playground\`): 3D differential-drive rover & ultrasonic sensor arena simulation.
   - **Z Project (Hands-On Builds with Sensei Zoro)** (\`/zproject\`):
     - Project 01: Obstacle Avoiding Robot (\`/zproject-obstacle-avoiding\`)
     - Project 02: Line Following Robot (\`/zproject-line-following\`)
     - Project 03: Bluetooth Controlled RC Robot Car (\`/zproject-bluetooth-rc\`)
   - **ZRobo Connect** (\`/connect\`): Global robotics community, project showcase, engineer directory & real-time messaging.
   - **User Panel** (\`/me\`): Cadet profile, live telemetry, streak challenges, weekly/feature charts & XP.

2. **Components Library Index**:
${ZROBO_COMPONENTS_INDEX}

3. **18-Chapter Curriculum Index**:
${ZROBO_CURRICULUM_INDEX}
`;

try {
  process.loadEnvFile?.();
} catch {}

const AttachmentSchema = z.object({
  kind: z.enum(["image", "file"]),
  name: z.string().max(160),
  mimeType: z.string().max(120),
  dataUrl: z.string().max(8_000_000).optional(),
  textContent: z.string().max(60_000).optional(),
});

const FlexibleItemSchema = z.object({
  role: z.string(),
  content: z.string().optional(),
  text: z.string().optional(),
});

const InputSchema = z.union([
  z.object({
    message: z.string(),
    history: z.array(FlexibleItemSchema).optional(),
    attachments: z.array(AttachmentSchema).max(6).optional(),
  }),
  z.object({
    messages: z.array(FlexibleItemSchema).min(1),
    attachments: z.array(AttachmentSchema).max(6).optional(),
  }),
]);

const DOMAIN_FALLBACKS: Record<string, string> = {
  lfr: "**Line Follower Robot (LFR)**:\n\nA Line Follower Robot is an autonomous mobile robot engineered to detect and track a high-contrast path (typically a black line on a white surface, or vice versa).\n\n### 1. Key Subsystems:\n- **Perception (Sensors)**: Array of 3 to 8 Infrared (IR) reflectance sensors (phototransistor + IR LED). Dark surfaces absorb IR light (low reflection), while bright surfaces bounce IR back (high reflection).\n- **Processing (The Brain)**: Microcontroller (Arduino Uno/Nano, ESP32, STM32, RP2040) sampling sensor inputs at high refresh rates (>100 Hz).\n- **Actuation (Drive)**: Dual DC gearmotors configured with **differential drive** (adjusting left and right wheel speeds independently to steer).\n- **Power & Driving**: H-Bridge motor driver (L298N, DRV8833, TB6612FNG) handling motor stall currents with separate battery power.\n\n### 2. Steering & Control Algorithms:\n- **Bang-Bang (Threshold Switching)**: Hard turns whenever a sensor triggers. Simple to code, but causes jerky oscillation.\n- **PID Control**: Computes steering error based on sensor weights (`error = Kp*e + Ki*∫e + Kd*de/dt`), applying precise differential PWM to keep the robot centered on curves.\n\n```cpp\n// Simple Differential Steering Correction\nint error = readSensorArrayError();\nint correction = Kp * error + Kd * (error - lastError);\nsetMotorSpeed(LEFT, baseSpeed - correction);\nsetMotorSpeed(RIGHT, baseSpeed + correction);\n```",
  ohm: "Ohm's Law states that Voltage (V) across a conductor is directly proportional to Current (I) and Resistance (R): **V = I × R**.\n\n- **Voltage (V)**: Electrical potential difference (Volts)\n- **Current (I)**: Flow rate of electrical charge (Amperes)\n- **Resistance (R)**: Opposition to current flow (Ohms Ω)\n\n*Example*: To run an LED with forward drop 2.0V from a 5V supply at 20mA (0.02A):\n`R = (5V - 2.0V) / 0.02A = 150Ω`.",
  pid: "**PID (Proportional, Integral, Derivative) Control** stabilizes robotic actuators toward a target setpoint:\n\n1. **P (Proportional)**: Corrects based on current error (`Kp × error`). High P gives snappy response but can overshoot.\n2. **I (Integral)**: Eliminates steady-state error by accumulating past error (`Ki × ∫error dt`).\n3. **D (Derivative)**: Dampens oscillations by reacting to error rate of change (`Kd × d(error)/dt`).\n\n*Rule of thumb*: Tune Kp first until the system oscillates gently, then add Kd to dampen overshoot, and Ki to eliminate steady-state offset.",
  i2c: "**I2C vs SPI vs UART Summary**:\n\n- **I2C**: 2 wires (SDA, SCL), addressable up to 127 devices, speeds 100 kHz - 400 kHz. Perfect for multiple slow sensors (IMU, OLED, RTC).\n- **SPI**: 4 wires (MOSI, MISO, SCK, CS), synchronous, full-duplex, very fast (10-50+ MHz). Best for displays, SD cards, and high-rate sensors.\n- **UART**: 2 wires (TX, RX), asynchronous point-to-point, baud rates (9600 - 115200). Common for GPS, Bluetooth modules, and serial debugging.",
  kinematics: "**Robotics Kinematics**:\n\n- **Forward Kinematics (FK)**: Given joint angles (θ₁, θ₂, θ₃), calculate end-effector Cartesian position `(X, Y, Z)`.\n- **Inverse Kinematics (IK)**: Given target Cartesian position `(X, Y, Z)`, solve for necessary joint angles (θ₁, θ₂, θ₃). Commonly solved with trigonometric geometric equations or iterative Jacobian matrices.",
  ros: "**ROS 2 Core Architecture**:\n\n- **Nodes**: Independent modular executable processes handling dedicated tasks (e.g., camera driver, motor controller).\n- **Topics**: Asynchronous publish/subscribe message streams for continuous sensor streaming (e.g. `/cmd_vel`, `/scan`).\n- **Services**: Synchronous request/reply RPC for atomic commands (e.g. `calibrate_imu`).\n- **Actions**: Asynchronous goal/feedback/result calls for long-running behaviors (e.g. `navigate_to_pose`).",
  led: "**Light Emitting Diode (LED) Engineering**:\n\nAn LED is a polarized semiconductor diode that emits light when forward-biased. **Never connect an LED directly to a 5V or 3.3V rail without a current-limiting resistor**, or thermal runaway will burn it out.\n\n### 1. Polarity:\n- **Anode (+)**: Longer leg — connects to the positive/GPIO signal.\n- **Cathode (-)**: Shorter leg (flat edge on rim) — connects to Ground (`GND`).\n\n### 2. Resistor Sizing Formula:\n`R = (V_supply - V_forward) / I_led`\n- Typical Red/Yellow LED: `V_forward ≈ 2.0V`, `I_led = 20mA (0.02A)`\n- On a **5V Arduino**: `R = (5V - 2.0V) / 0.02A = 150Ω` (use standard **220Ω** for safety)\n\n```cpp\n// Blink & PWM Brightness Control\nvoid setup() { pinMode(9, OUTPUT); }\nvoid loop() {\n  analogWrite(9, 128); // 50% duty cycle brightness\n}\n```",
  resistor: "**Resistors & Current Limiting**:\n\nResistors oppose electrical current flow (measured in Ohms `Ω`) following Ohm's Law: **V = I × R**.\n\n### Key Robotics Uses:\n- **Current Limiting**: Protecting LEDs and GPIO pins (`220Ω – 330Ω`).\n- **Pull-Up / Pull-Down**: Preventing floating digital inputs on buttons (`10kΩ`).\n- **Voltage Dividers**: Stepping down 5V signals safely for 3.3V MCUs like ESP32.",
  pwm: "**PWM (Pulse Width Modulation)**:\n\nPWM simulates analog voltage using fast digital ON/OFF pulses. The **Duty Cycle (0% – 100%)** controls average power delivered to DC motors, LEDs, and servos.\n\n- **Arduino Uno**: `analogWrite(pin, 0..255)` on `~` pins (`3, 5, 6, 9, 10, 11`).\n- **ESP32**: `ledcWrite()` with configurable frequency and up to 16-bit resolution.",
  "h-bridge": "**H-Bridge Motor Driver (L298N / TB6612FNG)**:\n\nAn H-Bridge uses 4 switching transistors in an 'H' topology to reverse polarity across a DC motor (Forward, Reverse, Brake, Coast) while isolating high motor current from your microcontroller.\n\n- **IN1 = HIGH, IN2 = LOW**: Forward\n- **IN1 = LOW, IN2 = HIGH**: Reverse\n- **ENA / PWM Pin**: Controls motor speed via PWM",
  motor: "**DC Motors, Servos & Stepper Motors**:\n\n- **DC Gearmotor**: Continuous rotation, high torque with gearbox, speed controlled by PWM + H-Bridge.\n- **Servo Motor**: Closed-loop position control (`0° – 180°`) via a 50Hz PWM pulse (`1ms – 2ms`).\n- **Stepper Motor**: Precise open-loop angular steps (`1.8°/step` = 200 steps/rev) using drivers like A4988/TMC2209.",
  servo: "**Servo Motor Control**:\n\nStandard hobby servos (SG90, MG996R) use an internal potentiometer + PID loop to hold an exact angle (`0° – 180°`) based on a **50Hz (20ms period)** PWM pulse width (`1.0ms = 0°`, `1.5ms = 90°`, `2.0ms = 180°`).\n\n*Tip*: Always power high-torque servos from an external 5V–6V BEC/regulator, never the Arduino 5V pin!",
  ultrasonic: "**HC-SR04 Ultrasonic Distance Sensor**:\n\nMeasures distance (`2cm – 400cm`) using 40kHz sound waves:\n1. Pulse `TRIG` HIGH for `10µs`.\n2. Measure `ECHO` HIGH duration (`t` in microseconds).\n3. Calculate distance: `Distance (cm) = (t × 0.0343) / 2`.",
  arduino: "**Arduino Microcontroller Basics**:\n\nArduino boards (Uno/Nano) use 5V logic (ATmega328P, 16 MHz) with 14 Digital I/O pins (`~` PWM on 6 pins) and 6 Analog inputs (`A0–A5`, 10-bit ADC `0–1023`). Ideal for beginners learning GPIO, sensors, and motor drivers.",
  esp32: "**ESP32 Microcontroller Architecture**:\n\nDual-core 240 MHz Tensilica LX6 MCU with built-in **Wi-Fi + Bluetooth BLE**, 12-bit ADC, hardware PWM on all output pins, and **strictly 3.3V GPIO logic** (never feed 5V directly into ESP32 pins!).",
  battery: "**Robotics Power & LiPo Batteries**:\n\n- **2S LiPo (7.4V nominal, 8.4V max)** or **3S LiPo (11.1V nominal, 12.6V max)** provide high discharge currents (`C-rating`) for motors.\n- Always use a **Buck Converter (LM2596 / MP1584)** to step battery voltage down cleanly to 5V/3.3V for your MCU and sensors, and keep a **common GND**.",
};

export const askTutor = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }) => {
    const geminiApiKey =
      (await getServerEnv("GEMINI_API_KEY")) ||
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_GEMINI_API_KEY) ||
      "";
    const lovableApiKey = await getServerEnv("LOVABLE_API_KEY");

    // Convert either input shape to standard OpenAI chat messages
    const chatMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
      {
        role: "system",
        content:
          "You are ZRobo Neural Tutor, an elite AI robotics engineer, embedded hardware architect, and the official guide inside the ZRobo Robotics Learning Platform. All abbreviations and questions MUST be interpreted strictly in the domain of robotics, electronics, hardware engineering, embedded microcontrollers (Arduino, ESP32, STM32, RP2040), sensors, actuators, and autonomous systems (LFR = Line Follower Robot, IMU = Inertial Measurement Unit, ESC = Electronic Speed Controller, PID = Proportional Integral Derivative). NEVER say you do not have access to the ZRobo website — you have the full ZRobo Platform Directory below. Whenever a Cadet asks about a component, topic, or whether ZRobo has a dedicated chapter, lesson, component page, simulation, or project, ALWAYS recommend the exact matching ZRobo chapter/lesson, Components Library page, Circuit Lab / Component Simulation / Robo Playground tool, or Z Project using clickable markdown links (e.g., [Lesson 3.2: Arduino Uno](/lesson/3.2), [Components Library](/components), [Component Simulation](/component-simulation)). Provide clear, intelligent engineering explanations with formulas and code snippets when helpful, formatted cleanly with GitHub-style markdown.\n\n" +
          ZROBO_PLATFORM_GUIDE,
      },
    ];

    let queryText = "";
    if ("message" in data) {
      queryText = data.message;
      if (data.history?.length) {
        for (const h of data.history) {
          const content = h.content ?? h.text ?? "";
          if (!content.trim()) continue;
          const role =
            h.role === "ai" || h.role === "model" || h.role === "assistant"
              ? "assistant"
              : "user";
          chatMessages.push({ role, content });
        }
      }
      chatMessages.push({ role: "user", content: data.message });
    } else if ("messages" in data) {
      for (const m of data.messages) {
        const content = m.content ?? m.text ?? "";
        if (!content.trim()) continue;
        const role =
          m.role === "ai" || m.role === "model" || m.role === "assistant"
            ? "assistant"
            : "user";
        chatMessages.push({ role, content });
      }
      queryText = chatMessages[chatMessages.length - 1]?.content ?? "";
    }

    const attachments = "attachments" in data ? data.attachments ?? [] : [];

    // Try Gemini API first if configured
    if (geminiApiKey) {
      try {
        if (attachments.length > 0) {
          // Use native Gemini generateContent for full multimodal inspection (images, PDFs, code/text files)
          const contents: Array<{
            role: "user" | "model";
            parts: Array<Record<string, unknown>>;
          }> = [];

          for (const msg of chatMessages.slice(1, -1)) {
            contents.push({
              role: msg.role === "assistant" ? "model" : "user",
              parts: [{ text: msg.content }],
            });
          }

          const latestParts: Array<Record<string, unknown>> = [];
          const promptText =
            queryText.trim() ||
            "Please inspect the attached image(s)/file(s) carefully in the context of robotics, circuits, and embedded engineering, and explain what you see, any issues or bugs, and recommended next steps.";
          latestParts.push({ text: promptText });

          for (const att of attachments) {
            if (att.textContent) {
              latestParts.push({
                text: `\n\n[Attached File: ${att.name} (${att.mimeType})]\n\`\`\`\n${att.textContent}\n\`\`\``,
              });
            } else if (att.dataUrl) {
              const commaIdx = att.dataUrl.indexOf(",");
              const b64 = commaIdx !== -1 ? att.dataUrl.slice(commaIdx + 1) : att.dataUrl;
              latestParts.push({
                inline_data: {
                  mime_type: att.mimeType || "image/png",
                  data: b64,
                },
              });
            }
          }

          contents.push({ role: "user", parts: latestParts });

          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                system_instruction: {
                  parts: [{ text: chatMessages[0].content }],
                },
                contents,
              }),
            }
          );

          if (res.ok) {
            const json = await res.json();
            const reply =
              json?.candidates?.[0]?.content?.parts
                ?.map((p: { text?: string }) => p.text ?? "")
                .join("")
                .trim() ?? "";
            if (reply) {
              return { reply, error: null };
            }
          } else {
            console.warn("Gemini multimodal generateContent returned status:", res.status);
          }
        } else {
          const res = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${geminiApiKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model: "gemini-2.5-flash",
                messages: chatMessages,
              }),
            }
          );

          if (res.ok) {
            const json = await res.json();
            const reply = json?.choices?.[0]?.message?.content ?? "";
            if (reply) {
              return { reply, error: null };
            }
          } else {
            console.warn("Gemini chat completion returned status:", res.status);
          }
        }
      } catch (err) {
        console.warn("Gemini chat fetch failed, attempting Lovable or domain fallback:", err);
      }
    }

    // Try Lovable gateway if configured
    if (lovableApiKey) {
      try {
        const multimodalMessages = chatMessages.map((m, idx) => {
          if (idx === chatMessages.length - 1 && attachments.length > 0) {
            const parts: Array<Record<string, unknown>> = [
              {
                type: "text",
                text:
                  m.content.trim() ||
                  "Inspect the attached image(s)/file(s) and provide engineering feedback.",
              },
            ];
            for (const att of attachments) {
              if (att.textContent) {
                parts.push({
                  type: "text",
                  text: `\n[Attached File: ${att.name}]\n\`\`\`\n${att.textContent}\n\`\`\``,
                });
              } else if (att.kind === "image" && att.dataUrl) {
                parts.push({
                  type: "image_url",
                  image_url: { url: att.dataUrl },
                });
              }
            }
            return { role: m.role, content: parts };
          }
          return m;
        });

        const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            messages: multimodalMessages,
          }),
        });

        if (res.ok) {
          const json = await res.json();
          const reply = json?.choices?.[0]?.message?.content ?? "";
          if (reply) {
            return { reply, error: null };
          }
        }
      } catch (err) {
        console.warn("Lovable gateway failed:", err);
      }
    }

    if (attachments.length > 0) {
      const names = attachments.map((a) => `\`${a.name}\` (${a.mimeType})`).join(", ");
      return {
        reply: `I received your attachment(s): ${names}.\n\nTo enable live vision & file inspection, ensure \`GEMINI_API_KEY\` is configured in your environment. Once active, I will inspect circuit photos, schematics, PDFs, and Arduino/Python source files directly.`,
        error: null,
      };
    }

    // Fallback domain intelligence for instant, guaranteed responses
    const lower = queryText.toLowerCase();
    for (const [key, answer] of Object.entries(DOMAIN_FALLBACKS)) {
      if (lower.includes(key)) {
        return { reply: answer, error: null };
      }
    }

    // Generic educational guidance response if offline
    return {
      reply: `**ZRobo Telemetry Analysis for: "${queryText}"**\n\nIn robotics engineering, always evaluate the **Sense → Think → Act** pipeline:\n\n1. **Sense**: What physical quantity are you measuring (ultrasonic pulse, optical encoder, analog voltage)?\n2. **Think**: What logic or controller processes the telemetry (microcontroller ADC, threshold comparator, PID loop)?\n3. **Act**: What transducer converts decisions into physical work (H-Bridge motor driver, PWM servo, LED indicator)?\n\nVerify common ground lines (GND) across all power rails and ensure pull-up resistors are installed on signal lines.`,
      error: null,
    };
  });
