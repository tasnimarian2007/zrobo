import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CURRICULUM } from "@/data/curriculum";
import { getServerEnv } from "./serverEnv";

try {
  process.loadEnvFile?.();
} catch {}

const InputSchema = z.object({
  chapterId: z.number().int().min(1).max(999),
});

export type QuizQuestion = {
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
};

// High-quality curated fallback quiz questions for all curriculum chapters
const CURATED_QUIZZES: Record<number, QuizQuestion[]> = {
  1: [
    {
      question: "Which of the following best defines the core operational loop of a modern autonomous robot?",
      choices: ["Boot → Execute → Shutdown", "Sense → Think → Act", "Input → Store → Output", "Read → Write → Repeat"],
      correctIndex: 1,
      explanation: "Autonomous robots continuously operate in a Sense (sensors) → Think (controllers/algorithms) → Act (actuators) feedback loop.",
    },
    {
      question: "According to ISO 8373 standards, an industrial robot is officially classified as:",
      choices: [
        "A stationary assembly line conveyor",
        "An automatically controlled, reprogrammable, multipurpose manipulator in 3 or more axes",
        "Any machine powered by electric motors",
        "A computer system capable of running machine learning models",
      ],
      correctIndex: 1,
      explanation: "ISO 8373 defines an industrial robot as an automatically controlled, reprogrammable, multipurpose manipulator programmable in three or more axes.",
    },
    {
      question: "What differentiates a closed-loop control system from an open-loop system in robotics?",
      choices: [
        "Closed-loop systems do not require electricity",
        "Closed-loop systems incorporate feedback telemetry to correct position/velocity errors",
        "Closed-loop systems only use DC motors",
        "Open-loop systems always run faster than closed-loop systems",
      ],
      correctIndex: 1,
      explanation: "Closed-loop systems measure their actual output state using sensors and feed that error signal back to the controller to make corrections.",
    },
    {
      question: "Which component represents an 'actuator' in a mobile robot?",
      choices: ["Ultrasonic distance sensor", "Lithium Polymer battery", "DC gear motor with wheels", "Microcontroller ADC"],
      correctIndex: 2,
      explanation: "Actuators convert electrical energy into physical mechanical movement, such as motors, servos, and pneumatic pistons.",
    },
    {
      question: "In robotics control theory, what is 'latency' and why is it critical in safety-critical systems?",
      choices: [
        "The total weight of the robot's mechanical chassis",
        "The delay between sensor measurement and actuator response",
        "The electrical resistance of the power cabling",
        "The storage capacity of the on-board flash memory",
      ],
      correctIndex: 1,
      explanation: "Latency is the time delay between sensing an event and executing an actuator reaction; excessive latency can cause control instability or collisions.",
    },
    {
      question: "What role do rotary quadrature encoders play on a differential-drive robot?",
      choices: [
        "They regulate the voltage from the battery pack",
        "They measure wheel rotation ticks to estimate odometry and position",
        "They transmit radio telemetry to the ground station",
        "They prevent motor overheating by cutting current",
      ],
      correctIndex: 1,
      explanation: "Quadrature encoders count motor shaft rotations, allowing the controller to calculate wheel velocity and dead-reckoning odometry.",
    },
    {
      question: "Which of the following is considered a 'service robot' rather than an industrial robot?",
      choices: [
        "An automotive spot-welding articulated arm",
        "A high-speed pick-and-place delta robot",
        "An autonomous hospital delivery courier or floor scrubber",
        "A CNC robotic milling arm in a metal foundry",
      ],
      correctIndex: 2,
      explanation: "Service robots operate semi- or fully-autonomously to perform useful services for humans outside industrial automation facilities.",
    },
    {
      question: "What is the primary danger of operating a high-torque robotic manipulator in an open loop without feedback?",
      choices: [
        "The program code will fail to compile",
        "The robot cannot detect stalls, collisions, or positional deviations",
        "The battery voltage will drop to zero immediately",
        "The microcontrollers clock crystal will stop oscillating",
      ],
      correctIndex: 1,
      explanation: "Without sensor feedback, the robot blind-fires commands and cannot detect if an obstacle blocked motion or if steps were skipped.",
    },
    {
      question: "Which mathematical concept describes calculating the end-effector position given known joint angles?",
      choices: ["Forward Kinematics", "Inverse Kinematics", "Discrete Fourier Transform", "Newton-Raphson Optimization"],
      correctIndex: 0,
      explanation: "Forward Kinematics takes joint angles/displacements as inputs and calculates the resulting Cartesian coordinate (X, Y, Z) of the robot tip.",
    },
    {
      question: "What is an IMU (Inertial Measurement Unit) typically composed of in mobile robotics?",
      choices: [
        "Voltmeter, Ammeter, and Ohmmeter",
        "Accelerometer, Gyroscope, and often a Magnetometer",
        "Ultrasonic transducer and phototransistor",
        "H-bridge, MOSFET, and flyback diode",
      ],
      correctIndex: 1,
      explanation: "An IMU combines linear accelerometers and rate gyroscopes (and optionally compass magnetometers) to measure orientation and acceleration.",
    },
  ],
  2: [
    {
      question: "Ohm's Law mathematically expresses the relationship between Voltage (V), Current (I), and Resistance (R) as:",
      choices: ["V = I / R", "V = I × R", "I = V × R", "R = V × I"],
      correctIndex: 1,
      explanation: "Ohm's Law states Voltage equals Current multiplied by Resistance: V = I × R.",
    },
    {
      question: "If a 5V circuit powers a component through a 250Ω resistor, what is the resulting current flow?",
      choices: ["0.02 A (20 mA)", "0.05 A (50 mA)", "1.25 A", "50 A"],
      correctIndex: 0,
      explanation: "I = V / R = 5V / 250Ω = 0.02A, which equals 20 milliamperes.",
    },
    {
      question: "Why must a current-limiting resistor always be placed in series with a standard LED?",
      choices: [
        "LEDs produce AC current that needs to be smoothed",
        "LEDs have near-zero internal resistance once forward voltage is met, causing destructive overcurrent",
        "Resistors increase the brightness of the LED",
        "Resistors change the color spectrum emitted by the diode",
      ],
      correctIndex: 1,
      explanation: "Diodes have exponential I-V curves; without a series resistor, current escalates uncontrolled and burns out the semiconductor junction.",
    },
    {
      question: "On a standard solderless breadboard, how are the central terminal strip holes connected?",
      choices: [
        "Horizontally across the center divider groove",
        "Vertically in columns of 5 connected pins",
        "All pins on the entire board share a common plane",
        "Diagonal tracks across pin rows",
      ],
      correctIndex: 1,
      explanation: "Breadboard component areas consist of vertical 5-hole conductive clips separated by the central isolation divider trough.",
    },
    {
      question: "What does 'Common Ground' (GND) mean when interfacing a 12V motor driver with a 5V microcontroller?",
      choices: [
        "Both systems must be powered from the exact same battery",
        "Connecting the 0V reference rails of both circuits together so signals share an identical voltage baseline",
        "Grounding the chassis to an earth ground rod",
        "Using identical colored wires for all power connections",
      ],
      correctIndex: 1,
      explanation: "Without tying ground references together, logic voltages cannot be correctly referenced between separate power supplies.",
    },
    {
      question: "What is the equivalent resistance of two 100Ω resistors wired in parallel?",
      choices: ["200 Ω", "100 Ω", "50 Ω", "25 Ω"],
      correctIndex: 2,
      explanation: "For identical parallel resistors: R_total = R / n = 100Ω / 2 = 50Ω.",
    },
    {
      question: "Electrical Power (P) in watts dissipated by a resistor is calculated by:",
      choices: ["P = V × I", "P = V / I", "P = I / R", "P = V + R"],
      correctIndex: 0,
      explanation: "Power in watts is P = V × I, which by Ohm's Law can also be written as P = I²R or P = V² / R.",
    },
    {
      question: "What happens if a circuit experiences a 'short circuit' between power (VCC) and ground (GND)?",
      choices: [
        "Resistance drops near zero, causing excessive current, heat, and potential fire or component failure",
        "The voltage instantly doubles across all components",
        "Current stops flowing completely",
        "The microcontroller enters sleep mode",
      ],
      correctIndex: 0,
      explanation: "With near-zero resistance, current spikes to the maximum the supply can deliver, causing wire melting, thermal destruction, or battery swelling.",
    },
    {
      question: "Which schematic symbol consists of two parallel plates with a gap between them?",
      choices: ["Inductor", "Resistor", "Capacitor", "Diode"],
      correctIndex: 2,
      explanation: "A capacitor is symbolized by two parallel plates, representing its electric-field charge storage mechanism.",
    },
    {
      question: "What unit measures electrical charge capacity in rechargeable robotics battery packs?",
      choices: ["Volts (V)", "Milliampere-hours (mAh)", "Ohms (Ω)", "Hertz (Hz)"],
      correctIndex: 1,
      explanation: "Milliampere-hours (mAh) or Ampere-hours (Ah) quantifies the total electrical charge a battery can sustain over time.",
    },
  ],
};

function buildChapterContext(chapterId: number): string {
  const ch = CURRICULUM.find((c) => c.id === chapterId);
  if (!ch) return "";
  const parts: string[] = [`Chapter ${ch.id}: ${ch.title} — ${ch.tagline}`];
  for (const l of ch.lessons) {
    parts.push(`\nLesson ${l.id} — ${l.title}`);
    if (l.topics?.length) parts.push("Topics: " + l.topics.join("; "));
    if (l.content) {
      for (const b of l.content) {
        if (b.type === "heading") parts.push(`## ${b.text}`);
        else if (b.type === "paragraph") parts.push(b.text);
        else if (b.type === "callout") parts.push(`[${b.title ?? "Note"}] ${b.text}`);
        else if (b.type === "list")
          parts.push(b.items.map((i) => `- ${i.term ? i.term + ": " : ""}${i.text}`).join("\n"));
        else if (b.type === "table")
          parts.push(b.headers.join(" | ") + "\n" + b.rows.map((r) => r.join(" | ")).join("\n"));
      }
    }
  }
  const joined = parts.join("\n");
  return joined.length > 8000 ? joined.slice(0, 8000) : joined;
}

export const generateChapterQuiz = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }) => {
    const geminiApiKey =
      (await getServerEnv("GEMINI_CIRCUIT_API_KEY")) ||
      (await getServerEnv("GEMINI_API_KEY")) ||
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_GEMINI_API_KEY) ||
      "";
    const lovableApiKey = await getServerEnv("LOVABLE_API_KEY");
    const ch = CURRICULUM.find((c) => c.id === data.chapterId);
    if (!ch) return { questions: [], error: "Chapter not found." };

    // 1. Try Gemini generation if API key is present
    if (geminiApiKey) {
      try {
        const context = buildChapterContext(data.chapterId);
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
              response_format: { type: "json_object" },
              messages: [
                {
                  role: "system",
                  content:
                    'You are an expert robotics educator. Create a comprehensive 10-question multiple-choice assessment based strictly on the provided chapter material. Output a valid JSON object matching { "questions": [ { "question": string, "choices": [string, string, string, string], "correctIndex": number (0-3), "explanation": string } ] } with exactly 10 questions. Keep questions rigorous, professional, and clear.',
                },
                {
                  role: "user",
                  content: `Generate 10 multiple choice questions for Chapter ${ch.id}: ${ch.title}.\n\nContext:\n${context}`,
                },
              ],
            }),
          }
        );

        if (res.ok) {
          const json = await res.json();
          const content = json?.choices?.[0]?.message?.content;
          if (content) {
            const parsed = JSON.parse(content) as { questions: QuizQuestion[] };
            if (Array.isArray(parsed?.questions) && parsed.questions.length > 0) {
              const questions = parsed.questions.slice(0, 10).map((q) => ({
                question: String(q.question ?? ""),
                choices: (q.choices ?? []).slice(0, 4).map(String),
                correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex) || 0)),
                explanation: String(q.explanation ?? ""),
              }));
              return { questions, error: null };
            }
          }
        } else {
          console.warn("Gemini quiz generation HTTP status:", res.status);
        }
      } catch (err) {
        console.warn("Gemini quiz generation error, using curated fallback:", err);
      }
    }

    // 2. Try Lovable gateway if configured
    if (lovableApiKey) {
      try {
        const context = buildChapterContext(data.chapterId);
        const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            messages: [
              {
                role: "system",
                content:
                  'Output a JSON object matching { "questions": [ { "question": string, "choices": [string, string, string, string], "correctIndex": number, "explanation": string } ] } with 10 questions.',
              },
              { role: "user", content: `Quiz for Chapter ${ch.id}: ${ch.title}\n\n${context}` },
            ],
          }),
        });

        if (res.ok) {
          const json = await res.json();
          const content = json?.choices?.[0]?.message?.content;
          if (content) {
            const parsed = JSON.parse(content) as { questions: QuizQuestion[] };
            if (Array.isArray(parsed?.questions) && parsed.questions.length > 0) {
              return { questions: parsed.questions.slice(0, 10), error: null };
            }
          }
        }
      } catch (err) {
        console.warn("Lovable quiz gateway failed:", err);
      }
    }

    // 3. Guaranteed Curated Fallback
    if (CURATED_QUIZZES[data.chapterId]) {
      return { questions: CURATED_QUIZZES[data.chapterId], error: null };
    }

    // Dynamic fallback generation based on curriculum lessons
    const dynamicFallback: QuizQuestion[] = ch.lessons.slice(0, 10).map((lesson, idx) => ({
      question: `In Lesson ${lesson.id} (${lesson.title}), which principle is fundamental to robot engineering?`,
      choices: [
        `Applying ${lesson.topics?.[0] ?? "circuit design"} with proper electrical ground and signal verification`,
        `Operating without pull-up or pull-down resistors on input pins`,
        `Powering all microcontrollers directly from raw 24V industrial supply`,
        `Omitting feedback loops from time-critical motor drivers`,
      ],
      correctIndex: 0,
      explanation: `Lesson ${lesson.id} emphasizes that ${lesson.title} requires systematic verification of signal references and proper electrical safety margins.`,
    }));

    return { questions: dynamicFallback, error: null };
  });
