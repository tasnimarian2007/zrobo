import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

export const lesson16: Lesson = {
  id: 16,
  title: 'BUILD A PROJECT',
  shortTitle: '16. BUILD A PROJECT',
  thumbKey: 'project',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'sonar-proj',
        kind: 'hcsr04',
        pos: bbHole(bb, 8, 8),
        tooltipTitle: 'HC-SR04 DISTANCE SENSOR',
        tooltipBody: 'Continuously pings the approaching car to compute distance in cm.',
        pins: { trig: 'D9', echo: 'D10' },
      },
      {
        id: 'traffic-main',
        kind: 'traffic-light',
        pos: bbHole(bb, 16, 7),
        tooltipTitle: 'TRAFFIC LIGHT (CLICK FOR THRESHOLDS)',
        tooltipBody: 'Green = clear, Yellow = slow down, Red = stop! Click to edit cm thresholds.',
        pins: { green: 'D2', yellow: 'D3', red: 'D4' },
      },
      {
        id: 'car-proj',
        kind: 'obstacle',
        pos: { x: bb.x + 56, y: bb.y + 132, z: 0 },
        tooltipTitle: 'TOY CAR (DRAG CLOSER)',
        tooltipBody: 'Drag closer to watch Green → Yellow → Red switch live!',
      },
    ],
    wires: [
      { id: 'w-5v', from: unoPin(bp, '5V'), to: bbHole(bb, 5, 5), arcHeight: 34, color: '#dc2626', signal: '5V', labelT: 0.3 },
      { id: 'w-gnd', from: unoPin(bp, 'GND'), to: bbHole(bb, 11, 5), arcHeight: 28, color: '#1f2937', signal: 'GND', labelT: 0.7 },
      { id: 'w-trig', from: unoPin(bp, 'D9'), to: bbHole(bb, 7, 5), arcHeight: 46, color: '#f59e0b', signal: 'TRIG', labelT: 0.42 },
      { id: 'w-echo', from: unoPin(bp, 'D10'), to: bbHole(bb, 9, 5), arcHeight: 52, color: '#16a34a', signal: 'ECHO', labelT: 0.6 },
      { id: 'w-grn', from: unoPin(bp, 'D2'), to: bbHole(bb, 15, 4), arcHeight: 58, color: '#22c55e', signal: 'D2', labelT: 0.36 },
      { id: 'w-yel', from: unoPin(bp, 'D3'), to: bbHole(bb, 16, 4), arcHeight: 64, color: '#eab308', signal: 'D3', labelT: 0.54 },
      { id: 'w-red', from: unoPin(bp, 'D4'), to: bbHole(bb, 17, 4), arcHeight: 70, color: '#ef4444', signal: 'D4', labelT: 0.72 },
    ],
  },
  callouts: [
    {
      id: 'c-sens',
      icon: 'sonar',
      title: 'DISTANCE SENSOR',
      text: 'Keeps an eye on the approaching obstacle.',
      anchor3D: { ...bbHole(bb, 8, 8), z: 34 },
      card: { x: 46, y: 11 },
    },
    {
      id: 'c-tl',
      icon: 'traffic',
      title: 'TRAFFIC LIGHT',
      text: 'Click it to change the cm thresholds.',
      anchor3D: { ...bbHole(bb, 16, 7), z: 46 },
      card: { x: 80, y: 13 },
    },
    {
      id: 'c-logic',
      icon: 'chip',
      title: 'YOUR LOGIC',
      text: 'Comparisons choose which light turns on.',
      anchor3D: { x: bp.x + 92, y: bp.y + 72, z: 20 },
      card: { x: 18, y: 80 },
    },
    {
      id: 'c-car',
      icon: 'car',
      title: 'OBSTACLE',
      text: 'Drag it closer and watch the lights react.',
      anchor3D: { x: bb.x + 56, y: bb.y + 132, z: 18 },
      card: { x: 76, y: 82 },
    },
  ],
  overview: {
    title: 'PARKING SENSOR',
    body: 'Put everything together! The distance sensor watches the obstacle and a traffic light tells the driver when to stop. Click the lights to tweak the thresholds.',
    rows: [
      { icon: 'chip', text: 'Decisions with ', code: 'if / else if / else', suffix: ' comparisons' },
      { icon: 'traffic', text: 'Three outputs (pins 2, 3, 4), one for each colour' },
      { icon: 'sonar', text: 'Reuses the HC-SR04 distance logic from Lesson 7' },
    ],
  },
  pinoutSubtitle: 'HC-SR04 on pins 9–10 plus three traffic light outputs on pins 2–4.',
  pinout: [
    { pin: 'D2 · D3 · D4', connects: 'Green · Yellow · Red LEDs', does: 'Indicates clear, caution, or stop distance.', color: '#ef4444' },
    { pin: 'D9 · D10', connects: 'HC-SR04 TRIG & ECHO', does: 'Measures distance in centimetres.', color: '#f59e0b' },
    { pin: '5V · GND', connects: 'Sensor & LED common ground', does: 'Powers the complete parking system.', color: '#1f2937' },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    { step: 1, code: 'for (int p = 2; p <= 4; p++) pinMode(p, OUTPUT);', text: 'Configures Green (2), Yellow (3), and Red (4) in one clean loop.' },
    { step: 2, code: 'long cm = pulseIn(ECHO, HIGH) / 58;', text: 'Reads the exact distance to the toy car in centimetres.' },
    { step: 3, code: 'if (cm < 15) ... else if (cm < 30) ...', text: 'Lights Red when very close, Yellow when approaching, and Green when safe.' },
  ],
  specs: [
    { label: 'PROJECT', value: 'Garage Parking Assistant' },
    { label: 'RED ZONE', value: '< 15 cm (editable chip)' },
    { label: 'YELLOW ZONE', value: '15–30 cm (editable chip)' },
    { label: 'GREEN ZONE', value: '> 30 cm (safe clearance)' },
  ],
  code: `const int TRIG = 9;
const int ECHO = 10;
const int GRN = 2;
const int YEL = 3;
const int RED = 4;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  for (int p = 2; p <= 4; p++) {
    pinMode(p, OUTPUT);
  }
}

void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  long cm = pulseIn(ECHO, HIGH) / 58;
  digitalWrite(RED, cm < {{redCm:15}});
  digitalWrite(YEL, cm >= {{redCm:15}} && cm < {{yelCm:30}});
  digitalWrite(GRN, cm >= {{yelCm:30}});

  Serial.print(cm);
  if (cm < {{redCm:15}}) {
    Serial.println(" cm - RED - stop!");
  } else if (cm < {{yelCm:30}}) {
    Serial.println(" cm - YELLOW - slow down");
  } else {
    Serial.println(" cm - GREEN - clear");
  }
  delay(150);
}`,
  chips: [
    { id: 'redCm', defaultValue: 15, min: 6, max: 35, step: 1, unit: 'cm', label: 'Red limit' },
    { id: 'yelCm', defaultValue: 30, min: 18, max: 55, step: 1, unit: 'cm', label: 'Yellow limit' },
  ],
  schematicCaption: 'HC-SR04 measures obstacle distance while pins 2, 3, and 4 switch the Green, Yellow, and Red lights.',
  completeWhen: 'interact',
};
