import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

export const lesson03: Lesson = {
  id: 3,
  title: 'PUSH A BUTTON',
  shortTitle: '3. PUSH A BUTTON',
  thumbKey: 'button',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'btn-main',
        kind: 'button',
        pos: bbHole(bb, 7, 5),
        tooltipTitle: 'TACTILE PUSH BUTTON',
        tooltipBody: 'Click and hold (or click in Toggle mode) to send 5 V to pin 2.',
        pins: { signal: 'D2' },
      },
      {
        id: 'res-pulldown',
        kind: 'resistor',
        pos: bbHole(bb, 4, 8),
        label: '10kΩ',
        tooltipTitle: '10 kΩ PULL-DOWN RESISTOR',
        tooltipBody: 'Holds pin 2 cleanly at LOW (0 V) when the button is released.',
      },
      {
        id: 'led-btn',
        kind: 'led',
        pos: bbHole(bb, 15, 5),
        color: '#ef4444',
        tooltipTitle: 'OUTPUT LED',
        tooltipBody: 'Mirrors the button state via pin 13.',
        pins: { anode: 'D13' },
      },
      {
        id: 'res-led',
        kind: 'resistor',
        pos: bbHole(bb, 13, 7),
        label: '220Ω',
        tooltipTitle: '220 Ω LED RESISTOR',
        tooltipBody: 'Limits current through the LED.',
      },
    ],
    wires: [
      {
        id: 'w-5v',
        from: unoPin(bp, '5V'),
        to: bbHole(bb, 6, 9),
        arcHeight: 36,
        color: '#dc2626',
        signal: '5V',
      },
      {
        id: 'w-gnd',
        from: unoPin(bp, 'GND'),
        to: bbHole(bb, 2, 9),
        arcHeight: 28,
        color: '#1f2937',
        signal: 'GND',
      },
      {
        id: 'w-d2',
        from: unoPin(bp, 'D2'),
        to: bbHole(bb, 8, 3),
        arcHeight: 46,
        color: '#2563eb',
        signal: 'D2',
      },
      {
        id: 'w-d13',
        from: unoPin(bp, 'D13'),
        to: bbHole(bb, 15, 3),
        arcHeight: 54,
        color: '#d97706',
        signal: 'D13',
      },
    ],
  },
  callouts: [
    {
      id: 'c-btn',
      icon: 'button',
      title: 'PUSH BUTTON',
      text: 'Click and hold — pin 2 reads HIGH.',
      anchor3D: { ...bbHole(bb, 7, 5), z: 24 },
      card: { x: 42, y: 10 },
    },
    {
      id: 'c-led',
      icon: 'led',
      title: 'LED',
      text: 'Your code decides when it lights.',
      anchor3D: { ...bbHole(bb, 15, 5), z: 32 },
      card: { x: 78, y: 13 },
    },
    {
      id: 'c-d2',
      icon: 'pins',
      title: 'PIN 2 (INPUT)',
      text: 'digitalRead(2) sees HIGH or LOW.',
      anchor3D: unoPin(bp, 'D2'),
      card: { x: 18, y: 80 },
    },
    {
      id: 'c-pd',
      icon: 'resistor',
      title: 'PULL-DOWN',
      text: '10 kΩ keeps pin 2 LOW when released.',
      anchor3D: { ...bbHole(bb, 4, 8), z: 18 },
      card: { x: 72, y: 82 },
    },
  ],
  overview: {
    title: 'PUSH A BUTTON',
    body: 'Your first input from the world. A push button connects pin 2 to 5 V while you hold it; a 10 kΩ resistor keeps the pin at 0 V when you let go.',
    rows: [
      { icon: 'button', text: 'Click and hold the button in the scene' },
      { icon: 'pins', text: 'Read a pin with ', code: 'digitalRead()' },
      { icon: 'wave', text: 'Switch between "Hold" and "Toggle" logic' },
    ],
  },
  pinoutSubtitle: 'How the button circuit is wired.',
  pinout: [
    {
      pin: '5V',
      connects: 'Button (left)',
      does: 'Feeds 5 V into the switch.',
      color: '#dc2626',
    },
    {
      pin: 'D2',
      connects: 'Button (right) + 10 kΩ pull-down',
      does: 'Reads HIGH while the button is pressed.',
      color: '#2563eb',
    },
    {
      pin: 'GND',
      connects: '10 kΩ pull-down + LED cathode',
      does: 'Pulls D2 LOW when the button is released.',
      color: '#1f2937',
    },
    {
      pin: 'D13',
      connects: '220 Ω → LED',
      does: 'The output your sketch controls.',
      color: '#d97706',
    },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    {
      step: 1,
      code: 'pinMode(BUTTON, INPUT)',
      text: 'Listens on pin 2 instead of driving it.',
    },
    {
      step: 2,
      code: 'digitalRead(BUTTON)',
      text: 'Returns HIGH while the button is held, LOW otherwise.',
    },
    {
      step: 3,
      code: 'digitalWrite(LED, pressed)',
      text: 'In Hold mode the LED directly mirrors the button state.',
    },
    {
      step: 4,
      text: 'In Toggle mode, each press flips the latched state on or off.',
    },
  ],
  specs: [
    { label: 'BUTTON', value: '12 mm tactile switch' },
    { label: 'PULL-DOWN', value: '10 kΩ to GND' },
    { label: 'THRESHOLDS', value: 'LOW < 1.5 V · HIGH > 3 V' },
    { label: 'BOUNCE', value: 'Contacts chatter for ~5 ms' },
    { label: 'ALTERNATIVE', value: 'INPUT_PULLUP needs no resistor', code: 'INPUT_PULLUP' },
  ],
  code: `const int BUTTON = 2;
const int LED = 13;

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  int pressed = digitalRead(BUTTON);
  digitalWrite(LED, pressed);
  Serial.println(pressed == HIGH ? "D2 = HIGH" : "D2 = LOW");
  delay({{pollMs:120}});
}`,
  chips: [
    { id: 'pollMs', defaultValue: 120, min: 40, max: 1000, step: 20, unit: 'ms', label: 'Poll rate' },
  ],
  schematicCaption: '5 V feeds the button; pin 2 reads HIGH when pressed and is pulled LOW by 10 kΩ when open.',
  completeWhen: 'interact',
};
