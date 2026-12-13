import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

/** Assumed scene per implementation plan: soil moisture sensor in potted plant + water-me LED + draggable water jug */
export const lesson14: Lesson = {
  id: 14,
  title: 'SMART PLANT',
  shortTitle: '14. SMART PLANT',
  thumbKey: 'plant',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'led-water',
        kind: 'led',
        pos: bbHole(bb, 15, 5),
        color: '#3b82f6',
        tooltipTitle: '"WATER ME" LED',
        tooltipBody: 'Lights up on pin 13 whenever soil moisture drops below the threshold chip.',
        pins: { anode: 'D13' },
      },
      {
        id: 'res-water',
        kind: 'resistor',
        pos: bbHole(bb, 13, 7),
        label: '220Ω',
        tooltipTitle: '220 Ω LED RESISTOR',
        tooltipBody: 'Protects the indicator LED.',
      },
      {
        id: 'plant-main',
        kind: 'plant-pot',
        pos: { x: bb.x + 42, y: bb.y + 114, z: 0 },
        tooltipTitle: 'POTTED PLANT + SOIL SENSOR',
        tooltipBody: 'Leaves perk up when hydrated and droop as moisture slowly evaporates.',
        pins: { signal: 'A0' },
      },
      {
        id: 'jug-main',
        kind: 'water-jug',
        pos: { x: bb.x + 36, y: bb.y + 168, z: 0 },
        tooltipTitle: 'WATER JUG (DRAG OVER POT)',
        tooltipBody: 'Drag the jug over the potted plant to pour water and raise soil moisture.',
      },
    ],
    wires: [
      { id: 'w-5v', from: unoPin(bp, '5V'), to: bbHole(bb, 5, 9), arcHeight: 34, color: '#dc2626', signal: '5V', labelT: 0.34 },
      { id: 'w-gnd', from: unoPin(bp, 'GND'), to: bbHole(bb, 8, 9), arcHeight: 28, color: '#1f2937', signal: 'GND', labelT: 0.66 },
      { id: 'w-a0', from: unoPin(bp, 'A0'), to: { x: bb.x + 50, y: bb.y + 112, z: 28 }, arcHeight: 46, color: '#1fb5b0', signal: 'MOIST', labelT: 0.5 },
      { id: 'w-d13', from: unoPin(bp, 'D13'), to: bbHole(bb, 15, 3), arcHeight: 54, color: '#3b82f6', signal: 'D13', labelT: 0.55 },
    ],
  },
  callouts: [
    {
      id: 'c-led',
      icon: 'led',
      title: '"WATER ME" LED',
      text: 'Turns on when the soil drops below threshold.',
      anchor3D: { ...bbHole(bb, 15, 5), z: 32 },
      card: { x: 78, y: 13 },
    },
    {
      id: 'c-a0',
      icon: 'wave',
      title: 'PIN A0',
      text: 'Reads soil conductivity as 0–1023 (0–100%).',
      anchor3D: unoPin(bp, 'A0'),
      card: { x: 18, y: 78 },
    },
    {
      id: 'c-soil',
      icon: 'plant',
      title: 'SOIL SENSOR',
      text: 'Two metal probes sense how damp the soil is.',
      anchor3D: { x: bb.x + 50, y: bb.y + 112, z: 30 },
      card: { x: 42, y: 11 },
    },
    {
      id: 'c-plant',
      icon: 'plant',
      title: 'PLANT & WATER JUG',
      text: 'Drag the water jug over the pot to hydrate it.',
      anchor3D: { x: bb.x + 42, y: bb.y + 128, z: 18 },
      card: { x: 76, y: 82 },
    },
  ],
  overview: {
    title: 'SMART PLANT',
    body: 'Damp soil conducts electricity better than dry soil. A moisture sensor turns that into an analog reading on A0 so your Uno can remind you when your plant needs a drink.',
    rows: [
      { icon: 'plant', text: 'Drag the water jug over the pot to water the plant' },
      { icon: 'wave', text: 'Converts ', code: 'analogRead(A0)', suffix: ' into a 0–100% reading' },
      { icon: 'led', text: 'Edit the dry threshold chip to decide when the alert LED turns on' },
    ],
  },
  pinoutSubtitle: 'Soil sensor output to A0 and reminder LED on pin 13.',
  pinout: [
    { pin: 'A0', connects: 'Soil sensor AO', does: 'Reads moisture level (0 dry – 1023 soaked).', color: '#1fb5b0' },
    { pin: 'D13', connects: '"Water me" LED + 220 Ω', does: 'Lights HIGH whenever moisture is below threshold.', color: '#3b82f6' },
    { pin: '5V · GND', connects: 'Sensor VCC & GND', does: 'Powers the moisture probe.', color: '#dc2626' },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    { step: 1, code: 'int pct = map(analogRead(SOIL), 0, 1023, 0, 100);', text: 'Maps the 10-bit reading cleanly onto 0–100%.' },
    { step: 2, code: 'if (pct < 35) digitalWrite(LED, HIGH);', text: 'Turns on the "Water me" alert LED when soil dries out.' },
    { step: 3, text: 'Moisture gradually evaporates over time — drag the jug over the pot to perk the leaves back up!' },
  ],
  specs: [
    { label: 'SENSOR', value: 'Capacitive / resistive soil probe' },
    { label: 'OUTPUT', value: '0–5 V analog on A0' },
    { label: 'DRY THRESHOLD', value: '35% (editable chip)' },
    { label: 'EVAPORATION', value: 'Simulated slow dry-out' },
  ],
  code: `const int SOIL = A0;
const int WATER_LED = 13;

void setup() {
  Serial.begin(9600);
  pinMode(WATER_LED, OUTPUT);
}

void loop() {
  int raw = analogRead(SOIL);
  int pct = map(raw, 0, 1023, 0, 100);

  if (pct < {{dryPct:35}}) {
    digitalWrite(WATER_LED, HIGH);
    Serial.print("Moisture ");
    Serial.print(pct);
    Serial.println("% - WATER ME!");
  } else {
    digitalWrite(WATER_LED, LOW);
    Serial.print("Moisture ");
    Serial.print(pct);
    Serial.println("% - happy");
  }
  delay(300);
}`,
  chips: [
    { id: 'dryPct', defaultValue: 35, min: 10, max: 80, step: 5, unit: '%', label: 'Dry alert %' },
  ],
  schematicCaption: 'Soil moisture probe outputs 0–5 V to A0; pin 13 drives the "Water me" alert LED.',
  completeWhen: 'interact',
};
