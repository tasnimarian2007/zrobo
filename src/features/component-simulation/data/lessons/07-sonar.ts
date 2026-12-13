import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

export const lesson07: Lesson = {
  id: 7,
  title: 'READ A SENSOR',
  shortTitle: '7. READ A SENSOR',
  thumbKey: 'sonar',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'sonar-main',
        kind: 'hcsr04',
        pos: bbHole(bb, 10, 8),
        tooltipTitle: 'HC-SR04 ULTRASONIC SENSOR',
        tooltipBody: 'Fires a 40 kHz chirp and times the returning echo to measure distance.',
        pins: { trig: 'D9', echo: 'D10' },
      },
      {
        id: 'obstacle-main',
        kind: 'obstacle',
        pos: { x: bb.x + 68, y: bb.y + 132, z: 0 },
        tooltipTitle: 'OBSTACLE (DRAG TO MOVE)',
        tooltipBody: 'Drag closer or farther from the sensor, or click to open the obstacle controls.',
      },
    ],
    wires: [
      {
        id: 'w-5v',
        from: unoPin(bp, '5V'),
        to: bbHole(bb, 7, 5),
        arcHeight: 38,
        color: '#dc2626',
        signal: '5V',
      },
      {
        id: 'w-gnd',
        from: unoPin(bp, 'GND'),
        to: bbHole(bb, 13, 5),
        arcHeight: 34,
        color: '#1f2937',
        signal: 'GND',
      },
      {
        id: 'w-trig',
        from: unoPin(bp, 'D9'),
        to: bbHole(bb, 9, 5),
        arcHeight: 48,
        color: '#f59e0b',
        signal: 'TRIG',
      },
      {
        id: 'w-echo',
        from: unoPin(bp, 'D10'),
        to: bbHole(bb, 11, 5),
        arcHeight: 54,
        color: '#16a34a',
        signal: 'ECHO',
      },
    ],
  },
  callouts: [
    {
      id: 'c-trigecho',
      icon: 'wave',
      title: 'TRIG · ECHO',
      text: 'Pin 9 fires the ping; pin 10 times the echo.',
      anchor3D: unoPin(bp, 'D9'),
      card: { x: 40, y: 12 },
    },
    {
      id: 'c-sonar',
      icon: 'sonar',
      title: 'HC-SR04',
      text: 'Sends a 40 kHz pulse and listens for the echo.',
      anchor3D: { ...bbHole(bb, 10, 8), z: 36 },
      card: { x: 78, y: 13 },
    },
    {
      id: 'c-pwr',
      icon: 'power',
      title: '5V · GND',
      text: 'Power for the sensor, straight from the board.',
      anchor3D: unoPin(bp, '5V'),
      card: { x: 16, y: 78 },
    },
    {
      id: 'c-car',
      icon: 'car',
      title: 'OBSTACLE',
      text: 'Click to swap objects, or drag to move it.',
      anchor3D: { x: bb.x + 68, y: bb.y + 132, z: 18 },
      card: { x: 76, y: 80 },
    },
  ],
  overview: {
    title: 'READ A SENSOR',
    body: 'The HC-SR04 sends a burst of ultrasound and listens for the bounce. How long it takes tells you how far away the obstacle is — the same trick a bat uses.',
    rows: [
      { icon: 'wave', text: 'Trigger a ping, time the echo with ', code: 'pulseIn()' },
      { icon: 'sonar', text: 'Every 58 µs of echo equals about 1 cm' },
      { icon: 'car', text: 'Drag the obstacle or swap shapes in the floating panel' },
    ],
  },
  pinoutSubtitle: 'Four wires connect the HC-SR04 ultrasonic module.',
  pinout: [
    {
      pin: '5V',
      connects: 'HC-SR04 VCC',
      does: 'Powers the ultrasonic transmitter and receiver.',
      color: '#dc2626',
    },
    {
      pin: 'D9',
      connects: 'HC-SR04 TRIG',
      does: '10 µs HIGH pulse starts an ultrasonic burst.',
      color: '#f59e0b',
    },
    {
      pin: 'D10',
      connects: 'HC-SR04 ECHO',
      does: 'Stays HIGH for the round-trip sound travel time.',
      color: '#16a34a',
    },
    {
      pin: 'GND',
      connects: 'HC-SR04 GND',
      does: 'Common ground reference.',
      color: '#1f2937',
    },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    {
      step: 1,
      code: 'digitalWrite(TRIG, HIGH); delayMicroseconds(10);',
      text: 'Fires an 8-cycle 40 kHz ultrasound burst from the T transducer.',
    },
    {
      step: 2,
      code: 'long cm = pulseIn(ECHO, HIGH) / 58;',
      text: 'Measures how many microseconds ECHO stays HIGH and divides by 58 to convert round-trip time to centimetres.',
    },
    {
      step: 3,
      code: 'Serial.println(cm);',
      text: 'Prints the live distance in centimetres to the Serial Monitor.',
    },
  ],
  specs: [
    { label: 'SENSOR', value: 'HC-SR04 Ultrasonic' },
    { label: 'FREQUENCY', value: '40 kHz acoustic burst' },
    { label: 'RANGE', value: '2 cm – 400 cm' },
    { label: 'ACCURACY', value: '± 3 mm' },
    { label: 'SPEED OF SOUND', value: '343 m/s (≈ 29 µs/cm)' },
    { label: 'BEAM ANGLE', value: '≈ 15° cone' },
  ],
  code: `const int TRIG = 9;
const int ECHO = 10;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  long cm = pulseIn(ECHO, HIGH) / 58;
  Serial.println(cm);
  delay({{pingMs:160}});
}`,
  chips: [
    { id: 'pingMs', defaultValue: 160, min: 60, max: 1000, step: 20, unit: 'ms', label: 'Ping interval' },
  ],
  schematicCaption: 'Pin 9 triggers an ultrasonic ping; pin 10 measures the returning echo pulse width.',
  completeWhen: 'interact',
};
