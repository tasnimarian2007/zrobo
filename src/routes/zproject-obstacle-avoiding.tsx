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
  Zap,
} from "lucide-react";

import senseiObstacleClassImg from "../assets/sensei-obstacle-class.jpg";
import arduinoUnoImg from "../assets/projects/obstacle-avoiding/arduino-uno.jpg";
import hcSr04Img from "../assets/projects/obstacle-avoiding/hc-sr04.jpg";
import l298nImg from "../assets/projects/obstacle-avoiding/l298n.jpg";
import ttMotorsImg from "../assets/projects/obstacle-avoiding/tt-motors.jpg";
import sg90ServoImg from "../assets/projects/obstacle-avoiding/sg90-servo.jpg";
import chassis2wdImg from "../assets/projects/obstacle-avoiding/chassis-2wd.jpg";
import jumperWiresImg from "../assets/projects/obstacle-avoiding/jumper-wires.jpg";
import screwdriverSetImg from "../assets/projects/obstacle-avoiding/screwdriver-set.jpg";
import laptopArduinoImg from "../assets/projects/obstacle-avoiding/laptop-arduino-ide.jpg";
import multimeterImg from "../assets/projects/obstacle-avoiding/multimeter.jpg";
import obstacleCircuitOverviewImg from "../assets/projects/obstacle-avoiding/obstacle-circuit-overview.jpg";
import chassisAssemblyStepsImg from "../assets/projects/obstacle-avoiding/chassis-assembly-steps.jpg";
import chassisAssemblyDiagramImg from "../assets/projects/obstacle-avoiding/chassis-assembly-diagram.jpg";
import arduinoL298nMountedImg from "../assets/projects/obstacle-avoiding/arduino-l298n-mounted.jpg";
import servoUltrasonicMountedImg from "../assets/projects/obstacle-avoiding/servo-ultrasonic-mounted.jpg";
import l298nTerminalsDiagramImg from "../assets/projects/obstacle-avoiding/l298n-terminals-diagram.jpg";
import wiringDiagramStep5Img from "../assets/projects/obstacle-avoiding/wiring-diagram-step5.jpg";
import testingRobotImg from "../assets/projects/obstacle-avoiding/testing-robot.jpg";
import engineeringChallengeRobotImg from "../assets/projects/obstacle-avoiding/engineering-challenge-robot.jpg";

export const Route = createFileRoute("/zproject-obstacle-avoiding")({
  head: () => ({
    meta: [
      { title: "Lesson 01 — Obstacle Avoiding Robot | ZRobo OS" },
      {
        name: "description",
        content:
          "Build an autonomous Obstacle Avoiding Robot step by step with Sensei Zoro.",
      },
    ],
  }),
  component: ObstacleAvoidingProjectPage,
});

const SHOPPING_LIST = [
  { component: "Arduino Uno R3 compatible", qty: "1", price: "৳450–520" },
  { component: "HC-SR04 ultrasonic sensor", qty: "1", price: "৳110–140" },
  { component: "L298N motor driver", qty: "1", price: "৳120–200" },
  { component: "TT geared DC motors", qty: "2", price: "৳150–300" },
  { component: "2WD chassis, wheels, caster", qty: "1 set", price: "৳300–550" },
  { component: "SG90 servo motor", qty: "1", price: "৳130–160" },
  { component: "Jumper wires", qty: "1 set", price: "৳50–100" },
  { component: "Mini breadboard", qty: "1", price: "৳50–160" },
  { component: "6-cell AA battery holder and NiMH cells", qty: "1 set", price: "৳400–700" },
  { component: "Regulated 5V supply for servo", qty: "1", price: "৳120–180" },
];

const COMPONENT_ROLES = [
  {
    num: "1",
    name: "Arduino Uno — The Brain",
    desc: "This is the computer inside your robot. It receives information from sensors, processes it, and tells the motors what to do.",
    img: arduinoUnoImg,
  },
  {
    num: "2",
    name: "HC-SR04 — The Eyes",
    desc: "It measures the distance between the robot and objects in front of it using ultrasonic sound waves.",
    img: hcSr04Img,
  },
  {
    num: "3",
    name: "L298N — The Motor Controller",
    desc: "Arduino cannot directly provide enough current to drive the motors. The L298N controls their direction and speed.",
    img: l298nImg,
  },
  {
    num: "4",
    name: "DC Geared Motors — The Muscles",
    desc: "These rotate the wheels and allow the robot to move forward, backward, and turn.",
    img: ttMotorsImg,
  },
  {
    num: "5",
    name: "SG90 Servo — The Sensor Rotator",
    desc: "It rotates the ultrasonic sensor left and right so the robot can inspect different directions.",
    img: sg90ServoImg,
  },
  {
    num: "6",
    name: "Chassis — The Body",
    desc: "This is the physical frame that holds all your components together.",
    img: chassis2wdImg,
  },
];

const TOOLS_LIST = [
  {
    name: "Breadboard and wires",
    desc: "For making electrical connections.",
    img: jumperWiresImg,
  },
  {
    name: "Screwdriver",
    desc: "For chassis and terminal screws.",
    img: screwdriverSetImg,
  },
  {
    name: "Laptop or PC",
    desc: "For programming Arduino.",
    img: laptopArduinoImg,
  },
  {
    name: "Multimeter",
    desc: "For checking voltage and connections.",
    img: multimeterImg,
  },
];

const PIN_ASSIGNMENTS = [
  { component: "HC-SR04", pin: "TRIG", arduino: "A0" },
  { component: "HC-SR04", pin: "ECHO", arduino: "A1" },
  { component: "SG90", pin: "Signal", arduino: "A2" },
  { component: "L298N", pin: "ENA", arduino: "D5" },
  { component: "L298N", pin: "IN1", arduino: "D8" },
  { component: "L298N", pin: "IN2", arduino: "D9" },
  { component: "L298N", pin: "IN3", arduino: "D10" },
  { component: "L298N", pin: "IN4", arduino: "D11" },
  { component: "L298N", pin: "ENB", arduino: "D6" },
];

const PSEUDOCODE = `START
  Initialize motors
  Initialize ultrasonic sensor
  Initialize servo

LOOP:
  Measure front distance

  IF distance > 25 cm:
    Move forward
  ELSE:
    Stop
    Move backward briefly
    Look left
    Measure left distance
    Look right
    Measure right distance

    IF left distance > right distance:
      Turn left
    ELSE:
      Turn right

    Return sensor to front

REPEAT LOOP`;

const ARDUINO_CODE = `#include <Servo.h>

Servo scanner;

// Ultrasonic sensor
const int trigPin = A0;
const int echoPin = A1;

// L298N motor driver
const int ENA = 5;
const int IN1 = 8;
const int IN2 = 9;
const int IN3 = 10;
const int IN4 = 11;
const int ENB = 6;

// Servo signal
const int servoPin = A2;

int frontDistance;
int leftDistance;
int rightDistance;

int readDistance() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(3);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH, 25000);
  if (duration == 0) {
    return 400; // No valid echo received
  }
  return duration * 0.0343 / 2;
}

void moveForward() {
  analogWrite(ENA, 170);
  analogWrite(ENB, 170);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
}

void moveBackward() {
  analogWrite(ENA, 150);
  analogWrite(ENB, 150);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
}

void stopRobot() {
  analogWrite(ENA, 0);
  analogWrite(ENB, 0);
}

void turnLeft() {
  analogWrite(ENA, 160);
  analogWrite(ENB, 160);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
}

void turnRight() {
  analogWrite(ENA, 160);
  analogWrite(ENB, 160);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
}

void setup() {
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);

  pinMode(ENA, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);

  scanner.attach(servoPin);
  scanner.write(90);

  Serial.begin(9600);
  delay(1000);
}

void loop() {
  scanner.write(90);
  delay(200);
  frontDistance = readDistance();
  Serial.println(frontDistance);

  if (frontDistance > 25) {
    moveForward();
  } else {
    stopRobot();
    delay(200);

    moveBackward();
    delay(300);
    stopRobot();
    delay(200);

    // Look left
    scanner.write(150);
    delay(500);
    leftDistance = readDistance();

    // Look right
    scanner.write(30);
    delay(500);
    rightDistance = readDistance();

    // Return to center
    scanner.write(90);
    delay(300);

    if (leftDistance > rightDistance) {
      turnLeft();
      delay(450);
    } else {
      turnRight();
      delay(450);
    }

    stopRobot();
    delay(150);
  }
}`;

const TESTS = [
  { test: "Test 1", check: "Arduino powers on correctly" },
  { test: "Test 2", check: "Ultrasonic sensor reports distances" },
  { test: "Test 3", check: "Servo rotates left and right" },
  { test: "Test 4", check: "Left and right motors rotate" },
  { test: "Test 5", check: "Robot moves forward and backward" },
  { test: "Test 6", check: "Robot detects an obstacle and changes direction" },
];

const PROBLEMS = [
  {
    title: "Problem 1: Robot moves backward instead of forward",
    why: "Motor polarity or motor orientation is reversed.",
    solution: "Check the motor connections and direction logic.",
  },
  {
    title: "Problem 2: Robot keeps turning in circles",
    why: "One motor might be rotating in the wrong direction, or the motors have different speeds.",
    solution: "Test each motor separately and calibrate PWM values.",
  },
  {
    title: "Problem 3: Ultrasonic sensor gives incorrect readings",
    why: "Loose connections, poor sensor positioning, or unsuitable reflecting surfaces.",
    solution: "Check the wiring and test against a flat object.",
  },
  {
    title: "Problem 4: Arduino keeps restarting",
    why: "Motors or servo may draw more current than the power supply can provide.",
    solution: "Use appropriately rated separate regulated supplies and connect their grounds.",
  },
  {
    title: "Problem 5: Robot detects obstacles but doesn't turn properly",
    why: "Turning time, sensor direction, or motor speed isn't calibrated.",
    solution: "Adjust the turning duration and verify the servo's left/right orientation.",
  },
];

const SAFETY_RULES = [
  "Always disconnect the battery before changing wiring.",
  "Never reverse battery polarity.",
  "Never short-circuit battery terminals.",
  "Don't connect motor power directly to Arduino 5V.",
  "Keep wires away from rotating wheels.",
  "Don't touch exposed electrical connections while powered.",
  "Use properly rated, protected battery equipment. Ask an experienced adult to help with battery charging and electrical work.",
  "Stop testing if any component becomes unusually hot, smells unusual, or behaves unexpectedly.",
];

const CHALLENGES = [
  {
    num: "Challenge 01",
    title: "Speed Control",
    desc: "Make the robot move slower when an obstacle is nearby.",
  },
  {
    num: "Challenge 02",
    title: "Buzzer Alert System",
    desc: "Make the robot produce a warning sound whenever an obstacle is detected.",
  },
  {
    num: "Challenge 03",
    title: "Smart Navigation",
    desc: "Instead of always turning toward the side with more space, teach the robot to remember its previous direction and avoid repeatedly getting stuck.",
  },
];

const CHECKLIST_ITEMS = [
  "Understand the function of Arduino Uno.",
  "Understand ultrasonic distance measurement.",
  "Understand DC motors and motor drivers.",
  "Understand servo motor operation.",
  "Assemble a two-wheel robot chassis.",
  "Understand the wiring connections.",
  "Upload an Arduino program.",
  "Test obstacle detection and navigation.",
  "Identify and troubleshoot common errors.",
];

const SKILLS_UNLOCKED = [
  "Arduino Basics",
  "Electronics",
  "Sensors",
  "Motor Control",
  "Automation",
  "Programming Logic",
];

function ObstacleAvoidingProjectPage() {
  const [copied, setCopied] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const handleCopyCode = () => {
    navigator.clipboard.writeText(ARDUINO_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleCheck = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="min-h-full bg-white text-slate-900">
      <div className="mx-auto max-w-5xl px-6 py-10 space-y-10">
        {/* Top Navigation */}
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
            Sensei! how to build a Obstacle Avoiding Robot? will you teach me how to build one step by step?
          </p>
        </div>

        {/* Hero / Academy Header */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-slate-950 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Sensei Zoro&apos;s Robotics Academy
            </span>
            <span className="text-xs font-semibold text-slate-300">
              Lesson 01 — Obstacle Avoiding Robot
            </span>
          </div>
          <div className="bg-slate-900">
            <img
              src={senseiObstacleClassImg}
              alt="Sensei Zoro teaching Obstacle Avoiding Robot in the classroom"
              className="w-full max-h-[480px] object-cover object-center"
            />
          </div>
          <div className="p-6 sm:p-8 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-600">
              Welcome, Young Engineer!
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Lesson 01 — Obstacle Avoiding Robot
            </h1>
            <div className="space-y-3 text-sm leading-relaxed text-slate-700">
              <p className="font-semibold text-slate-900">Ah, an excellent first project!</p>
              <p>
                Today, we&apos;re going to build a robot that can move around without constantly bumping into things.
              </p>
              <p>
                Imagine a small robotic car moving forward. Suddenly, there&apos;s a wall in front of it. The robot detects the wall, stops, checks another direction, and turns to avoid the obstacle.
              </p>
              <p className="font-semibold text-slate-900">That&apos;s exactly what we&apos;re going to build!</p>
              <p>
                But remember one thing: I don&apos;t want you to simply copy instructions. I want you to understand why each component is there, how the components communicate, and how the robot makes decisions.
              </p>
              <p className="font-bold text-cyan-700">Let&apos;s begin!</p>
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
            <p className="mt-1 text-xs text-slate-500">
              These are estimated component prices for Bangladesh. Actual prices vary between suppliers, quality levels, and availability.
            </p>
          </div>

          {/* Shopping list table */}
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
                    <th className="px-5 py-3">Est. price</th>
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
                    <td className="px-5 py-3.5 text-cyan-800">৳1,880–3,010</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-200 bg-slate-50/60 px-5 py-4 space-y-2 text-xs text-slate-600">
              <p>
                Approximately $15.40–$24.70 USD, using an illustrative conversion of ৳122 per USD. Prices are estimates, not guaranteed quotes.
              </p>
              <p>
                For reference, a Bangladesh seller lists a complete obstacle-avoiding kit without Arduino for ৳1,550, or ৳2,000 with Arduino. Another listed assembled component bundle is around ৳1,882, although its battery configuration should be checked before purchasing. (ElectroMart BD+1)
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <span className="font-semibold text-slate-700">You can check component prices at:</span>
                <a
                  href="https://electromartbd.bd/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-cyan-700 hover:bg-cyan-50"
                >
                  ElectroMart BD <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://techshopbd.com/category/robotics"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-cyan-700 hover:bg-cyan-50"
                >
                  TechShopBD <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://store.zishabd.com/robotics/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-cyan-700 hover:bg-cyan-50"
                >
                  ZishaBD <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          {/* What does each component actually do? */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                What does each component actually do?
              </h3>
              <p className="text-sm text-slate-600">
                Let&apos;s understand our equipment before touching anything.
              </p>
            </div>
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
            <p className="mt-1 text-sm text-slate-700">Before building, prepare these items:</p>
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
            You will also need a USB cable compatible with your Arduino board.
          </p>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950">
            <div className="flex items-center gap-2 font-bold text-amber-900">
              <Zap className="h-4 w-4 text-amber-600" />
              A note about power:
            </div>
            <p className="mt-1">
              We&apos;ll use a separate motor battery supply and a regulated 5V supply for the servo. During initial programming, power the Arduino through USB. The grounds of the different supplies must be connected together for the control signals to work correctly. Don&apos;t connect a motor battery directly to the Arduino&apos;s 5V pin.
            </p>
          </div>
        </section>

        {/* Section 3: Understand how your robot thinks */}
        <section className="space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              3. Understand how your robot thinks
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Before assembly, understand the logic.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="p-4 bg-white flex justify-center">
              <img
                src={obstacleCircuitOverviewImg}
                alt="Obstacle Avoiding robot using Arduino circuit overview"
                className="max-h-[420px] w-full object-contain rounded-xl"
              />
            </div>
            <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 flex items-center justify-between text-xs text-slate-500">
              <span>Obstacle Avoiding robot using Arduino — System Overview</span>
              <a
                href="https://www.hackster.io/Techatronic/obstacle-avoiding-robot-using-arduino-873332"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-cyan-700 hover:underline"
              >
                hackster.io <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Our robot follows this decision-making process:
            </h3>
            <div className="flex flex-col items-center gap-2 text-center text-xs font-bold">
              <div className="rounded-xl bg-slate-900 px-5 py-2.5 text-white">
                START: Move Forward
              </div>
              <span className="text-slate-400">↓</span>
              <div className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-slate-800">
                Measure distance using HC-SR04
              </div>
              <span className="text-slate-400">↓</span>
              <div className="rounded-xl border-2 border-cyan-500 bg-cyan-50 px-5 py-2.5 text-cyan-900">
                Is an obstacle closer than 25 cm?
              </div>
              <div className="grid w-full max-w-xl grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-1">
                  <div className="text-emerald-700 uppercase tracking-wider">NO</div>
                  <div className="text-slate-800">Continue moving forward</div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1.5">
                  <div className="text-amber-700 uppercase tracking-wider">YES</div>
                  <div className="text-slate-800">Stop and inspect left/right</div>
                  <div className="text-slate-500">↓</div>
                  <div className="text-slate-800">Turn toward the clearer direction</div>
                  <div className="text-slate-500">↓</div>
                  <div className="text-slate-800">Move Forward Again</div>
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-700 pt-2">
              This is a basic example of an autonomous control system.
            </p>
            <p className="text-sm font-medium text-slate-800">
              Notice something interesting: the robot isn&apos;t following a remote control. It makes its own decisions based on sensor information!
            </p>
          </div>
        </section>

        {/* Section 4: Step-by-step build */}
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-900">
            4. Let&apos;s build it step by step
          </h2>

          {/* Step 1 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900">
              Step 1 — Assemble the robot chassis
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-2 flex items-center justify-center">
                <img
                  src={chassisAssemblyStepsImg}
                  alt="2WD Robot Car Chassis Assembly Process"
                  className="max-h-80 w-full object-contain rounded-lg"
                />
              </div>
              <div className="rounded-xl border border-slate-100 bg-white p-2 flex items-center justify-center">
                <img
                  src={chassisAssemblyDiagramImg}
                  alt="2WD Chassis Assembly Technical Diagram"
                  className="max-h-80 w-full object-contain rounded-lg"
                />
              </div>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
              <li>First, take your chassis and identify its mounting holes.</li>
              <li>Attach the two TT motors to the chassis using the supplied brackets.</li>
              <li>Attach one wheel to each motor shaft.</li>
              <li>Attach the caster wheel to the opposite end.</li>
              <li>Tighten the screws gently.</li>
              <li>Check whether both wheels rotate freely.</li>
            </ul>
            <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-4 text-sm text-cyan-950">
              <span className="font-bold">Sensei&apos;s tip:</span> Your robot should sit evenly. If one wheel is misaligned, the robot may continuously turn in one direction.
            </div>
          </div>

          {/* Step 2 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Step 2 — Install the Arduino and motor driver
              </h3>
              <a
                href="https://www.instructables.com/Arduino-Obstacles-Avoiding-Robot-Using-an-L298N-Mo/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
              >
                instructables.com <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 flex justify-center">
              <img
                src={arduinoL298nMountedImg}
                alt="Arduino and L298N mounted on chassis"
                className="max-h-80 w-full object-contain rounded-lg"
              />
            </div>
            <p className="text-sm text-slate-700">
              Place the Arduino and L298N module on the chassis.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
              <li>
                <span className="font-bold text-slate-900">Arduino:</span> controls the entire robot.
              </li>
              <li>
                <span className="font-bold text-slate-900">L298N:</span> controls both motors.
              </li>
              <li>
                <span className="font-bold text-slate-900">Motors:</span> connect to the motor driver&apos;s output terminals.
              </li>
            </ul>
            <p className="text-sm font-semibold text-amber-800">
              Don&apos;t connect the battery yet.
            </p>
          </div>

          {/* Step 3 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Step 3 — Mount the ultrasonic sensor
              </h3>
              <a
                href="https://www.instructables.com/Smart-Robot-Car/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
              >
                instructables.com <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 flex justify-center">
              <img
                src={servoUltrasonicMountedImg}
                alt="HC-SR04 mounted on SG90 servo at the front of the robot"
                className="max-h-80 w-full object-contain rounded-lg"
              />
            </div>
            <p className="text-sm font-semibold text-slate-900">This is an important step.</p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
              <li>Attach the SG90 servo to the front of the robot.</li>
              <li>Attach the HC-SR04 sensor to the servo&apos;s mounting bracket.</li>
              <li>Make sure both circular ultrasonic transducers face forward.</li>
              <li>Check that the sensor can rotate left and right without hitting anything.</li>
            </ul>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-bold text-slate-900">Why do we need a servo?</p>
              <p className="mt-1">
                Because a fixed sensor can only inspect the area directly in front. The servo allows our robot to look in multiple directions.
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
                href="https://electronics360.globalspec.com/article/14808/how-to-control-a-dc-motor-with-an-arduino"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
              >
                electronics360.globalspec.com <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="text-sm text-slate-700">
              The L298N has four motor output terminals.
            </p>
            <div className="rounded-xl border border-slate-100 bg-white p-3 flex justify-center">
              <img
                src={l298nTerminalsDiagramImg}
                alt="L298N Motor A and Motor B terminal diagram"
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
              If the robot moves backward when you command forward, the corresponding motor&apos;s polarity may need reversing.
            </p>
          </div>

          {/* Step 5 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Step 5 — Connect the electronics
              </h3>
              <a
                href="https://hitech360.altervista.org/arduino-building-2wd-car-with-autonomous-driving/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
              >
                hitech360.altervista.org <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="text-sm text-slate-700">
              Now comes the important wiring lesson. Use this pin assignment for our project:
            </p>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Component</th>
                    <th className="px-4 py-2.5">Pin</th>
                    <th className="px-4 py-2.5">Arduino</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PIN_ASSIGNMENTS.map((row) => (
                    <tr key={`${row.component}-${row.pin}`}>
                      <td className="px-4 py-2 font-semibold text-slate-800">{row.component}</td>
                      <td className="px-4 py-2 font-mono text-slate-700">{row.pin}</td>
                      <td className="px-4 py-2 font-mono font-bold text-cyan-700">{row.arduino}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm text-slate-700">
              <p className="font-bold text-slate-900">Power connections:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>HC-SR04 VCC → Arduino 5V.</li>
                <li>HC-SR04 GND → Arduino GND.</li>
                <li>Servo red wire → regulated 5V supply.</li>
                <li>Servo brown/black wire → supply GND.</li>
                <li>Servo orange/yellow wire → A2.</li>
                <li>L298N motor supply → suitable motor battery pack.</li>
                <li>L298N GND → common ground.</li>
                <li>Arduino GND → common ground.</li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-100 bg-white p-3 flex justify-center">
              <img
                src={wiringDiagramStep5Img}
                alt="Arduino, L298N, HC-SR04, Servo, and Motor wiring diagram"
                className="max-h-96 w-full object-contain rounded-lg"
              />
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-950">
              <p className="font-bold text-rose-900">Important</p>
              <p className="mt-1">
                The wiring diagram is a reference for the connections, not a substitute for checking your exact module labels. Keep the motor power disconnected while wiring. Never allow exposed positive and negative wires to touch.
              </p>
            </div>
          </div>

          {/* Step 6 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900">
              Step 6 — Upload the robot&apos;s program
            </h3>
            <p className="text-sm text-slate-700">
              Your Arduino needs instructions. We&apos;ll use the Arduino IDE.
            </p>
            <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700">
              <li>Install Arduino IDE on your computer.</li>
              <li>Connect the Arduino to your computer using USB.</li>
              <li>Select the correct Arduino board.</li>
              <li>Select the correct COM port.</li>
              <li>Open a new sketch.</li>
              <li>Enter the robot&apos;s program.</li>
              <li>Click Verify, then Upload.</li>
            </ol>

            <div className="space-y-2">
              <p className="text-sm font-bold text-slate-900">
                Here is the basic control logic in pseudocode:
              </p>
              <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-cyan-300">
                {PSEUDOCODE}
              </pre>
            </div>

            <div className="space-y-1 text-sm text-slate-700">
              <p>
                The most important programming concept here is the <span className="font-bold text-slate-900">IF-ELSE</span> decision structure.
              </p>
              <p>
                Your Arduino continuously repeats these instructions, which allows the robot to respond to its surroundings.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">
                  Here is a complete starter program. You can copy it into Arduino IDE.
                </p>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Code
                    </>
                  )}
                </button>
              </div>
              <pre className="max-h-[420px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-slate-100">
                <code>{ARDUINO_CODE}</code>
              </pre>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm text-slate-700">
              <p className="font-bold text-slate-900">A few programming notes:</p>
              <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed">
                <li>
                  <code className="font-mono font-bold text-slate-900">25</code> means the obstacle detection threshold is 25 cm.
                </li>
                <li>
                  <code className="font-mono font-bold text-slate-900">170</code> controls the motor speed through PWM.
                </li>
                <li>
                  <code className="font-mono font-bold text-slate-900">scanner.write(90)</code> points the sensor forward.
                </li>
                <li>
                  <code className="font-mono font-bold text-slate-900">scanner.write(150)</code> and{" "}
                  <code className="font-mono font-bold text-slate-900">scanner.write(30)</code> scan different directions.
                </li>
                <li>
                  The turning delays are starting estimates. You&apos;ll need to calibrate them for your chassis.
                </li>
                <li>
                  The code assumes both motors are mounted in the expected orientation. If your robot moves backward instead of forward, adjust the motor wiring or direction logic.
                </li>
                <li>
                  Also, remove the ENA and ENB jumpers on the L298N if your particular module uses those jumpers to permanently enable the motors. Otherwise, the Arduino cannot control their speed through PWM.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 5: Testing */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-extrabold text-slate-900">5. Testing your robot</h2>
            <a
              href="https://www.rancholabs.com/post/obstacle-avoiding-robot-build-a-smart-autonomous-robot"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
            >
              rancholabs.com <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-3 flex justify-center shadow-xs">
            <img
              src={testingRobotImg}
              alt="Completed Obstacle Avoiding Robot ready for testing"
              className="max-h-80 w-full object-contain rounded-xl"
            />
          </div>
          <p className="text-sm text-slate-700">
            Congratulations! You&apos;re nearly there. But don&apos;t immediately put the robot on the floor and let it run. Follow these tests:
          </p>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Test</th>
                  <th className="px-5 py-3">What to check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TESTS.map((t) => (
                  <tr key={t.test}>
                    <td className="px-5 py-3 font-bold text-slate-900">{t.test}</td>
                    <td className="px-5 py-3 text-slate-700">{t.check}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm font-medium text-slate-700">
            Start with the wheels lifted off the ground and keep the robot supported. After checking motor directions, put it on a clear, flat surface and test at low speed.
          </p>
        </section>

        {/* Section 6: Troubleshooting */}
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              6. Common problems beginners face
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Sensei has seen these mistakes many times. Pay attention!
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
                  <span className="font-bold text-slate-800">Why?</span> {p.why}
                </p>
                <p className="text-xs text-emerald-800 bg-emerald-50 rounded-lg p-2.5">
                  <span className="font-bold">Solution:</span> {p.solution}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 7: Safety */}
        <section className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 space-y-3">
          <div className="flex items-center gap-2 text-rose-900">
            <ShieldAlert className="h-5 w-5 text-rose-600" />
            <h2 className="text-xl font-extrabold">7. Safety precautions</h2>
          </div>
          <p className="text-sm font-semibold text-rose-900">
            Read before powering your robot
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-rose-950">
            {SAFETY_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>

        {/* Section 8: Engineering Challenges */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-extrabold text-slate-900">
              8. Your engineering challenge!
            </h2>
            <a
              href="https://cursoarduino.powarsteam.com/introduccion/espanol/indice/11-introduccion-a-los-actuadores"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
            >
              cursoarduino.powarsteam.com <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-3 flex justify-center shadow-xs">
            <img
              src={engineeringChallengeRobotImg}
              alt="Obstacle Avoiding Robot close-up for engineering upgrades"
              className="max-h-80 w-full object-contain rounded-xl"
            />
          </div>
          <p className="text-sm text-slate-700">
            Now that you&apos;ve learned how to build the basic robot, let&apos;s see whether you can think like an engineer. Try these three upgrades:
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {CHALLENGES.map((c) => (
              <div
                key={c.num}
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

        {/* Section 9: Checklist, Skills & Final Word */}
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-900">
            9. What have you learned today?
          </h2>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-bold text-slate-900">
                Lesson 01 — Completion Checklist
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
              One final word from Sensei Zoro:
            </div>
            <p className="text-sm leading-relaxed text-slate-200">
              Never become frustrated when your first robot doesn&apos;t work. Engineering is not about getting everything right on the first attempt. It&apos;s about understanding why something didn&apos;t work, finding the problem, and improving your design.
            </p>
            <p className="text-sm leading-relaxed text-slate-200">
              Every successful robotics engineer started somewhere.
            </p>
            <p className="text-base font-bold text-cyan-300">
              Now go build something amazing, young engineer! 🤖
            </p>
          </div>

          {/* Interactive Simulation-Based Learning inside a Square Frame */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-cyan-700">
                  Interactive Simulation Lab
                </p>
                <h3 className="text-lg font-bold text-slate-900">
                  Sensei Zoro&apos;s Robot Class — Live Obstacle Avoiding Sandbox
                </h3>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                5 Interactive Steps
              </span>
            </div>

            <div className="mx-auto w-full max-w-[740px] aspect-square overflow-hidden rounded-2xl border-4 border-[#17302b] bg-[#e6f3ee] shadow-lg">
              <iframe
                src="/sensei-zoro-robot-class.html"
                title="Sensei Zoro's Robot Class Interactive Simulation"
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
