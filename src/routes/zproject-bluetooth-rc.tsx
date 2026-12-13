import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Copy,
  Clock,
  ShieldAlert,
  AlertTriangle,
  Trophy,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Award,
  Bluetooth,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Square,
} from "lucide-react";

import senseiBtClassImg from "../assets/projects/bluetooth-rc/sensei-bt-class.jpg";
import arduinoUnoImg from "../assets/projects/bluetooth-rc/arduino-uno.jpg";
import hc05ModuleImg from "../assets/projects/bluetooth-rc/hc05-module.jpg";
import l298nImg from "../assets/projects/bluetooth-rc/l298n.jpg";
import ttMotorWheelImg from "../assets/projects/bluetooth-rc/tt-motor-wheel.jpg";
import chassis2wdImg from "../assets/projects/bluetooth-rc/chassis-2wd.jpg";
import breadboardWiresImg from "../assets/projects/bluetooth-rc/breadboard-wires.jpg";
import screwdriverSetImg from "../assets/projects/bluetooth-rc/screwdriver-set.jpg";
import laptopArduinoImg from "../assets/projects/bluetooth-rc/laptop-arduino.jpg";
import multimeterImg from "../assets/projects/bluetooth-rc/multimeter.jpg";
import btCarOverviewImg from "../assets/projects/bluetooth-rc/bt-car-overview.jpg";
import assemblyProcessImg from "../assets/projects/bluetooth-rc/assembly-process.jpg";
import chassisBatteryImg from "../assets/projects/bluetooth-rc/chassis-battery.jpg";
import wiringBuild1Img from "../assets/projects/bluetooth-rc/wiring-build-1.jpg";
import wiringBuild2Img from "../assets/projects/bluetooth-rc/wiring-build-2.jpg";
import l298nPinoutImg from "../assets/projects/bluetooth-rc/l298n-pinout.jpg";
import hc05VoltageDividerImg from "../assets/projects/bluetooth-rc/hc05-voltage-divider.jpg";
import powerWiringDiagramImg from "../assets/projects/bluetooth-rc/power-wiring-diagram.jpg";
import phonePairingImg from "../assets/projects/bluetooth-rc/phone-pairing.jpg";
import phoneAppControlImg from "../assets/projects/bluetooth-rc/phone-app-control.jpg";
import carTestingImg from "../assets/projects/bluetooth-rc/car-testing.jpg";
import btCarSideImg from "../assets/projects/bluetooth-rc/bt-car-side.jpg";
import warehouseRoboticsImg from "../assets/projects/bluetooth-rc/warehouse-robotics.jpg";
import marsRoverControlImg from "../assets/projects/bluetooth-rc/mars-rover-control.jpg";

export const Route = createFileRoute("/zproject-bluetooth-rc")({
  head: () => ({
    meta: [
      { title: "Lesson 03 — Bluetooth Controlled RC Robot Car | ZRobo OS" },
      {
        name: "description",
        content:
          "Build a smartphone-controlled Bluetooth RC Robot Car with Arduino Uno, HC-05, and L298N step by step with Sensei Zoro.",
      },
    ],
  }),
  component: BluetoothRcProjectPage,
});

const SHOPPING_LIST = [
  { component: "Arduino Uno R3 compatible", qty: "1", price: "৳450–550" },
  { component: "HC-05 Bluetooth module", qty: "1", price: "৳250–350" },
  { component: "L298N motor driver", qty: "1", price: "৳150–200" },
  { component: "TT geared DC motors", qty: "2", price: "৳140–200" },
  { component: "Robot wheels", qty: "2", price: "৳100–150" },
  { component: "2WD chassis and caster wheel", qty: "1 set", price: "৳250–450" },
  { component: "Jumper wires", qty: "1 set", price: "৳50–100" },
  { component: "Breadboard", qty: "1", price: "৳50–100" },
  { component: "Battery pack and suitable cells", qty: "1 set", price: "৳250–500" },
  { component: "Regulated 5V supply", qty: "1", price: "৳100–180" },
  { component: "Power switch", qty: "1", price: "৳20–50" },
  { component: "Voltage-divider resistors", qty: "2", price: "৳5–15" },
];

const COMPONENT_ROLES = [
  {
    num: "1",
    title: "Arduino Uno — The Brain",
    desc: "Receives commands from your smartphone through Bluetooth and decides how the motors should move.",
    img: arduinoUnoImg,
  },
  {
    num: "2",
    title: "HC-05 — The Wireless Communication System",
    desc: "Receives wireless commands from your phone and sends them to Arduino through serial communication.",
    img: hc05ModuleImg,
  },
  {
    num: "3",
    title: "L298N — The Motor Controller",
    desc: "Converts Arduino's control signals into motor-driving outputs. It controls motor direction and speed.",
    img: l298nImg,
  },
  {
    num: "4",
    title: "DC Geared Motors — The Muscles",
    desc: "These rotate the wheels and allow your car to move in different directions.",
    img: ttMotorWheelImg,
  },
  {
    num: "5",
    title: "Chassis — The Body",
    desc: "Holds the motors, wheels, Arduino, motor driver, and battery pack.",
    img: chassis2wdImg,
  },
];

const ARDUINO_CODE = `#include <SoftwareSerial.h>

// Bluetooth: Arduino RX, TX
SoftwareSerial Bluetooth(2, 3);

// L298N motor driver pins
const int ENA = 5;
const int IN1 = 8;
const int IN2 = 9;
const int IN3 = 10;
const int IN4 = 11;
const int ENB = 6;

// Motor speed
int motorSpeed = 150;

// Safety timeout
unsigned long lastCommandTime = 0;
const unsigned long timeout = 500;

void setup() {
  pinMode(ENA, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);

  Bluetooth.begin(9600);
  Serial.begin(9600);

  stopCar();
  Serial.println("RC Car Ready!");
}

void forward() {
  analogWrite(ENA, motorSpeed);
  analogWrite(ENB, motorSpeed);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
}

void backward() {
  analogWrite(ENA, motorSpeed);
  analogWrite(ENB, motorSpeed);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
}

void left() {
  analogWrite(ENA, motorSpeed);
  analogWrite(ENB, motorSpeed);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
}

void right() {
  analogWrite(ENA, motorSpeed);
  analogWrite(ENB, motorSpeed);
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
}

void stopCar() {
  analogWrite(ENA, 0);
  analogWrite(ENB, 0);
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, LOW);
}

void loop() {
  if (Bluetooth.available()) {
    char command = Bluetooth.read();
    Serial.println(command);
    lastCommandTime = millis();

    switch (command) {
      case 'F':
      case 'f':
        forward();
        break;
      case 'B':
      case 'b':
        backward();
        break;
      case 'L':
      case 'l':
        left();
        break;
      case 'R':
      case 'r':
        right();
        break;
      case 'S':
      case 's':
        stopCar();
        break;
      default:
        stopCar();
        break;
    }
  }

  // Stop if Bluetooth commands stop arriving
  if (millis() - lastCommandTime > timeout) {
    stopCar();
  }
}`;

const CODE_EXPLANATIONS = [
  { cmd: "SoftwareSerial", purpose: "Establishes Bluetooth serial communication" },
  { cmd: "Bluetooth.begin(9600)", purpose: "Sets the communication speed" },
  { cmd: "Bluetooth.read()", purpose: "Reads the received command" },
  { cmd: "switch(command)", purpose: "Selects the movement function" },
  { cmd: "analogWrite()", purpose: "Controls motor speed" },
  { cmd: "digitalWrite()", purpose: "Controls motor direction" },
  { cmd: "stopCar()", purpose: "Stops the motors" },
  { cmd: "millis()", purpose: "Helps detect when commands stop arriving" },
];

const PROBLEMS = [
  {
    title: "Problem 1: Bluetooth module doesn't appear on the phone",
    reason: "HC-05 isn't powered properly or is already connected to another device.",
    solution:
      "Check its power connections and Bluetooth status. Remember, HC-05 is primarily intended for Android Bluetooth Classic connections.",
  },
  {
    title: "Problem 2: Phone connects, but the car doesn't move",
    reason: "Incorrect serial wiring, baud rate, or motor driver connections.",
    solution:
      "Check TX/RX connections, confirm the 9600 baud setting, and test the motors independently.",
  },
  {
    title: "Problem 3: Car moves in the opposite direction",
    reason: "Motor polarity or mounting orientation is reversed.",
    solution: "Check each motor's direction and adjust its wiring or software logic.",
  },
  {
    title: "Problem 4: Car suddenly stops while moving",
    reason: "Your app sends commands only once instead of repeatedly while holding a button.",
    solution: "Configure repeated commands while pressed and S on release.",
  },
  {
    title: "Problem 5: Arduino keeps restarting",
    reason: "Insufficient power or electrical noise from the motors.",
    solution:
      "Check your regulated supply, common ground, and motor wiring. Use appropriate power supplies for the motors and logic.",
  },
  {
    title: "Problem 6: HC-05 stops working after wiring",
    reason: "Its RX input received an excessive voltage.",
    solution: "Check the voltage-divider connection and verify that the module has not been damaged.",
  },
];

const SAFETY_RULES = [
  "Disconnect the power supply before changing wiring.",
  "Never short-circuit battery terminals.",
  "Never connect Arduino's 5V output directly to the motor supply.",
  "Use the voltage divider for the HC-05 RX connection.",
  "Keep wires away from rotating wheels.",
  "Don't use damaged batteries or charging equipment.",
  "Stop immediately if the motor driver or wiring becomes unusually hot.",
  "Test at low speed on a clear, flat surface.",
  "Keep the car away from stairs, roads, pets, and people.",
  "Have an experienced adult supervise battery handling and electrical work.",
];

const CHECKLIST_ITEMS = [
  "Understand how Bluetooth communication works.",
  "Understand the HC-05 module.",
  "Understand UART serial communication.",
  "Assemble a two-wheel RC car chassis.",
  "Connect Arduino with the L298N.",
  "Connect HC-05 using a voltage divider.",
  "Program forward, backward, left, and right movement.",
  "Pair an Android smartphone with the robot.",
  "Control the car using a Bluetooth application.",
  "Understand basic wireless control safety.",
];

const SKILLS_UNLOCKED = [
  "Arduino Programming",
  "Bluetooth",
  "UART Communication",
  "Motor Control",
  "PWM",
  "Embedded Systems",
  "Mechatronics",
];

function BluetoothRcProjectPage() {
  const [copied, setCopied] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [activeCmd, setActiveCmd] = useState<"F" | "B" | "L" | "R" | "S">("S");

  const handleCopy = () => {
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
            Sensei! We loved building the Obstacle Avoiding Robot and the Line Following Robot! Today we want to control a robot car wirelessly from our smartphone. Can you teach us how to build a Bluetooth Controlled RC Robot Car step by step?
          </p>
        </div>

        {/* Hero / Academy Header */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-slate-950 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Sensei Zoro&apos;s Robotics Academy
            </span>
            <span className="text-xs font-semibold text-slate-300">
              Lesson 03 — Bluetooth Controlled RC Robot Car
            </span>
          </div>
          <div className="bg-slate-900">
            <img
              src={senseiBtClassImg}
              alt="Sensei Zoro teaching Bluetooth Controlled RC Robot Car in the classroom"
              className="w-full max-h-[480px] object-cover object-center"
            />
          </div>
          <div className="p-6 sm:p-8 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-600">
              Welcome Back, Young Engineers!
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Lesson 03 — Bluetooth Controlled RC Robot Car
            </h1>
            <div className="space-y-3 text-sm leading-relaxed text-slate-700">
              <p className="font-semibold text-slate-900">
                Ahhh! Now that&apos;s an interesting idea!
              </p>
              <p>
                You know what? I also love the idea of controlling a little car with a remote. But today, we&apos;re going to make something even more exciting.
              </p>
              <p className="font-semibold text-slate-900">
                We&apos;re going to build our own smartphone-controlled RC car!
              </p>
              <p>
                Imagine opening an app on your Android phone, connecting to your robot through Bluetooth, and controlling it like a real RC car.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800">
                <div>Press <strong>UP</strong> → The car moves forward.</div>
                <div>Press <strong>DOWN</strong> → The car moves backward.</div>
                <div>Press <strong>LEFT</strong> → The car turns left.</div>
                <div>Press <strong>RIGHT</strong> → The car turns right.</div>
                <div className="sm:col-span-2 text-cyan-700 font-semibold">
                  Release the buttons → The car stops.
                </div>
              </div>
              <p>
                And the best part? You&apos;ll build the entire control system yourself! We&apos;ll use an Arduino, a Bluetooth module, a motor driver, and DC motors.
              </p>
              <p>
                This project will introduce you to something very important in modern robotics: <strong>Wireless Communication and Remote Control Systems</strong>.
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
              For today&apos;s project, we&apos;ll build a two-wheel-drive Bluetooth RC car.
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
                    <th className="px-5 py-3">Quantity</th>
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
                    <td className="px-5 py-3">Estimated total</td>
                    <td className="px-5 py-3">12 items</td>
                    <td className="px-5 py-3 text-cyan-700">৳1,815–2,845 (~$14.90–$23.30 USD)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600 space-y-1">
              <p>
                Approximately $14.90–$23.30 USD, using an illustrative exchange rate of ৳122 per USD. Prices are estimates and may vary by supplier. For reference, a Bangladesh seller currently lists a Bluetooth-controlled Arduino robot car kit at approximately ৳2,353 (RobotechShop Bangladesh).
              </p>
              <p className="flex flex-wrap items-center gap-2 pt-1">
                <span>Compare locally listed individual components:</span>
                <a
                  href="https://store.zishabd.com/robotics/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-cyan-700 hover:underline"
                >
                  ZishaBD <ExternalLink className="h-3 w-3" />
                </a>
                <span>•</span>
                <a
                  href="https://www.citytechbd.com/robotics"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-cyan-700 hover:underline"
                >
                  City Tech BD <ExternalLink className="h-3 w-3" />
                </a>
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">What does each component do?</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {COMPONENT_ROLES.map((c) => (
                <div
                  key={c.num}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs flex flex-col"
                >
                  <div className="h-44 bg-white border-b border-slate-100 p-3 flex items-center justify-center">
                    <img src={c.img} alt={c.title} className="max-h-full w-auto object-contain" />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-600">
                      Part 0{c.num}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">{c.title}</h4>
                    <p className="text-xs leading-relaxed text-slate-600">{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Hardware and Tools Preparation */}
        <section className="space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              2. Hardware and tools preparation
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Before building, prepare these tools:
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { title: "Breadboard and jumper wires", desc: "For connecting electronic components.", img: breadboardWiresImg },
              { title: "Screwdriver", desc: "For assembling the chassis.", img: screwdriverSetImg },
              { title: "Laptop or PC", desc: "For programming Arduino.", img: laptopArduinoImg },
              { title: "Multimeter", desc: "For checking electrical connections.", img: multimeterImg },
            ].map((t) => (
              <div
                key={t.title}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="h-32 bg-slate-100 overflow-hidden">
                  <img src={t.img} alt={t.title} className="h-full w-full object-cover" />
                </div>
                <div className="p-3 space-y-1">
                  <h3 className="text-xs font-bold text-slate-900">{t.title}</h3>
                  <p className="text-[11px] text-slate-600">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 space-y-1.5">
              <div className="font-bold text-slate-900">You&apos;ll also need:</div>
              <ul className="list-disc pl-5 space-y-1">
                <li>An Android smartphone with Bluetooth.</li>
                <li>Arduino IDE installed on your computer.</li>
                <li>A compatible Bluetooth controller application.</li>
                <li>A clear, flat testing surface.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 space-y-1">
              <div className="font-bold">Compatibility note</div>
              <p>
                HC-05 uses Bluetooth Classic and is primarily suitable for Android phones. iPhones generally need a BLE-compatible alternative, such as an appropriate Bluetooth Low Energy module.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Understand how your RC car works */}
        <section className="space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              3. Understand how your RC car works
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Before assembly, let&apos;s understand the communication system. Our car has four major stages:
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-3">
              {[
                { stage: "Input", desc: "You press a button on your smartphone." },
                { stage: "Communication", desc: "Your phone sends a Bluetooth command." },
                { stage: "Processing", desc: "HC-05 receives the command and sends it to Arduino." },
                { stage: "Movement", desc: "Arduino instructs L298N to control the motors." },
              ].map((s, i) => (
                <div
                  key={s.stage}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-start gap-3"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{s.stage}</div>
                    <p className="text-xs text-slate-600">{s.desc}</p>
                  </div>
                </div>
              ))}
              <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-3.5 text-xs text-slate-800">
                <strong>Forward example:</strong> Smartphone (Sends <code>F</code>) → HC-05 (Receives wireless command) → Arduino Uno (Processes <code>F</code>) → L298N Motor Driver (Activates both motors) → <strong>RC Car Moves Forward!</strong>
              </div>
            </div>
            <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-slate-200 shadow-xs">
              <img
                src={btCarOverviewImg}
                alt="DIY Bluetooth Controlled Car Overview"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </section>

        {/* Section 4: Let's build our RC car step by step */}
        <section className="space-y-8">
          <h2 className="text-2xl font-extrabold text-slate-900">
            4. Let&apos;s build our RC car step by step
          </h2>

          {/* Step 1 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900">
              Step 1 — Assemble the car chassis
            </h3>
            <p className="text-sm text-slate-700">
              Take your 2WD chassis, attach the two TT geared motors, press the wheels onto the motor shafts, attach the caster wheel to the opposite end, check that both wheels rotate freely, and secure the chassis screws. Make sure the motors are aligned properly so your car does not drift.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <img src={assemblyProcessImg} alt="2WD Assembly Process" className="rounded-xl border border-slate-200 w-full h-auto object-cover" />
              <img src={chassisBatteryImg} alt="2WD Chassis with Battery Holder" className="rounded-xl border border-slate-200 w-full h-auto object-contain bg-white" />
            </div>
          </div>

          {/* Steps 2 & 3 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
              <h3 className="text-base font-bold text-slate-900">
                Step 2 — Install the Arduino and motor driver
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                Mount your Arduino Uno and L298N motor driver onto the chassis. Keep the Arduino somewhere accessible for its USB cable, and keep the L298N close to the motors to avoid long motor wires.
              </p>
              <img src={wiringBuild1Img} alt="Arduino, L298N, and Breadboard mounted on chassis" className="rounded-xl border border-slate-200 w-full h-56 object-cover" />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
              <h3 className="text-base font-bold text-slate-900">
                Step 3 — Install the Bluetooth module
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                Mount the HC-05 module on the chassis. Ensure its antenna area isn&apos;t covered by metal, its pins are accessible, it doesn&apos;t touch exposed motor terminals, and its wires cannot get caught in the wheels.
              </p>
              <img src={wiringBuild2Img} alt="HC-05 mounted alongside Arduino and L298N" className="rounded-xl border border-slate-200 w-full h-56 object-cover" />
            </div>
          </div>

          {/* Steps 4 & 5 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900">
              Steps 4 &amp; 5 — Connect the motors to L298N &amp; Arduino to L298N
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 font-bold text-slate-700 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2">L298N Pin / Terminal</th>
                        <th className="px-4 py-2">Connection</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      <tr><td className="px-4 py-2">OUT1 and OUT2</td><td className="px-4 py-2">Left motor</td></tr>
                      <tr><td className="px-4 py-2">OUT3 and OUT4</td><td className="px-4 py-2">Right motor</td></tr>
                      <tr><td className="px-4 py-2">ENA</td><td className="px-4 py-2 text-cyan-700 font-bold">D5</td></tr>
                      <tr><td className="px-4 py-2">IN1 / IN2</td><td className="px-4 py-2 text-cyan-700 font-bold">D8 / D9</td></tr>
                      <tr><td className="px-4 py-2">IN3 / IN4</td><td className="px-4 py-2 text-cyan-700 font-bold">D10 / D11</td></tr>
                      <tr><td className="px-4 py-2">ENB</td><td className="px-4 py-2 text-cyan-700 font-bold">D6</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-slate-600">
                  Remove the <strong>ENA</strong> and <strong>ENB</strong> jumpers if you want Arduino to control the motor speed through PWM.
                </p>
              </div>
              <div className="lg:col-span-6">
                <img src={l298nPinoutImg} alt="L298N Pinout Diagram" className="rounded-xl border border-slate-200 w-full h-auto" />
              </div>
            </div>
          </div>

          {/* Step 6 */}
          <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6 space-y-4 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900">
              Step 6 — Connect HC-05 to Arduino (with 3.3V Voltage Divider)
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3 text-xs text-slate-700">
                <p>
                  Arduino Uno uses <strong>5V logic</strong>, whereas the HC-05 RX input uses approximately <strong>3.3V logic</strong>. Sending Arduino&apos;s 5V TX signal directly into HC-05 RX can damage the module!
                </p>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 font-bold text-slate-700 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2">HC-05 Pin</th>
                        <th className="px-4 py-2">Arduino Connection</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      <tr><td className="px-4 py-2">VCC</td><td className="px-4 py-2">5V (compatible breakout)</td></tr>
                      <tr><td className="px-4 py-2">GND</td><td className="px-4 py-2">GND</td></tr>
                      <tr><td className="px-4 py-2">TXD</td><td className="px-4 py-2 text-emerald-700 font-bold">D2 (direct)</td></tr>
                      <tr><td className="px-4 py-2">RXD</td><td className="px-4 py-2 text-rose-700 font-bold">D3 → 1 kΩ → RXD → 2 kΩ → GND</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="lg:col-span-6">
                <img src={hc05VoltageDividerImg} alt="HC-05 Voltage Divider Diagram" className="rounded-xl border border-slate-200 w-full h-auto bg-white" />
              </div>
            </div>
          </div>

          {/* Step 7 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900">
              Step 7 — Power connections &amp; common ground
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3 text-xs text-slate-700 leading-relaxed">
                <p>
                  Use a suitable <strong>6V battery pack</strong> for the L298N motor supply, a <strong>regulated 5V supply</strong> for Arduino and HC-05, and connect a <strong>common ground</strong> between Arduino, L298N, and the regulated supply.
                </p>
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
                  <strong>Important:</strong> Never connect an external 5V supply and USB power in a way that causes their outputs to conflict. Disconnect the external Arduino supply when programming over USB.
                </p>
              </div>
              <div className="lg:col-span-6">
                <img src={powerWiringDiagramImg} alt="Power and Motor Wiring Diagram" className="rounded-xl border border-slate-200 w-full h-auto bg-white" />
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Understand Bluetooth Commands */}
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-slate-900">
            5. Understand the Bluetooth commands
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3">Smartphone Button</th>
                    <th className="px-5 py-3">Character Sent</th>
                    <th className="px-5 py-3">Car Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ["Forward", "F", "Move forward"],
                    ["Backward", "B", "Move backward"],
                    ["Left", "L", "Turn left"],
                    ["Right", "R", "Turn right"],
                    ["Stop", "S", "Stop both motors"],
                  ].map(([btn, ch, act]) => (
                    <tr key={ch}>
                      <td className="px-5 py-2.5 font-semibold text-slate-900">{btn}</td>
                      <td className="px-5 py-2.5 font-mono font-bold text-cyan-700">{ch}</td>
                      <td className="px-5 py-2.5 text-slate-600">{act}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Interactive Phone Controller */}
            <div className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-white flex flex-col items-center space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400">
                <Bluetooth className="h-4 w-4" />
                MY RC CAR — BLUETOOTH CONTROLLER CONCEPT
              </div>
              <div className="grid grid-cols-3 gap-2.5 w-44">
                <div />
                <button
                  type="button"
                  onClick={() => setActiveCmd("F")}
                  className={`flex items-center justify-center rounded-xl border p-3 transition ${activeCmd === "F" ? "border-cyan-400 bg-cyan-500 text-white" : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"}`}
                >
                  <ArrowUp className="h-5 w-5" />
                </button>
                <div />
                <button
                  type="button"
                  onClick={() => setActiveCmd("L")}
                  className={`flex items-center justify-center rounded-xl border p-3 transition ${activeCmd === "L" ? "border-cyan-400 bg-cyan-500 text-white" : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"}`}
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCmd("S")}
                  className={`flex items-center justify-center rounded-xl border p-3 transition ${activeCmd === "S" ? "border-rose-400 bg-rose-600 text-white" : "border-slate-700 bg-slate-900 text-rose-400 hover:border-slate-500"}`}
                >
                  <Square className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCmd("R")}
                  className={`flex items-center justify-center rounded-xl border p-3 transition ${activeCmd === "R" ? "border-cyan-400 bg-cyan-500 text-white" : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"}`}
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
                <div />
                <button
                  type="button"
                  onClick={() => setActiveCmd("B")}
                  className={`flex items-center justify-center rounded-xl border p-3 transition ${activeCmd === "B" ? "border-cyan-400 bg-cyan-500 text-white" : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"}`}
                >
                  <ArrowDown className="h-5 w-5" />
                </button>
                <div />
              </div>
              <div className="text-xs font-mono text-emerald-400">
                Sending &apos;{activeCmd}&apos; →{" "}
                {activeCmd === "F"
                  ? "Move Forward"
                  : activeCmd === "B"
                    ? "Move Backward"
                    : activeCmd === "L"
                      ? "Turn Left"
                      : activeCmd === "R"
                        ? "Turn Right"
                        : "Stop Both Motors"}
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Upload Arduino Program */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                6. Upload the Arduino program
              </h2>
              <p className="text-sm text-slate-700">
                We use <code>SoftwareSerial</code> on D2 &amp; D3 so USB serial stays available for debugging.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy Code"}
            </button>
          </div>

          <pre className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950 p-5 text-xs font-mono text-cyan-100 leading-relaxed">
            <code>{ARDUINO_CODE}</code>
          </pre>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CODE_EXPLANATIONS.map((c) => (
              <div key={c.cmd} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="font-mono text-xs font-bold text-cyan-700">{c.cmd}</div>
                <p className="mt-1 text-[11px] text-slate-600">{c.purpose}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-cyan-200 bg-cyan-50/70 p-4 text-xs text-slate-800 leading-relaxed">
            <strong>Safety timeout:</strong> The controller app must repeatedly send the movement character while a button is held, and send <code>S</code> when released. If communication stops for 500 ms, the robot stops automatically!
          </div>
        </section>

        {/* Section 7 & 8: Smartphone Pairing & Testing */}
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-slate-900">
            7 &amp; 8. Connect Your Smartphone &amp; Test Your RC Car
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <img src={phonePairingImg} alt="Pairing HC-05 on Android" className="h-44 w-full object-cover" />
              <div className="p-4 space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Pair HC-05 on Android</h3>
                <p className="text-xs text-slate-600">
                  Power on the car (HC-05 LED blinks), open Android Bluetooth settings, and pair with HC-05 (PIN 1234 or 0000).
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <img src={phoneAppControlImg} alt="Configuring Bluetooth Controller App" className="h-44 w-full object-cover" />
              <div className="p-4 space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Configure Controller App</h3>
                <p className="text-xs text-slate-600">
                  Map F, B, L, R on press (repeating while held) and S on release, then connect to HC-05.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <img src={carTestingImg} alt="Testing Bluetooth RC car on floor" className="h-44 w-full object-cover" />
              <div className="p-4 space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Run Engineering Tests</h3>
                <p className="text-xs text-slate-600">
                  Lift wheels off the ground first to verify Forward, Backward, Left, Right, Stop, and Disconnect safety timeout.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 9: Common Problems */}
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">
            9. Common problems beginners face (Sensei&apos;s warnings)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PROBLEMS.map((p) => (
              <div key={p.title} className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                  {p.title}
                </h3>
                <p className="text-xs text-slate-700">
                  <strong>Possible reason:</strong> {p.reason}
                </p>
                <p className="text-xs text-emerald-800">
                  <strong>Solution:</strong> {p.solution}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 10: Safety */}
        <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 space-y-3">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-base">
            <ShieldAlert className="h-5 w-5" />
            <span>10. Safety precautions — Read before powering your RC car</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-rose-900 list-disc pl-5">
            {SAFETY_RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>

        {/* Section 11: Challenges */}
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Trophy className="h-6 w-6 text-amber-500" />
            11. Your engineering challenges!
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ["Challenge 01 · Easy", "Variable Speed Control", "Add commands 1 (Slow), 2 (Medium), 3 (High) using PWM."],
              ["Challenge 02 · Intermediate", "Bluetooth Headlight System", "Add two front LEDs and control their ON/OFF state from your smartphone."],
              ["Challenge 03 · Intermediate", "Voice-Controlled RC Car", "Use smartphone speech recognition to send F, B, L, R, and S."],
              ["Challenge 04 · Advanced", "Hybrid Autonomous RC Car", "Combine Obstacle Avoidance (Lesson 01) with Manual Bluetooth Mode."],
            ].map(([lvl, title, desc]) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                <div className="text-[11px] font-bold uppercase text-amber-600">{lvl}</div>
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                <p className="text-xs text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 12: Where can you take this knowledge */}
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">
            12. Where can you take this knowledge?
          </h2>
          <p className="text-sm text-slate-700">
            You&apos;ve explored <strong>Embedded Systems</strong>, <strong>Wireless Communication</strong>, and <strong>Mechatronics</strong>—the same foundations behind warehouse automation and planetary research rovers!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <img src={btCarSideImg} alt="Wireless Smartphone Robot Car" className="rounded-2xl border border-slate-200 h-48 w-full object-contain bg-white" />
            <img src={warehouseRoboticsImg} alt="Industrial Warehouse Autonomous Mobile Robot" className="rounded-2xl border border-slate-200 h-48 w-full object-cover" />
            <img src={marsRoverControlImg} alt="ExoMars Rover Remote Control Prototype" className="rounded-2xl border border-slate-200 h-48 w-full object-cover" />
          </div>
        </section>

        {/* Section 13: Graduation Checklist */}
        <section className="rounded-3xl border border-emerald-200 bg-emerald-50/50 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Award className="h-6 w-6 text-emerald-600" />
              13. Lesson 03 — Graduation Checklist
            </h2>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              {completedCount} / {CHECKLIST_ITEMS.length} completed
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CHECKLIST_ITEMS.map((item, idx) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleCheck(idx)}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-medium transition ${
                  checkedItems[idx]
                    ? "border-emerald-400 bg-emerald-100/70 text-emerald-950"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    checkedItems[idx] ? "text-emerald-600" : "text-slate-300"
                  }`}
                />
                <span>{item}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {SKILLS_UNLOCKED.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-cyan-200 bg-white px-3 py-1 text-xs font-semibold text-cyan-800"
              >
                {skill}
              </span>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 text-sm text-slate-700">
            <div className="flex items-center gap-1.5 font-bold text-cyan-700">
              <Sparkles className="h-4 w-4" />
              A final message from Sensei Zoro:
            </div>
            <p>
              Young engineers, today you&apos;ve learned something special. You started with a simple idea: controlling a car using a phone. Behind that simple idea, you explored microcontrollers, wireless communication, serial protocols, motor drivers, and embedded programming. Keep experimenting, keep building, and never stop learning.
            </p>
            <p className="font-bold text-slate-900">Class dismissed, young engineers! 🤖</p>
          </div>
        </section>
      </div>
    </div>
  );
}
