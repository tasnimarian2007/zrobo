import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

export const lesson02: Lesson = {
  id: 2,
  title: 'BLINK AN LED',
  shortTitle: '2. BLINK AN LED',
  thumbKey: 'blink',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'led-main',
        kind: 'led',
        pos: bbHole(bb, 11, 5),
        color: '#ef4444',
        tooltipTitle: '5MM LED',
        tooltipBody: 'Click the LED to cycle colours (Red, Green, Blue, Amber, White).',
        pins: { anode: 'D13' },
      },
      {
        id: 'res-main',
        kind: 'resistor',
        pos: bbHole(bb, 8, 6),
        tooltipTitle: '220 Ω RESISTOR',
        tooltipBody: 'Limits LED current to a safe level. Click to cycle resistor values.',
      },
    ],
    wires: [
      {
        id: 'w-d13',
        from: unoPin(bp, 'D13'),
        to: bbHole(bb, 11, 3),
        arcHeight: 42,
        color: '#d97706',
        signal: 'D13',
      },
      {
        id: 'w-gnd',
        from: unoPin(bp, 'GND_TOP'),
        to: bbHole(bb, 5, 6),
        arcHeight: 34,
        color: '#222b3a',
        signal: 'GND',
      },
    ],
  },
  callouts: [
    {
      id: 'c-gnd',
      icon: 'gnd',
      title: 'GND',
      text: 'Ground — where electrical current returns.',
      anchor3D: unoPin(bp, 'GND_TOP'),
      card: { x: 14, y: 15 },
    },
    {
      id: 'c-d13',
      icon: 'pins',
      title: 'PIN 13',
      text: 'Digital output switches between HIGH and LOW.',
      anchor3D: unoPin(bp, 'D13'),
      card: { x: 40, y: 11 },
    },
    {
      id: 'c-led',
      icon: 'led',
      title: 'LED',
      text: 'Lights up when pin 13 goes HIGH. Click to change colour.',
      anchor3D: { ...bbHole(bb, 11, 5), z: 32 },
      card: { x: 78, y: 15 },
    },
    {
      id: 'c-builtin',
      icon: 'board',
      title: 'BUILT-IN LED',
      text: 'The "L" LED mirrors pin 13 right on the board.',
      anchor3D: { x: bp.x + 56, y: bp.y + 38, z: 16 },
      card: { x: 24, y: 80 },
    },
    {
      id: 'c-res',
      icon: 'resistor',
      title: 'RESISTOR',
      text: '220 Ω keeps the LED from drawing too much current.',
      anchor3D: { ...bbHole(bb, 8, 6), z: 18 },
      card: { x: 74, y: 82 },
    },
  ],
  overview: {
    title: 'BLINK AN LED',
    body: 'The classic first circuit: an LED and a resistor on a breadboard, driven by pin 13. Switching the pin between HIGH (5 V) and LOW (0 V) makes it blink.',
    rows: [
      { icon: 'pins', text: 'Digital output with ', code: 'digitalWrite()' },
      { icon: 'resistor', text: 'Click the resistor to try different values' },
      { icon: 'led', text: 'Click the LED to change its colour and edit the delay chips' },
    ],
  },
  pinoutSubtitle: 'Two wires complete the LED circuit.',
  pinout: [
    {
      pin: 'D13',
      connects: 'LED anode (+)',
      does: 'Supplies 5 V when HIGH, 0 V when LOW.',
      color: '#d97706',
    },
    {
      pin: 'GND',
      connects: '220 Ω resistor → LED cathode (-)',
      does: 'Completes the return path to ground.',
      color: '#1f2937',
    },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    {
      step: 1,
      code: 'const int LED_PIN = 13;',
      text: 'Names pin 13 so the rest of the sketch is easy to read.',
    },
    {
      step: 2,
      code: 'pinMode(LED_PIN, OUTPUT);',
      text: 'Sets pin 13 to drive voltage out rather than read.',
    },
    {
      step: 3,
      code: 'digitalWrite(LED_PIN, HIGH);',
      text: 'Turns both the breadboard LED and the on-board "L" LED on.',
    },
    {
      step: 4,
      code: 'delay(500);',
      text: 'Waits half a second. Click the highlighted number in the editor to speed it up or slow it down live!',
    },
  ],
  specs: [
    { label: 'LED FORWARD VOLTAGE', value: '≈ 2.0 V (Red)' },
    { label: 'SAFE CURRENT', value: '10–20 mA' },
    { label: 'SERIES RESISTOR', value: '220 Ω – 1 kΩ' },
    { label: 'PIN OUTPUT', value: '5 V · max 40 mA' },
  ],
  code: `const int LED_PIN = 13;

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("LED ON");
  delay({{onMs:500}});
  digitalWrite(LED_PIN, LOW);
  Serial.println("LED OFF");
  delay({{offMs:500}});
}`,
  chips: [
    { id: 'onMs', defaultValue: 500, min: 60, max: 3000, step: 50, unit: 'ms', label: 'On delay' },
    { id: 'offMs', defaultValue: 500, min: 60, max: 3000, step: 50, unit: 'ms', label: 'Off delay' },
  ],
  schematicCaption: 'Pin 13 drives current through the LED and 220 Ω current-limiting resistor to GND.',
  completeWhen: 'interact',
};
