import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Copy,
  Clock,
  ShieldAlert,
  Wrench,
  Cpu,
  AlertTriangle,
  Trophy,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Award,
  Gauge,
} from "lucide-react";

import senseiLfrClassImg from "../assets/projects/line-following/sensei-lfr-class.jpg";
import arduinoUnoImg from "../assets/projects/line-following/arduino-uno.jpg";
import irSensorImg from "../assets/projects/line-following/ir-sensor.jpg";
import l298nImg from "../assets/projects/line-following/l298n.jpg";
import ttMotorWheelImg from "../assets/projects/line-following/tt-motor-wheel.jpg";
import chassis2wdKitImg from "../assets/projects/line-following/chassis-2wd-kit.jpg";
import breadboardWiresImg from "../assets/projects/line-following/breadboard-wires.jpg";
import screwdriverSetImg from "../assets/projects/line-following/screwdriver-set.jpg";
import laptopArduinoImg from "../assets/projects/line-following/laptop-arduino.jpg";
import multimeterImg from "../assets/projects/line-following/multimeter.jpg";
import irReflectionDiagramImg from "../assets/projects/line-following/ir-reflection-diagram.jpg";
import twoSensorTrackingImg from "../assets/projects/line-following/two-sensor-tracking.png";
import sensorReadingsVisualImg from "../assets/projects/line-following/sensor-readings-visual.png";
import chassisAssembledImg from "../assets/projects/line-following/chassis-assembled.jpg";
import arduinoL298nMountedImg from "../assets/projects/line-following/arduino-l298n-mounted.jpg";
import step3IrSensorsMountedImg from "../assets/projects/line-following/step3-ir-sensors-mounted.jpg";
import step4L298nDiagramImg from "../assets/projects/line-following/step4-l298n-diagram.jpg";
import step5IrArduinoWiringImg from "../assets/projects/line-following/step5-ir-arduino-wiring.jpg";
import step6FullWiringDiagramImg from "../assets/projects/line-following/step6-full-wiring-diagram.jpg";
import section6IrModuleTestImg from "../assets/projects/line-following/section6-ir-module-test.jpg";
import step8TrackTest1Img from "../assets/projects/line-following/step8-track-test-1.jpg";
import step8TrackTest2Img from "../assets/projects/line-following/step8-track-test-2.jpg";
import step8TrackTest3Img from "../assets/projects/line-following/step8-track-test-3.jpg";
import step8TrackTest4Img from "../assets/projects/line-following/step8-track-test-4.jpg";
import section11PidHeroImg from "../assets/projects/line-following/section11-pid-hero.jpg";
import section11BasicLfrImg from "../assets/projects/line-following/section11-basic-lfr.jpg";
import section11PidLfrImg from "../assets/projects/line-following/section11-pid-lfr.jpg";
import section12Comp1Img from "../assets/projects/line-following/section12-comp-1.jpg";
import section12Comp2Img from "../assets/projects/line-following/section12-comp-2.jpg";
import section12Comp3Img from "../assets/projects/line-following/section12-comp-3.jpg";

export const Route = createFileRoute("/zproject-line-following")({
  head: () => ({
    meta: [
      { title: "Lesson 02 — Line Following Robot (LFR) | ZRobo OS" },
      {
        name: "description",
        content:
          "Build a two-sensor Line Following Robot (LFR) step by step with Sensei Zoro.",
      },
    ],
  }),
  component: LineFollowingProjectPage,
});

const SHOPPING_LIST = [
  { component: "Arduino Uno R3 compatible", qty: "1", price: "৳450–520" },
  { component: "IR line tracking sensor module", qty: "2", price: "৳100–180" },
  { component: "L298N motor driver", qty: "1", price: "৳120–200" },
  { component: "TT geared DC motors", qty: "2", price: "৳150–300" },
  { component: "2WD robot chassis and wheels", qty: "1 set", price: "৳300–550" },
  { component: "Caster wheel", qty: "1", price: "৳40–80" },
  { component: "Jumper wires", qty: "1 set", price: "৳50–100" },
  { component: "Mini breadboard", qty: "1", price: "৳50–100" },
  { component: "Battery holder and suitable batteries", qty: "1 set", price: "৳400–700" },
  { component: "USB cable", qty: "1", price: "৳80–150" },
];

const COMPONENT_ROLES = [
  {
    num: "1",
    name: "Arduino Uno — The Brain",
    desc: "Receives information from the two IR sensors and decides which motor should move or slow down.",
    img: arduinoUnoImg,
  },
  {
    num: "2",
    name: "IR Sensors — The Eyes",
    desc: "Detect the difference between the black line and the white surface using reflected infrared light.",
    img: irSensorImg,
  },
  {
    num: "3",
    name: "L298N — The Motor Controller",
    desc: "Controls the direction and speed of both motors according to Arduino instructions.",
    img: l298nImg,
  },
  {
    num: "4",
    name: "DC Geared Motors — The Muscles",
    desc: "Rotate the wheels and allow the robot to move forward, left, and right.",
    img: ttMotorWheelImg,
  },
  {
    num: "5",
    name: "Robot Chassis — The Body",
    desc: "Holds all the electronics, motors, wheels, and sensors together.",
    img: chassis2wdKitImg,
  },
];

const TOOLS_LIST = [
  {
    name: "Breadboard and wires",
    desc: "For electrical connections.",
    img: breadboardWiresImg,
  },
  {
    name: "Screwdriver",
    desc: "For mounting components.",
    img: screwdriverSetImg,
  },
  {
    name: "Laptop or PC",
    desc: "For uploading Arduino code.",
    img: laptopArduinoImg,
  },
  {
    name: "Multimeter",
    desc: "For checking voltage and connections.",
    img: multimeterImg,
  },
];

const DECISION_TABLE = [
  { left: "0", right: "0", action: "Move forward" },
  { left: "1", right: "0", action: "Turn left" },
  { left: "0", right: "1", action: "Turn right" },
  { left: "1", right: "1", action: "Stop or handle intersection" },
];

const IR_CONNECTIONS = [
  { sensor: "Left", pin: "VCC", arduino: "5V" },
  { sensor: "Left", pin: "GND", arduino: "GND" },
  { sensor: "Left", pin: "OUT", arduino: "D2" },
  { sensor: "Right", pin: "VCC", arduino: "5V" },
  { sensor: "Right", pin: "GND", arduino: "GND" },
  { sensor: "Right", pin: "OUT", arduino: "D3" },
];

const L298N_PINS = [
  { l298n: "ENA", arduino: "D5" },
  { l298n: "IN1", arduino: "D8" },
  { l298n: "IN2", arduino: "D9" },
  { l298n: "IN3", arduino: "D10" },
  { l298n: "IN4", arduino: "D11" },
  { l298n: "ENB", arduino: "D6" },
];

const SENSOR_TEST_CODE = `const int leftSensor = 2;
const int rightSensor = 3;

void setup() {
  pinMode(leftSensor, INPUT);
  pinMode(rightSensor, INPUT);
  Serial.begin(9600);
}

void loop() {
  int leftValue = digitalRead(leftSensor);
  int rightValue = digitalRead(rightSensor);

  Serial.print("Left: ");
  Serial.print(leftValue);
  Serial.print(" | Right: ");
  Serial.println(rightValue);

  delay(300);
}`;

const LFR_CODE = `// Sensei Zoro's Line Following Robot
// Beginner Version - Two IR Sensors

const int leftSensor = 2;
const int rightSensor = 3;

// L298N motor driver pins
const int ENA = 5;
const int IN1 = 8;
const int IN2 = 9;
const int IN3 = 10;
const int IN4 = 11;
const int ENB = 6;

// Motor speed
int baseSpeed = 140;
int turnSpeed = 150;

void setup() {
  pinMode(leftSensor, INPUT);
  pinMode(rightSensor, INPUT);

  pinMode(ENA, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);

  Serial.begin(9600);
}

void forward() {
  analogWrite(ENA, baseSpeed);
  analogWrite(ENB, baseSpeed);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
}

void turnLeft() {
  analogWrite(ENA, 70);
  analogWrite(ENB, turnSpeed);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
}

void turnRight() {
  analogWrite(ENA, turnSpeed);
  analogWrite(ENB, 70);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
}

void stopRobot() {
  analogWrite(ENA, 0);
  analogWrite(ENB, 0);
}

void loop() {
  int leftValue = digitalRead(leftSensor);
  int rightValue = digitalRead(rightSensor);

  // Assuming LOW = Black
  bool leftBlack = (leftValue == LOW);
  bool rightBlack = (rightValue == LOW);

  if (!leftBlack && !rightBlack) {
    // Both sensors see white
    forward();
  }
  else if (leftBlack && !rightBlack) {
    // Left sensor sees black
    turnLeft();
  }
  else if (!leftBlack && rightBlack) {
    // Right sensor sees black
    turnRight();
  }
  else {
    // Both sensors see black
    stopRobot();
  }
}`;

const CODE_EXPLANATIONS = [
  { code: "digitalRead()", meaning: "Reads the sensor signal" },
  { code: "analogWrite()", meaning: "Controls motor speed through PWM" },
  { code: "forward()", meaning: "Makes both motors move forward" },
  { code: "turnLeft()", meaning: "Slows the left motor" },
  { code: "turnRight()", meaning: "Slows the right motor" },
  { code: "stopRobot()", meaning: "Stops both motors" },
  { code: "if / else", meaning: "Makes decisions based on sensor readings" },
];

const PROBLEMS = [
  {
    title: "Problem 1: Robot moves away from the black line",
    reason: "Your sensor logic may be reversed.",
    solution: "Run the sensor testing program and check whether black produces HIGH or LOW.",
  },
  {
    title: "Problem 2: Robot continuously turns in one direction",
    reason: "One sensor may be incorrectly positioned, or a motor may be rotating in the wrong direction.",
    solution: "Test both sensors independently and check motor direction.",
  },
  {
    title: "Problem 3: Robot cannot follow curves",
    reason: "The robot may be moving too quickly, or the sensors may be too far apart.",
    solution: "Reduce the speed and adjust sensor spacing.",
  },
  {
    title: "Problem 4: Sensors give inconsistent readings",
    reason: "Incorrect sensor height, ambient light interference, or poor calibration.",
    solution: "Adjust sensor height and potentiometer settings, then retest.",
  },
  {
    title: "Problem 5: Robot stops when both sensors detect black",
    reason: "Our beginner program treats this as a stop condition.",
    solution: "This could indicate a wide line, intersection, or finish marker. Later, we can teach the robot how to handle intersections intelligently.",
  },
];

const SAFETY_RULES = [
  "Disconnect the battery before changing wiring.",
  "Never short-circuit the battery terminals.",
  "Keep loose wires away from the wheels.",
  "Don't touch exposed electrical connections while powered.",
  "Check battery polarity before connecting.",
  "Don't let motors or the driver operate if they become unusually hot.",
  "Use a suitable regulated supply for your electronics.",
  "Keep the robot on a clear, flat testing surface.",
  "Get experienced adult assistance when handling battery charging and electrical work.",
];

const CHALLENGES = [
  {
    num: "Challenge 01 · Easy",
    title: "Speed Improvement",
    desc: "Increase the robot's speed gradually while keeping it on a straight track.",
  },
  {
    num: "Challenge 02 · Intermediate",
    title: "Sharp Corner Challenge",
    desc: "Modify the track and experiment with sensor positioning to improve corner handling.",
  },
  {
    num: "Challenge 03 · Intermediate",
    title: "Intersection Detection",
    desc: "Teach the robot to recognize a junction and decide whether to continue, turn, or stop.",
  },
];

const COMPETITION_LEVELS = [
  { level: "Junior", explore: "School robotics fairs and beginner LFR challenges" },
  { level: "Intermediate", explore: "College robotics festivals and regional competitions" },
  { level: "University", explore: "University RoboFest and national robotics competitions" },
  { level: "Advanced", explore: "International line follower and autonomous robotics competitions" },
];

const CHECKLIST_ITEMS = [
  "Understand how infrared sensors work.",
  "Understand black and white surface detection.",
  "Understand two-sensor line tracking.",
  "Assemble a two-wheel robot chassis.",
  "Connect IR sensors to Arduino.",
  "Connect the L298N motor driver.",
  "Upload a basic LFR program.",
  "Test the robot on a straight track.",
  "Experiment with curves and intersections.",
];

const SKILLS_UNLOCKED = [
  "Infrared Sensors",
  "Arduino",
  "Motor Control",
  "Feedback Systems",
  "Autonomous Robotics",
  "Basic Algorithms",
];

function LineFollowingProjectPage() {
  const [copiedTest, setCopiedTest] = useState(false);
  const [copiedMain, setCopiedMain] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const copyText = (text: string, which: "test" | "main") => {
    navigator.clipboard.writeText(text);
    if (which === "test") {
      setCopiedTest(true);
      setTimeout(() => setCopiedTest(false), 2000);
    } else {
      setCopiedMain(true);
      setTimeout(() => setCopiedMain(false), 2000);
    }
  };

  const toggleCheck = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="min-h-full bg-white text-slate-900">
      <div className="mx-auto max-w-5xl px-6 py-10 space-y-10">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/zproject"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Z Project
          </Link>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-bold text-emerald-700">
              Beginner Level
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">
              <Clock className="h-3.5 w-3.5" />
              Estimated learning time: 3–5 hours
            </span>
          </div>
        </div>

        {/* Cadet Question */}
        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
            Question
          </div>
          <p className="mt-1 text-base font-semibold text-slate-900">
            Sensei! The last class was amazing! me and my friends had some great time building that Obstacle Avoiding Robot! Today we wanna learn about Line Following Robot.pls tell us how to build one step by step.
          </p>
        </div>

        {/* Hero / Academy Header */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-slate-950 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Welcome Back, Young Engineers!
            </span>
            <span className="text-xs font-semibold text-slate-300">
              Lesson 02 — Line Following Robot (LFR)
            </span>
          </div>
          <div className="bg-slate-900">
            <img
              src={senseiLfrClassImg}
              alt="Sensei Zoro teaching Line Following Robot in the classroom"
              className="w-full max-h-[480px] object-cover object-center"
            />
          </div>
          <div className="p-6 sm:p-8 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-600">
              Welcome Back, Young Engineers!
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Lesson 02 — Line Following Robot (LFR)
            </h1>
            <div className="space-y-3 text-sm leading-relaxed text-slate-700">
              <p className="font-semibold text-slate-900">Ahhh! You&apos;re back!</p>
              <p>
                Last class, we taught our robot how to see obstacles and avoid them. Today, we&apos;re going to teach it something different: how to follow a path all by itself!
              </p>
              <p>
                Imagine drawing a black line on a white surface. Now imagine placing a small robot on that line. The robot detects the black path, adjusts its wheels, and follows the line without anyone controlling it.
              </p>
              <p className="font-semibold text-slate-900">That&apos;s a Line Following Robot!</p>
              <p>
                This is one of the most important beginner robotics projects because it introduces you to sensors, feedback systems, motor control, and autonomous navigation.
              </p>
              <p>
                And don&apos;t worry! Today we&apos;re building a basic two-sensor Line Following Robot, not a complicated PID robot. We&apos;ll save that advanced technique for another lesson.
              </p>
              <p className="font-bold text-cyan-700">Let&apos;s get started!</p>
            </div>
          </div>
        </section>

        {/* Section 1: Components */}
        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              1. Components you&apos;ll need
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              First, let&apos;s prepare our engineering toolbox.
            </p>
            <p className="mt-1 text-sm text-slate-700">
              For this project, we&apos;ll use an Arduino Uno, two infrared sensors, an L298N motor driver, and two DC geared motors.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
              <h3 className="text-sm font-bold text-slate-900">Your shopping list</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Component</th>
                    <th className="px-5 py-3">Qty.</th>
                    <th className="px-5 py-3">Estimated price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SHOPPING_LIST.map((item) => (
                    <tr key={item.component} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3 font-medium text-slate-800">{item.component}</td>
                      <td className="px-5 py-3 text-slate-600">{item.qty}</td>
                      <td className="px-5 py-3 font-semibold text-slate-900">{item.price}</td>
                    </tr>
                  ))}
                  <tr className="bg-cyan-50/60 font-bold text-slate-900">
                    <td className="px-5 py-3.5" colSpan={2}>
                      Estimated total
                    </td>
                    <td className="px-5 py-3.5 text-cyan-800">৳1,740–2,880</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-200 bg-slate-50/60 px-5 py-4 space-y-2 text-xs text-slate-600">
              <p>
                Approximately $14.30–$23.60 USD, using an illustrative exchange rate of ৳122 per USD. Prices are estimates, not live quotations.
              </p>
              <p>
                You might already own some of these components from our previous Obstacle Avoiding Robot lesson. If so, you can reuse the Arduino, motors, chassis, motor driver, and battery system, provided they&apos;re compatible and in good condition.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              What does each component do?
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {COMPONENT_ROLES.map((item) => (
                <div
                  key={item.num}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                  <div className="aspect-square w-full bg-white p-4 border-b border-slate-100 flex items-center justify-center">
                    <img
                      src={item.img}
                      alt={item.name}
                      className="max-h-48 w-full object-contain"
                    />
                  </div>
                  <div className="p-4 flex-1 space-y-1.5">
                    <h4 className="text-sm font-bold text-slate-900">
                      {item.num}. {item.name}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-600">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Hardware and tools preparation */}
        <section className="space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              2. Hardware and tools preparation
            </h2>
            <p className="mt-1 text-sm text-slate-700">Before assembling, prepare these tools:</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS_LIST.map((tool) => (
              <div
                key={tool.name}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs flex flex-col"
              >
                <div className="h-40 w-full bg-white p-3 border-b border-slate-100 flex items-center justify-center">
                  <img
                    src={tool.img}
                    alt={tool.name}
                    className="max-h-full w-full object-contain"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Wrench className="h-4 w-4 text-cyan-600 shrink-0" />
                    {tool.name}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{tool.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm font-medium text-slate-700">
            You also need a black electrical tape or a printed black track on a white, matte surface for testing.
          </p>
        </section>

        {/* Section 3: Understand how your robot sees a line */}
        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              3. Understand how your robot sees a line
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Before building anything, you need to understand the most important concept of today&apos;s class: <span className="font-bold text-slate-900">Infrared Reflection</span>.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="p-4 bg-white flex justify-center">
              <img
                src={irReflectionDiagramImg}
                alt="Infrared reflection diagram showing Light object vs Dark object"
                className="max-h-80 w-full object-contain rounded-xl"
              />
            </div>
            <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 flex items-center justify-between text-xs text-slate-500">
              <span>Infrared Reflection (TCRT5000)</span>
              <a
                href="https://3d-diy.ru/blog/datchik-linii-analogovyy/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-cyan-700 hover:underline"
              >
                3d-diy.ru <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4 text-sm text-slate-700">
            <div>
              <p className="font-bold text-slate-900">An IR sensor contains two important parts:</p>
              <ul className="mt-1.5 list-disc pl-5 space-y-1">
                <li>An infrared LED that sends invisible infrared light toward the surface.</li>
                <li>A phototransistor that detects the reflected infrared light.</li>
              </ul>
            </div>
            <div>
              <p className="font-bold text-slate-900">Here&apos;s what happens:</p>
              <ul className="mt-1.5 list-disc pl-5 space-y-1">
                <li>
                  <span className="font-semibold text-slate-900">On a white surface:</span> More infrared light is reflected back toward the sensor.
                </li>
                <li>
                  <span className="font-semibold text-slate-900">On a black surface:</span> Much less infrared light is reflected back because black surfaces absorb more of the light.
                </li>
              </ul>
            </div>
            <p>The sensor detects this difference and sends a digital signal to the Arduino.</p>
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              Different sensor modules can use different output logic, so we&apos;ll test the actual sensor before deciding whether HIGH or LOW represents black.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              How do two sensors follow a line?
            </h3>
            <p className="text-sm text-slate-700">
              Imagine placing two sensors side by side underneath your robot.
            </p>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="p-4 bg-white flex justify-center">
                <img
                  src={twoSensorTrackingImg}
                  alt="Two sensors tracking a black line"
                  className="max-h-80 w-full object-contain rounded-xl"
                />
              </div>
              <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 flex items-center justify-between text-xs text-slate-500">
                <span>Two-Sensor Differential Line Following</span>
                <a
                  href="https://rohanyuttham.github.io/Learn-Arduino-via-simulations/14-Line-Following-Differential-drive.html"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-cyan-700 hover:underline"
                >
                  rohanyuttham.github.io <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
              <li>
                <span className="font-bold text-slate-900">Left sensor:</span> checks the left side of the path.
              </li>
              <li>
                <span className="font-bold text-slate-900">Right sensor:</span> checks the right side of the path.
              </li>
            </ul>
            <p className="text-sm text-slate-700">
              Depending on which sensor detects the black line, Arduino decides how to correct the robot&apos;s direction.
            </p>
          </div>
        </section>

        {/* Section 4: The robot's decision-making system */}
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-slate-900">
            4. The robot&apos;s decision-making system
          </h2>
          <p className="text-sm text-slate-700">
            Let&apos;s imagine that our robot follows a black line on a white surface. For this lesson, we&apos;ll assume:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
            <li>
              <span className="font-mono font-bold text-slate-900">1</span> = black line detected.
            </li>
            <li>
              <span className="font-mono font-bold text-slate-900">0</span> = white surface detected.
            </li>
          </ul>
          <p className="text-xs text-slate-500">
            This is our assumed logic after sensor calibration. Your actual module may output the opposite values.
          </p>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Left sensor</th>
                  <th className="px-5 py-3">Right sensor</th>
                  <th className="px-5 py-3">Robot action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DECISION_TABLE.map((row) => (
                  <tr key={`${row.left}-${row.right}`}>
                    <td className="px-5 py-3 font-mono font-bold text-slate-900">{row.left}</td>
                    <td className="px-5 py-3 font-mono font-bold text-slate-900">{row.right}</td>
                    <td className="px-5 py-3 font-semibold text-cyan-800">{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-4 space-y-3">
            <img
              src={sensorReadingsVisualImg}
              alt="Visualize the sensor readings — Left sensor vs Right sensor"
              className="w-full max-h-80 object-contain rounded-xl mx-auto"
            />
          </div>

          <p className="text-sm font-medium text-slate-800">
            The robot keeps checking the sensors and correcting its direction. This is called a{" "}
            <span className="font-bold text-cyan-700">feedback-based control system</span>.
          </p>
        </section>

        {/* Section 5: Let's build it step by step */}
        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              5. Let&apos;s build it step by step
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Now the exciting part! Time to turn our components into a working robot.
            </p>
          </div>

          {/* Step 1 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900">Step 1 — Assemble the chassis</h3>
            <div className="rounded-xl border border-slate-100 bg-white p-3 flex justify-center">
              <img
                src={chassisAssembledImg}
                alt="Assembled 2WD Robot Chassis with motors and caster wheel"
                className="max-h-80 w-full object-contain rounded-lg"
              />
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
              <li>Take your 2WD robot chassis.</li>
              <li>Attach the two TT geared motors to the chassis.</li>
              <li>Attach the wheels to the motor shafts.</li>
              <li>Install the caster wheel at the opposite end.</li>
              <li>Check that both wheels rotate freely.</li>
              <li>Make sure the chassis is stable and both motors are properly secured.</li>
            </ul>
          </div>

          {/* Step 2 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Step 2 — Mount the Arduino and L298N
              </h3>
              <a
                href="https://ensinomaker.com/carro2b/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
              >
                ensinomaker.com <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 flex justify-center">
              <img
                src={arduinoL298nMountedImg}
                alt="Arduino Uno and L298N motor driver mounted on 2WD chassis"
                className="max-h-80 w-full object-contain rounded-lg"
              />
            </div>
            <p className="text-sm text-slate-700">
              Place your Arduino Uno and L298N motor driver on top of the chassis.
            </p>
            <p className="text-sm text-slate-700">
              Keep the motor driver close enough to the motors so the wires can reach comfortably.
            </p>
            <div className="space-y-1 text-sm text-slate-700">
              <p className="font-bold text-slate-900">Remember:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Arduino = Brain.</li>
                <li>L298N = Motor controller.</li>
                <li>DC motors = Movement.</li>
              </ul>
            </div>
            <p className="text-sm font-semibold text-amber-800">
              Don&apos;t connect the battery yet.
            </p>
          </div>

          {/* Step 3 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Step 3 — Install the two IR sensors
              </h3>
              <a
                href="https://blog.eletrogate.com/robo-seguidor-de-linha-tutorial-completo/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
              >
                blog.eletrogate.com <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3 flex justify-center">
              <img
                src={step3IrSensorsMountedImg}
                alt="Two IR sensors mounted at the front of the robot"
                className="max-h-80 w-full object-contain rounded-lg"
              />
            </div>
            <p className="text-sm font-semibold text-slate-900">
              This is probably the most important physical step.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
              <li>Take your two IR sensor modules.</li>
              <li>Mount one on the left side of the robot&apos;s front underside.</li>
              <li>Mount the other on the right side.</li>
              <li>Keep both sensors at approximately the same height.</li>
              <li>Position them so they can detect the black line as the robot moves.</li>
            </ul>
            <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-4 text-sm text-cyan-950 space-y-1">
              <p>
                <span className="font-bold">Sensei&apos;s tip:</span> Start with a sensor-to-floor gap of approximately 5–10 mm, then adjust according to your sensor module&apos;s recommended working distance.
              </p>
              <p>
                The sensors should be close enough to detect the surface reliably, but they must not touch the floor.
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Step 4 — Connect the motors to the L298N
              </h3>
              <a
                href="https://www.blogdarobotica.com/2023/05/15/como-controlar-motor-dc-utilizando-o-driver-ponte-h-l298n/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
              >
                blogdarobotica.com <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="text-sm text-slate-700">Connect the motors:</p>
            <div className="rounded-xl border border-slate-100 bg-white p-3 flex justify-center">
              <img
                src={step4L298nDiagramImg}
                alt="L298N Motor Driver pinout diagram"
                className="max-h-72 w-full object-contain rounded-lg"
              />
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">L298N terminal</th>
                    <th className="px-4 py-2.5">Connection</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">OUT1 and OUT2</td>
                    <td className="px-4 py-2.5 text-slate-700">Left motor</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">OUT3 and OUT4</td>
                    <td className="px-4 py-2.5 text-slate-700">Right motor</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-600">
              If the robot moves in the wrong direction later, you can correct the motor direction by reversing its connections or changing the software logic.
            </p>
          </div>

          {/* Step 5 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Step 5 — Connect the IR sensors to Arduino
              </h3>
              <a
                href="https://www.canadarobotix.com/blogs/how-to/infrared-sensor-module-tcrt5000-guide-adjustable"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
              >
                canadarobotix.com <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="text-sm text-slate-700">
              Each digital-output IR sensor module usually has three pins:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
              <li>
                <span className="font-mono font-bold text-slate-900">VCC:</span> Power supply.
              </li>
              <li>
                <span className="font-mono font-bold text-slate-900">GND:</span> Ground.
              </li>
              <li>
                <span className="font-mono font-bold text-slate-900">OUT:</span> Digital output signal.
              </li>
            </ul>
            <p className="text-sm font-bold text-slate-900">Our connection plan:</p>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">IR sensor</th>
                    <th className="px-4 py-2.5">Pin</th>
                    <th className="px-4 py-2.5">Arduino</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {IR_CONNECTIONS.map((row) => (
                    <tr key={`${row.sensor}-${row.pin}`}>
                      <td className="px-4 py-2 font-semibold text-slate-800">{row.sensor}</td>
                      <td className="px-4 py-2 font-mono text-slate-700">{row.pin}</td>
                      <td className="px-4 py-2 font-mono font-bold text-cyan-700">{row.arduino}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-slate-700">
              Now Arduino can receive information from both sensors.
            </p>
            <div className="rounded-xl border border-slate-100 bg-white p-3 flex justify-center">
              <img
                src={step5IrArduinoWiringImg}
                alt="IR Sensor connected to Arduino Uno"
                className="max-h-72 w-full object-contain rounded-lg"
              />
            </div>
          </div>

          {/* Step 6 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Step 6 — Connect the motor driver to Arduino
              </h3>
              <a
                href="https://github.com/Circuit-Digest/line-follower-robot-using-arduino-uno"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
              >
                github.com <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="text-sm text-slate-700">Use the following pin configuration:</p>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">L298N pin</th>
                    <th className="px-4 py-2.5">Arduino pin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {L298N_PINS.map((row) => (
                    <tr key={row.l298n}>
                      <td className="px-4 py-2 font-mono font-semibold text-slate-800">{row.l298n}</td>
                      <td className="px-4 py-2 font-mono font-bold text-cyan-700">{row.arduino}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-slate-700">
              For this arrangement, remove the ENA and ENB jumpers if your module uses them, because we want Arduino to control motor speed through PWM.
            </p>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm text-slate-700">
              <p className="font-bold text-slate-900">Power connections:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Motor battery positive → L298N motor supply input.</li>
                <li>Motor battery negative → L298N GND.</li>
                <li>Arduino GND → L298N GND.</li>
                <li>IR sensor VCC → Arduino 5V.</li>
                <li>IR sensor GND → Arduino GND.</li>
              </ul>
              <p className="pt-1 text-xs text-amber-800 font-semibold">
                Keep the motor supply voltage within the motor driver&apos;s and motors&apos; ratings. Don&apos;t feed motor power into Arduino&apos;s 5V pin.
              </p>
            </div>
            <p className="text-xs text-slate-600">
              This is the overall wiring concept. Always verify the actual labels on your particular L298N and sensor modules before connecting power.
            </p>
            <div className="rounded-xl border border-slate-100 bg-white p-3 flex justify-center">
              <img
                src={step6FullWiringDiagramImg}
                alt="Complete Line Following Robot wiring diagram"
                className="max-h-96 w-full object-contain rounded-lg"
              />
            </div>
          </div>
        </section>

        {/* Section 6: Test IR sensors before programming */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-extrabold text-slate-900">
              6. Test your IR sensors before programming
            </h2>
            <a
              href="https://rees52.com/products/tcrt5000-single-channel-infrared-line-tracking-sensor-module-single-output-reflective-sensor-breakout-board"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
            >
              rees52.com <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="space-y-1 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">Wait! Don&apos;t upload the final program just yet.</p>
            <p>First, we need to understand what our sensors are actually detecting.</p>
            <p>Upload this small testing program to Arduino:</p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => copyText(SENSOR_TEST_CODE, "test")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
              >
                {copiedTest ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Sensor Test Code
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
              <code>{SENSOR_TEST_CODE}</code>
            </pre>
          </div>

          <div className="space-y-2 text-sm text-slate-700">
            <p className="font-bold text-slate-900">Now:</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Open Arduino IDE.</li>
              <li>Upload the program.</li>
              <li>Open Serial Monitor.</li>
              <li>Set the baud rate to 9600.</li>
              <li>Place the sensors above a white surface.</li>
              <li>Move them over a black line.</li>
              <li>Observe how the readings change.</li>
            </ol>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-3 flex justify-center">
            <img
              src={section6IrModuleTestImg}
              alt="TCRT5000 Single Channel IR Line Tracking Sensor Module"
              className="max-h-64 w-full object-contain rounded-lg"
            />
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1.5 text-xs text-amber-950">
            <p>Some modules produce LOW on black and HIGH on white. Others produce the opposite.</p>
            <p>If your sensor has an adjustable potentiometer, you may need to adjust it to get reliable readings.</p>
            <p className="font-semibold">
              Our next program assumes LOW means black and HIGH means white. If your sensor behaves differently, we&apos;ll reverse the detection logic.
            </p>
          </div>
        </section>

        {/* Section 7: Upload the Line Following Robot program */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
          <h2 className="text-2xl font-extrabold text-slate-900">
            7. Upload the Line Following Robot program
          </h2>
          <p className="text-sm text-slate-700">
            Excellent! Now our robot can detect the black line. Let&apos;s teach it how to follow that line.
          </p>
          <div className="space-y-2 text-sm text-slate-700">
            <p className="font-bold text-slate-900">We&apos;ll use a simple rule-based control system:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Both sensors detect white → move forward.</li>
              <li>Left sensor detects black → correct toward the left.</li>
              <li>Right sensor detects black → correct toward the right.</li>
              <li>Both sensors detect black → stop for now.</li>
            </ul>
            <p className="text-xs text-slate-500">
              This is a beginner-friendly demonstration. It assumes a narrow black line positioned between the sensors when the robot is centered.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => copyText(LFR_CODE, "main")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
              >
                {copiedMain ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy LFR Code
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-[420px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
              <code>{LFR_CODE}</code>
            </pre>
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Let&apos;s understand the code</h3>
              <p className="text-xs text-slate-600">
                Don&apos;t just copy it. Understand what you&apos;re uploading!
              </p>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Code</th>
                    <th className="px-4 py-2.5">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CODE_EXPLANATIONS.map((row) => (
                    <tr key={row.code}>
                      <td className="px-4 py-2 font-mono font-bold text-cyan-800">{row.code}</td>
                      <td className="px-4 py-2 text-slate-700">{row.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <span className="font-bold">Important calibration note:</span> The code assumes the left motor is controlled by ENA and the right motor by ENB, with both motors wired so HIGH/LOW drives them forward. If your motor mounting is reversed, correct the motor direction first. Also, the 70 and 140 speed values are starting points, not universal settings.
            </div>
          </div>
        </section>

        {/* Step 8: Test your robot on a track */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
          <h2 className="text-xl font-extrabold text-slate-900">
            Step 8 — Test your robot on a track
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-2 flex justify-center">
              <img
                src={step8TrackTest1Img}
                alt="Robot following a black tape curve"
                className="h-56 w-full object-cover rounded-lg"
              />
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-2 flex justify-center">
              <img
                src={step8TrackTest2Img}
                alt="Closed loop black tape test track"
                className="h-56 w-full object-cover rounded-lg"
              />
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-2 flex justify-center">
              <img
                src={step8TrackTest3Img}
                alt="Robot on straight black line track"
                className="h-56 w-full object-cover rounded-lg"
              />
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-2 flex justify-center">
              <img
                src={step8TrackTest4Img}
                alt="Curvy line following test track board"
                className="h-56 w-full object-cover rounded-lg"
              />
            </div>
          </div>
          <p className="text-sm text-slate-700">Now let&apos;s create a simple testing track.</p>
          <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700">
            <li>Take a white matte board or large sheet.</li>
            <li>Use black electrical tape to make a continuous line.</li>
            <li>Start with a straight track.</li>
            <li>Place the robot so its sensors are positioned over the two sides of the line.</li>
            <li>Power on the robot and observe its movement.</li>
            <li>Once it works on a straight track, introduce gentle curves.</li>
          </ol>
          <p className="text-xs font-medium text-slate-600">
            Don&apos;t start with complicated intersections or sharp turns. We want to understand the basic system first.
          </p>
        </section>

        {/* Section 8: Common problems */}
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              8. Common problems beginners face
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Every beginner encounters problems. That&apos;s normal! Here are some of the most common ones.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {PROBLEMS.map((p) => (
              <div
                key={p.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 shadow-xs"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
                </div>
                <p className="text-xs text-slate-600">
                  <span className="font-bold text-slate-800">Reason:</span> {p.reason}
                </p>
                <p className="text-xs text-emerald-800 bg-emerald-50 rounded-lg p-2.5">
                  <span className="font-bold">Solution:</span> {p.solution}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 9: Safety precautions */}
        <section className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 space-y-3">
          <div className="flex items-center gap-2 text-rose-900">
            <ShieldAlert className="h-5 w-5 text-rose-600" />
            <h2 className="text-xl font-extrabold">9. Safety precautions</h2>
          </div>
          <p className="text-sm font-semibold text-rose-900">Important engineering rules</p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-rose-950">
            {SAFETY_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>

        {/* Section 10: Engineering challenges */}
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">
            10. Your engineering challenges!
          </h2>
          <p className="text-sm text-slate-700">
            Now that you&apos;ve built your first Line Following Robot, let&apos;s see if you can improve it.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {CHALLENGES.map((c) => (
              <div
                key={c.title}
                className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 space-y-2"
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
                  <Trophy className="h-3.5 w-3.5" />
                  {c.num}
                </div>
                <h3 className="text-base font-bold text-slate-900">{c.title}</h3>
                <p className="text-xs leading-relaxed text-slate-700">{c.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 11: PID preview */}
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gauge className="h-5 w-5 text-cyan-700" />
              <h2 className="text-2xl font-extrabold text-slate-900">
                11. What&apos;s next? Meet PID-based Line Following Robots!
              </h2>
            </div>
            <a
              href="https://www.joyrobotics.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
            >
              joyrobotics.in <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-2 flex justify-center">
            <img
              src={section11PidHeroImg}
              alt="PID-based Line Following Robot on track"
              className="max-h-80 w-full object-cover rounded-lg"
            />
          </div>
          <div className="space-y-2 text-sm text-slate-700">
            <p>Young engineers, today&apos;s robot uses simple IF-ELSE conditions.</p>
            <p>
              But what happens when you want your robot to follow a track at much higher speeds, handle difficult curves, and make smoother corrections?
            </p>
            <p className="font-bold text-slate-900">That&apos;s where PID control comes in!</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 text-sm text-slate-700">
            <p className="font-bold text-slate-900">PID stands for:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <span className="font-bold text-slate-900">P — Proportional:</span> Corrects the robot according to its current tracking error.
              </li>
              <li>
                <span className="font-bold text-slate-900">I — Integral:</span> Considers accumulated error over time.
              </li>
              <li>
                <span className="font-bold text-slate-900">D — Derivative:</span> Considers how quickly the error is changing.
              </li>
            </ul>
            <p className="text-xs text-slate-600 pt-1">
              Together, these three terms help a robot make smoother and more controlled movements.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Basic LFR vs PID-based LFR
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <img
                  src={section11BasicLfrImg}
                  alt="Basic 2-Sensor Line Following Robot"
                  className="h-44 w-full object-contain rounded-lg bg-slate-50 p-2"
                />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">Basic LFR</span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    Beginner
                  </span>
                </div>
                <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
                  <li>Simple sensor logic</li>
                  <li>Basic turning</li>
                  <li>IF-ELSE decisions</li>
                </ul>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-3">
                <img
                  src={section11PidLfrImg}
                  alt="PID-based Multi-Sensor Line Following Robot"
                  className="h-44 w-full object-contain rounded-lg bg-white p-2"
                />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">PID-based LFR</span>
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                    Advanced
                  </span>
                </div>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                  <li>Multiple sensors</li>
                  <li>Error calculation</li>
                  <li>Smooth corrections</li>
                  <li>PID tuning</li>
                </ul>
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-700">
            You don&apos;t need to learn PID today. First, master the basic LFR, understand sensors, motors, and feedback. Once you&apos;re comfortable, we&apos;ll dedicate an entire advanced lesson to PID-based robots.
          </p>
        </section>

        {/* Section 12: Competitions */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-cyan-700" />
            <h2 className="text-2xl font-extrabold text-slate-900">
              12. Why are Line Following Robots important in competitions?
            </h2>
          </div>
          <p className="text-sm text-slate-700">
            Here&apos;s something exciting! Line Following Robots are among the popular entry points into competitive robotics. They help students develop practical engineering skills and prepare for more challenging autonomous robotics projects.
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
              <img
                src={section12Comp1Img}
                alt="Students testing Line Following Robots at a school workshop"
                className="h-44 w-full object-cover rounded-lg"
              />
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
              <img
                src={section12Comp2Img}
                alt="University robotics competition Line Following track"
                className="h-44 w-full object-cover rounded-lg"
              />
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
              <img
                src={section12Comp3Img}
                alt="Large national robotics competition arena"
                className="h-44 w-full object-cover rounded-lg"
              />
            </div>
          </div>
          <p className="text-sm font-semibold text-slate-900">
            You can gradually participate at different levels:
          </p>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Level</th>
                  <th className="px-5 py-3">What you can explore</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMPETITION_LEVELS.map((row) => (
                  <tr key={row.level}>
                    <td className="px-5 py-3 font-bold text-slate-900">{row.level}</td>
                    <td className="px-5 py-3 text-slate-700">{row.explore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-slate-700">
            Some competitions have different categories, such as basic line following, advanced line following, and high-speed line following.
          </p>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2 text-sm text-slate-700">
            <h3 className="font-bold text-slate-900">Why should you learn PID?</h3>
            <p>
              Because in competitive line following, speed alone isn&apos;t enough. Your robot needs to maintain accurate tracking, handle curves, recover from disturbances, and perform consistently.
            </p>
            <p>PID control is an important skill for that journey.</p>
            <p>
              As you advance, you&apos;ll also encounter encoder feedback, sensor arrays, motor calibration, control theory, and embedded programming.
            </p>
          </div>
        </section>

        {/* Section 13: Graduation Checklist */}
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-900">
            13. Lesson 02 — Graduation Checklist
          </h2>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-bold text-slate-900">
                What have you learned today?
              </h3>
              <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-cyan-700">
                {completedCount}/{CHECKLIST_ITEMS.length} Completed
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CHECKLIST_ITEMS.map((item, idx) => {
                const checked = !!checkedItems[idx];
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleCheck(idx)}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                      checked
                        ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                        : "border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        checked ? "text-emerald-600" : "text-slate-300"
                      }`}
                    />
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Cpu className="h-4 w-4 text-cyan-600" />
              Skills unlocked
            </div>
            <div className="flex flex-wrap gap-2">
              {SKILLS_UNLOCKED.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-full border border-cyan-200 bg-white px-3.5 py-1.5 text-xs font-bold text-cyan-800"
                >
                  <Sparkles className="h-3 w-3 text-cyan-500" />
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-slate-950 p-6 sm:p-8 text-white space-y-3">
            <div className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              A final message from Sensei Zoro:
            </div>
            <p className="text-sm leading-relaxed text-slate-200">
              Remember, engineers don&apos;t just build machines. They teach machines how to solve problems.
            </p>
            <p className="text-sm leading-relaxed text-slate-200">
              Last class, you taught your robot how to avoid obstacles. Today, you&apos;ve taught it how to follow a path.
            </p>
            <p className="text-sm leading-relaxed text-slate-200">
              Next time, we&apos;ll take another step toward building more intelligent machines.
            </p>
            <p className="text-sm leading-relaxed text-slate-200">
              Keep experimenting, keep learning, and never stop asking questions.
            </p>
            <p className="text-base font-bold text-cyan-300">
              Class dismissed, young engineers! 🤖
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
