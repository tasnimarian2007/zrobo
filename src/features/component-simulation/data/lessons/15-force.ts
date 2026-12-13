import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

export const lesson15: Lesson = {
  id: 15,
  title: 'FEEL THE FORCE',
  shortTitle: '15. FEEL THE FORCE',
  thumbKey: 'force',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'gauge-main',
        kind: 'strength-gauge',
        pos: { x: bp.x + 88, y: bp.y - 54, z: 0 },
        tooltipTitle: 'STRENGTH METER + BELL',
        tooltipBody: 'Servo needle swings to your strongest press; the brass bell rings past 880!',
        pins: { servo: 'D9', bell: 'D8' },
      },
      {
        id: 'res-fsr',
        kind: 'resistor',
        pos: bbHole(bb, 5, 6),
        label: '10kΩ',
        tooltipTitle: '10 kΩ PULL-DOWN RESISTOR',
        tooltipBody: 'Forms a voltage divider with the FSR so A0 rises as FSR resistance drops.',
      },
      {
        id: 'pad-fsr',
        kind: 'force-pad',
        pos: { x: bb.x + 28, y: bb.y + 124, z: 0 },
        tooltipTitle: 'FORCE SENSOR (FSR PAD)',
        tooltipBody: 'Press and drag downward to push harder, or click a gold weight to set it on the pad.',
        pins: { signal: 'A0' },
      },
      {
        id: 'weights-main',
        kind: 'gold-weights',
        pos: { x: bb.x + 112, y: bb.y + 122, z: 0 },
        tooltipTitle: 'CALIBRATION WEIGHTS',
        tooltipBody: 'Click 100g, 200g, or 500g to place it on the pad, and click again to take it off.',
      },
    ],
    wires: [
      { id: 'w-5v', from: unoPin(bp, '5V'), to: bbHole(bb, 3, 9), arcHeight: 30, color: '#dc2626', signal: '5V', labelT: 0.35 },
      { id: 'w-gnd', from: unoPin(bp, 'GND'), to: bbHole(bb, 7, 9), arcHeight: 26, color: '#1f2937', signal: 'GND', labelT: 0.65 },
      { id: 'w-fsr', from: unoPin(bp, 'A0'), to: { x: bb.x + 22, y: bb.y + 114, z: 6 }, arcHeight: 38, color: '#1fb5b0', signal: 'FSR', labelT: 0.5 },
      { id: 'w-srv', from: unoPin(bp, 'D9'), to: { x: bp.x + 88, y: bp.y - 46, z: 12 }, arcHeight: 42, color: '#f59e0b', signal: 'SERVO', labelT: 0.45 },
      { id: 'w-bell', from: unoPin(bp, 'D8'), to: { x: bp.x + 74, y: bp.y - 46, z: 12 }, arcHeight: 48, color: '#8b5cf6', signal: 'BELL', labelT: 0.62 },
    ],
  },
  callouts: [
    {
      id: 'c-meter',
      icon: 'force',
      title: 'STRENGTH METER',
      text: 'The needle swings to your best press.',
      anchor3D: { x: bp.x + 88, y: bp.y - 54, z: 36 },
      card: { x: 20, y: 12 },
    },
    {
      id: 'c-bell',
      icon: 'sound',
      title: 'THE BELL',
      text: 'Rings when the needle passes the mark.',
      anchor3D: { x: bp.x + 88, y: bp.y - 54, z: 66 },
      card: { x: 52, y: 11 },
    },
    {
      id: 'c-weights',
      icon: 'force',
      title: 'WEIGHTS',
      text: 'Click one to put it on the pad, and again to take it off.',
      anchor3D: { x: bb.x + 112, y: bb.y + 122, z: 18 },
      card: { x: 82, y: 20 },
    },
    {
      id: 'c-a0',
      icon: 'wave',
      title: 'PIN A0',
      text: 'Reads the divider: higher the harder you press.',
      anchor3D: unoPin(bp, 'A0'),
      card: { x: 18, y: 81 },
    },
    {
      id: 'c-pad',
      icon: 'button',
      title: 'FORCE SENSOR',
      text: 'Press it, then drag down to push harder.',
      anchor3D: { x: bb.x + 28, y: bb.y + 124, z: 10 },
      card: { x: 64, y: 84 },
    },
  ],
  overview: {
    title: 'TEST YOUR STRENGTH',
    body: 'A force-sensitive resistor (FSR) is a thin pad whose resistance falls from millions of ohms to under a thousand as you squeeze it. Wired in a divider with a 10 kΩ resistor, A0 reads how hard you push: a servo swings the needle, and a hard enough press rings the bell.',
    rows: [
      { icon: 'force', text: 'Press the pad and drag down — or stack the gold weights' },
      { icon: 'knob', text: '', code: 'map()', suffix: " turns the reading into the needle's angle" },
      { icon: 'sound', text: 'Pass 880 on A0 to ring the carnival bell with ', code: 'tone()' },
    ],
  },
  pinoutSubtitle: 'FSR voltage divider on A0, gauge servo on ~D9, and bell buzzer on D8.',
  pinout: [
    { pin: 'A0', connects: 'FSR + 10 kΩ pull-down', does: 'Reads divider voltage 0–1023.', color: '#1fb5b0' },
    { pin: '~D9', connects: 'Strength Meter Servo', does: 'Swings gauge needle from 0° to 180°.', color: '#f59e0b' },
    { pin: 'D8', connects: 'Bell Piezo Buzzer', does: 'Rings 1568 Hz chime once best exceeds 880.', color: '#8b5cf6' },
    { pin: '5V · GND', connects: 'FSR supply & divider return', does: 'Provides 5 V reference.', color: '#dc2626' },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    { step: 1, code: 'long ohms = PULLDOWN * (1023 / force - 1);', text: 'Recovers the FSR resistance in ohms from the analog reading (e.g. 874 → 1705 ohms).' },
    { step: 2, code: 'needle.write(map(best, 0, 1023, 0, 180));', text: 'Tracks your strongest press and swings the servo gauge needle to match.' },
    { step: 3, code: 'if (best > 880 && !rang) tone(BELL, 1568, 400);', text: 'Rings the bell once when your peak press crosses the red mark.' },
  ],
  specs: [
    { label: 'FORCE SENSOR', value: 'FSR-402 thin-film resistor' },
    { label: 'PULL-DOWN', value: '10 kΩ voltage divider' },
    { label: 'RING THRESHOLD', value: 'A0 > 880 (≈ 1.6 kΩ)' },
    { label: 'BELL PITCH', value: '1568 Hz (G6) · 400 ms' },
  ],
  code: `#include <Servo.h>

const int FSR = A0;
const int BELL = 8;
const long PULLDOWN = 10000;
Servo needle;

int best = 0;
bool rang = false;

void setup() {
  Serial.begin(9600);
  needle.attach(9);
  needle.write(0);
}

void loop() {
  int force = analogRead(FSR);
  if (force > 10) {
    long ohms = round(PULLDOWN * (1023.0 / force - 1.0));
    Serial.print(force);
    Serial.print(" ");
    Serial.print(ohms);
    Serial.println(" ohms");
  }
  if (force > best) {
    best = force;
  }
  needle.write(map(best, 0, 1023, 0, 180));
  if (best > {{bellMark:880}} && !rang) {
    tone(BELL, 1568, 400);
    rang = true;
    Serial.println("DING! New high score!");
  }
  delay(140);
}`,
  chips: [
    { id: 'bellMark', defaultValue: 880, min: 300, max: 980, step: 20, label: 'Bell mark' },
  ],
  schematicCaption: 'FSR and 10 kΩ pull-down feed A0; pin ~9 drives the gauge servo and pin 8 rings the bell.',
  completeWhen: 'interact',
};
