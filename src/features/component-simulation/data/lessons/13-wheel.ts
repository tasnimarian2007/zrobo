import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

export const lesson13: Lesson = {
  id: 13,
  title: 'SPIN THE WHEEL',
  shortTitle: '13. SPIN THE WHEEL',
  thumbKey: 'wheel',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'btn-spin',
        kind: 'button',
        pos: bbHole(bb, 5, 5),
        tooltipTitle: 'SPIN BUTTON',
        tooltipBody: 'Press the button while running to spin the wheel to a random prize!',
        pins: { signal: 'D2' },
      },
      {
        id: 'driver-uln',
        kind: 'stepper-driver',
        pos: { x: bb.x + 56, y: bb.y + 42, z: 12 },
        tooltipTitle: 'ULN2003 DRIVER BOARD',
        tooltipBody: 'LEDs A–D light in sequence as each stepper coil is energized.',
      },
      {
        id: 'wheel-main',
        kind: 'prize-wheel',
        pos: { x: bb.x + 86, y: bb.y + 132, z: 0 },
        tooltipTitle: '28BYJ-48 STEPPER + PRIZE WHEEL',
        tooltipBody: 'Click the wheel to adjust top speed (RPM), acceleration, extra turns, and direction.',
      },
    ],
    wires: [
      { id: 'w-btn', from: unoPin(bp, 'D2'), to: bbHole(bb, 5, 3), arcHeight: 40, color: '#ef4444', signal: 'D2', labelT: 0.32 },
      { id: 'w-c1', from: unoPin(bp, 'D8'), to: bbHole(bb, 10, 4), arcHeight: 44, color: '#f59e0b', signal: 'COIL_A', labelT: 0.42 },
      { id: 'w-c2', from: unoPin(bp, 'D9'), to: bbHole(bb, 12, 4), arcHeight: 50, color: '#22c55e', signal: 'COIL_B', labelT: 0.54 },
      { id: 'w-c3', from: unoPin(bp, 'D10'), to: bbHole(bb, 14, 4), arcHeight: 56, color: '#38bdf8', signal: 'COIL_C', labelT: 0.66 },
      { id: 'w-c4', from: unoPin(bp, 'D11'), to: bbHole(bb, 16, 4), arcHeight: 62, color: '#a855f7', signal: 'COIL_D', labelT: 0.78 },
      { id: 'w-gnd', from: unoPin(bp, 'GND'), to: bbHole(bb, 3, 9), arcHeight: 26, color: '#1f2937', signal: 'GND', labelT: 0.4 },
    ],
  },
  callouts: [
    {
      id: 'c-btn',
      icon: 'button',
      title: 'PUSH BUTTON',
      text: 'Press it to spin the wheel.',
      anchor3D: { ...bbHole(bb, 5, 5), z: 24 },
      card: { x: 34, y: 11 },
    },
    {
      id: 'c-drv',
      icon: 'chip',
      title: 'DRIVER BOARD',
      text: 'LEDs A–D light with the coils.',
      anchor3D: { x: bb.x + 70, y: bb.y + 52, z: 22 },
      card: { x: 76, y: 11 },
    },
    {
      id: 'c-pins',
      icon: 'pins',
      title: 'PINS 8–11',
      text: 'One pin for each stepper coil.',
      anchor3D: unoPin(bp, 'D9'),
      card: { x: 18, y: 80 },
    },
    {
      id: 'c-wheel',
      icon: 'wheel',
      title: 'STEPPER MOTOR',
      text: 'Exact steps: 2048 make a full turn.',
      anchor3D: { x: bb.x + 86, y: bb.y + 132, z: 28 },
      card: { x: 76, y: 82 },
    },
  ],
  overview: {
    title: 'SPIN THE WHEEL',
    body: 'A stepper motor turns in exact steps — 2048 make one full turn of this one. Count the steps and you know exactly where the pointer lands, every single time.',
    rows: [
      { icon: 'wheel', text: '', code: 'wheel.move(n)', suffix: ' turns exactly n steps' },
      { icon: 'chip', text: 'Four coils switched in turn: watch LEDs A–D on the driver' },
      { icon: 'button', text: 'Press the button to spin, or click the wheel for motor tuning' },
    ],
  },
  pinoutSubtitle: 'Pins 8–11 energize the four stepper coils through the ULN2003 driver.',
  pinout: [
    { pin: 'D8–D11', connects: 'ULN2003 IN1–IN4', does: 'Steps coils A, B, C, D in exact phase order.', color: '#22c55e' },
    { pin: 'D2', connects: 'Spin Push Button', does: 'Triggers a randomized multi-turn spin.', color: '#ef4444' },
    { pin: '5V · GND', connects: 'ULN2003 power header', does: 'Supplies coil drive current.', color: '#1f2937' },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    { step: 1, code: 'wheel.setMaxSpeed(24 * STEPS / 60.0);', text: 'Sets top speed in steps/sec (24 RPM × 2048 / 60).' },
    { step: 2, code: 'wheel.setAcceleration(1200);', text: 'Gives the prize wheel realistic ease-in and coast-to-stop deceleration.' },
    { step: 3, code: 'wheel.move(turns * STEPS + prize * (STEPS / 8));', text: 'Computes an exact multiple of 256 steps so the pointer always lands dead-centre on a prize.' },
  ],
  specs: [
    { label: 'MOTOR', value: '28BYJ-48 Unipolar Stepper' },
    { label: 'STEPS / TURN', value: '2048 (64:1 internal gearbox)' },
    { label: 'DRIVER IC', value: 'ULN2003 4-channel Darlington' },
    { label: 'STEP PER SEGMENT', value: '256 steps (45° exact)' },
  ],
  code: `#include <AccelStepper.h>

const int STEPS = 2048;    // one turn
const int SEGMENTS = 8;
const int BUTTON = 2;

AccelStepper wheel(AccelStepper::FULL4WIRE, 8, 10, 9, 11);
bool wasPressed = false;

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT);
  wheel.setMaxSpeed({{rpm:24}} * STEPS / 60.0);
  wheel.setAcceleration({{accel:1200}});
  Serial.println("Press the button to spin the wheel!");
}

void loop() {
  wheel.setMaxSpeed({{rpm:24}} * STEPS / 60.0);
  wheel.setAcceleration({{accel:1200}});
  bool pressed = digitalRead(BUTTON) == HIGH;
  if (pressed && !wasPressed && wheel.distanceToGo() == 0) {
    int prize = random(0, SEGMENTS);
    long spinSteps = {{turns:2}} * STEPS + prize * (STEPS / SEGMENTS);
    wheel.move(spinSteps);
    Serial.print("Spinning ");
    Serial.print(spinSteps);
    Serial.println(" steps...");
  }
  wasPressed = pressed;
  wheel.run();
}`,
  chips: [
    { id: 'rpm', defaultValue: 24, min: 6, max: 45, step: 2, unit: 'RPM', label: 'Top speed' },
    { id: 'accel', defaultValue: 1200, min: 300, max: 3000, step: 100, unit: 'st/s²', label: 'Acceleration' },
    { id: 'turns', defaultValue: 2, min: 1, max: 5, step: 1, label: 'Whole turns' },
  ],
  schematicCaption: 'Pins 8–11 sequence the four coils of the 28BYJ-48 stepper through the ULN2003 driver.',
  completeWhen: 'interact',
};
