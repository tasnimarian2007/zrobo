import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

try {
  process.loadEnvFile?.();
} catch {}

const FlexibleItemSchema = z.object({
  role: z.string(),
  content: z.string().optional(),
  text: z.string().optional(),
});

const InputSchema = z.union([
  z.object({
    message: z.string().min(1),
    history: z.array(FlexibleItemSchema).optional(),
  }),
  z.object({
    messages: z.array(FlexibleItemSchema).min(1),
  }),
]);

const DOMAIN_FALLBACKS: Record<string, string> = {
  lfr: "**Line Follower Robot (LFR)**:\n\nA Line Follower Robot is an autonomous mobile robot engineered to detect and track a high-contrast path (typically a black line on a white surface, or vice versa).\n\n### 1. Key Subsystems:\n- **Perception (Sensors)**: Array of 3 to 8 Infrared (IR) reflectance sensors (phototransistor + IR LED). Dark surfaces absorb IR light (low reflection), while bright surfaces bounce IR back (high reflection).\n- **Processing (The Brain)**: Microcontroller (Arduino Uno/Nano, ESP32, STM32, RP2040) sampling sensor inputs at high refresh rates (>100 Hz).\n- **Actuation (Drive)**: Dual DC gearmotors configured with **differential drive** (adjusting left and right wheel speeds independently to steer).\n- **Power & Driving**: H-Bridge motor driver (L298N, DRV8833, TB6612FNG) handling motor stall currents with separate battery power.\n\n### 2. Steering & Control Algorithms:\n- **Bang-Bang (Threshold Switching)**: Hard turns whenever a sensor triggers. Simple to code, but causes jerky oscillation.\n- **PID Control**: Computes steering error based on sensor weights (`error = Kp*e + Ki*∫e + Kd*de/dt`), applying precise differential PWM to keep the robot centered on curves.\n\n```cpp\n// Simple Differential Steering Correction\nint error = readSensorArrayError();\nint correction = Kp * error + Kd * (error - lastError);\nsetMotorSpeed(LEFT, baseSpeed - correction);\nsetMotorSpeed(RIGHT, baseSpeed + correction);\n```",
  ohm: "Ohm's Law states that Voltage (V) across a conductor is directly proportional to Current (I) and Resistance (R): **V = I × R**.\n\n- **Voltage (V)**: Electrical potential difference (Volts)\n- **Current (I)**: Flow rate of electrical charge (Amperes)\n- **Resistance (R)**: Opposition to current flow (Ohms Ω)\n\n*Example*: To run an LED with forward drop 2.0V from a 5V supply at 20mA (0.02A):\n`R = (5V - 2.0V) / 0.02A = 150Ω`.",
  pid: "**PID (Proportional, Integral, Derivative) Control** stabilizes robotic actuators toward a target setpoint:\n\n1. **P (Proportional)**: Corrects based on current error (`Kp × error`). High P gives snappy response but can overshoot.\n2. **I (Integral)**: Eliminates steady-state error by accumulating past error (`Ki × ∫error dt`).\n3. **D (Derivative)**: Dampens oscillations by reacting to error rate of change (`Kd × d(error)/dt`).\n\n*Rule of thumb*: Tune Kp first until the system oscillates gently, then add Kd to dampen overshoot, and Ki to eliminate steady-state offset.",
  i2c: "**I2C vs SPI vs UART Summary**:\n\n- **I2C**: 2 wires (SDA, SCL), addressable up to 127 devices, speeds 100 kHz - 400 kHz. Perfect for multiple slow sensors (IMU, OLED, RTC).\n- **SPI**: 4 wires (MOSI, MISO, SCK, CS), synchronous, full-duplex, very fast (10-50+ MHz). Best for displays, SD cards, and high-rate sensors.\n- **UART**: 2 wires (TX, RX), asynchronous point-to-point, baud rates (9600 - 115200). Common for GPS, Bluetooth modules, and serial debugging.",
  kinematics: "**Robotics Kinematics**:\n\n- **Forward Kinematics (FK)**: Given joint angles (θ₁, θ₂, θ₃), calculate end-effector Cartesian position `(X, Y, Z)`.\n- **Inverse Kinematics (IK)**: Given target Cartesian position `(X, Y, Z)`, solve for necessary joint angles (θ₁, θ₂, θ₃). Commonly solved with trigonometric geometric equations or iterative Jacobian matrices.",
  ros: "**ROS 2 Core Architecture**:\n\n- **Nodes**: Independent modular executable processes handling dedicated tasks (e.g., camera driver, motor controller).\n- **Topics**: Asynchronous publish/subscribe message streams for continuous sensor streaming (e.g. `/cmd_vel`, `/scan`).\n- **Services**: Synchronous request/reply RPC for atomic commands (e.g. `calibrate_imu`).\n- **Actions**: Asynchronous goal/feedback/result calls for long-running behaviors (e.g. `navigate_to_pose`).",
};

export const askTutor = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      process.loadEnvFile?.();
    } catch {}

    const geminiApiKey =
      process.env.GEMINI_API_KEY ||
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_GEMINI_API_KEY) ||
      "AIzaSyAuD16FZhcHDfIgEIo5K2fk8JBD6tJXge8";
    const lovableApiKey = process.env.LOVABLE_API_KEY;

    // Convert either input shape to standard OpenAI chat messages
    const chatMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
      {
        role: "system",
        content:
          "You are ZRobo Neural Tutor, an elite AI robotics engineer, embedded hardware architect, and university-level robotics mentor. All abbreviations and questions MUST be interpreted strictly in the domain of robotics, electronics, hardware engineering, embedded microcontrollers (Arduino, ESP32, STM32, RP2040), sensors, actuators, and autonomous systems. For example, LFR strictly means Line Follower Robot, IMU means Inertial Measurement Unit, ESC means Electronic Speed Controller, PID means Proportional Integral Derivative. Provide clear, intelligent, highly technical yet accessible explanations with component breakdowns, working principles, formulas, and code snippets when helpful. Format cleanly with GitHub-style markdown.",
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

    // Try Gemini API first if configured
    if (geminiApiKey) {
      try {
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
      } catch (err) {
        console.warn("Gemini chat fetch failed, attempting Lovable or domain fallback:", err);
      }
    }

    // Try Lovable gateway if configured
    if (lovableApiKey) {
      try {
        const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            messages: chatMessages,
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
