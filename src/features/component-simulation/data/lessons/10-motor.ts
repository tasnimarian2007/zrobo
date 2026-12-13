import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

export const lesson10: Lesson = {
  id: 10,
  title: 'CONTROL A MOTOR',
  shortTitle: '10. CONTROL A MOTOR',
  thumbKey: 'motor',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'res-motor',
        kind: 'resistor',
        pos: bbHole(bb, 5, 5),
        label: '1kΩ',
        tooltipTitle: '1 kΩ BASE RESISTOR',
        tooltipBody: 'Limits current from pin ~6 into the TIP120 transistor base.',
      },
      {
        id: 'transistor-main',
        kind: 'transistor',
        pos: bbHole(bb, 10, 5),
        tooltipTitle: 'TIP120 DARLINGTON TRANSISTOR',
        tooltipBody: 'A tiny base current from pin 6 switches heavy motor current safely.',
      },
      {
        id: 'motor-main',
        kind: 'dc-motor',
        pos: { x: bb.x + 18, y: bb.y + 114, z: 0 },
        tooltipTitle: 'DC MOTOR + PROPELLER',
        tooltipBody: 'Click the motor to cycle ramp styles (Ramp Up, Steady, Pulse).',
        pins: { pwm: 'D6' },
      },
    ],
    wires: [
      { id: 'w-5v', from: unoPin(bp, '5V'), to: bbHole(bb, 15, 9), arcHeight: 36, color: '#dc2626', signal: '5V', labelT: 0.35 },
      { id: 'w-gnd', from: unoPin(bp, 'GND'), to: bbHole(bb, 11, 9), arcHeight: 28, color: '#1f2937', signal: 'GND', labelT: 0.65 },
      { id: 'w-d6', from: unoPin(bp, 'D6'), to: bbHole(bb, 3, 5), arcHeight: 50, color: '#f59e0b', signal: 'D6', labelT: 0.45 },
      { id: 'w-mot', from: bbHole(bb, 10, 8), to: { x: bb.x + 30, y: bb.y + 102, z: 18 }, arcHeight: 26, color: '#2563eb', signal: 'MOTOR', labelT: 0.52 },
    ],
  },
  callouts: [
    {
      id: 'c-d6',
      icon: 'pins',
      title: 'PIN ~6 (PWM)',
      text: 'analogWrite() sets the speed, 0–255.',
      anchor3D: unoPin(bp, 'D6'),
      card: { x: 28, y: 11 },
    },
    {
      id: 'c-res',
      icon: 'resistor',
      title: '1 kΩ RESISTOR',
      text: 'Keeps the base current safe for the pin.',
      anchor3D: { ...bbHole(bb, 5, 5), z: 18 },
      card: { x: 54, y: 11 },
    },
    {
      id: 'c-tr',
      icon: 'chip',
      title: 'TRANSISTOR',
      text: 'A small base current switches the motor.',
      anchor3D: { ...bbHole(bb, 10, 5), z: 24 },
      card: { x: 80, y: 14 },
    },
    {
      id: 'c-mot',
      icon: 'motor',
      title: 'DC MOTOR',
      text: 'Click it to change the ramp profile.',
      anchor3D: { x: bb.x + 18, y: bb.y + 114, z: 22 },
      card: { x: 74, y: 82 },
    },
  ],
  overview: {
    title: 'CONTROL A MOTOR',
    body: 'A pin cannot power a motor on its own, so a transistor does the heavy lifting. PWM switches it on and off very fast to set the speed.',
    rows: [
      { icon: 'motor', text: 'Speed from 0 to 255 with ', code: 'analogWrite()' },
      { icon: 'chip', text: 'TIP120 transistor switches the motor current' },
      { icon: 'wave', text: 'Click the motor to cycle ramp styles (Ramp Up, Steady, Pulse)' },
    ],
  },
  pinoutSubtitle: 'Pin ~6 drives the transistor base through 1 kΩ to control motor current.',
  pinout: [
    { pin: '~D6', connects: '1 kΩ → TIP120 Base', does: 'Sets motor speed via PWM duty 0–255.', color: '#f59e0b' },
    { pin: '5V', connects: 'DC Motor (+)', does: 'Supplies power directly to the motor.', color: '#dc2626' },
    { pin: 'GND', connects: 'TIP120 Emitter', does: 'Completes the high-current return path.', color: '#1f2937' },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    { step: 1, code: 'analogWrite(MOTOR, 128);', text: 'Pulses the transistor base at 50% duty cycle for half speed.' },
    { step: 2, code: 'analogWrite(MOTOR, 255);', text: 'Full 100% duty spins the propeller at top RPM with motion blur.' },
    { step: 3, code: 'delay(1500);', text: 'Holds each step so you can watch the rotor accelerate and coast down.' },
  ],
  specs: [
    { label: 'TRANSISTOR', value: 'TIP120 NPN Darlington (max 5 A)' },
    { label: 'BASE RESISTOR', value: '1 kΩ (≈ 4 mA pin draw)' },
    { label: 'PWM SPEED', value: '0–255 (~980 Hz on pin 6)' },
    { label: 'MAX SPEED', value: '≈ 3600 RPM at 5 V' },
  ],
  code: `const int MOTOR = 6; // PWM pin

void setup() {
  Serial.begin(9600);
  pinMode(MOTOR, OUTPUT);
}

void loop() {
  analogWrite(MOTOR, {{lowSpeed:90}});
  Serial.println("analogWrite(6, 90)");
  delay(1500);

  analogWrite(MOTOR, {{midSpeed:180}});
  Serial.println("analogWrite(6, 180)");
  delay(1500);

  analogWrite(MOTOR, {{maxSpeed:255}});
  Serial.println("analogWrite(6, 255)");
  delay(1500);

  analogWrite(MOTOR, 0);
  Serial.println("analogWrite(6, 0)");
  delay(1200);
}`,
  chips: [
    { id: 'lowSpeed', defaultValue: 90, min: 0, max: 255, step: 5, label: 'Low PWM' },
    { id: 'midSpeed', defaultValue: 180, min: 0, max: 255, step: 5, label: 'Mid PWM' },
    { id: 'maxSpeed', defaultValue: 255, min: 0, max: 255, step: 5, label: 'Max PWM' },
  ],
  schematicCaption: 'Pin ~6 drives the TIP120 base through 1 kΩ, safely switching higher current through the DC motor.',
  completeWhen: 'interact',
};
