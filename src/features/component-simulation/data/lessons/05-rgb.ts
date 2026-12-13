import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

export const lesson05: Lesson = {
  id: 5,
  title: 'MIX COLOURS',
  shortTitle: '5. MIX COLOURS',
  thumbKey: 'rgb',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'rgb-main',
        kind: 'rgb-led',
        pos: bbHole(bb, 11, 5),
        tooltipTitle: 'RGB LED (COMMON CATHODE)',
        tooltipBody: 'Click the RGB LED to open the colour mixer, or edit the R, G, B chips in code.',
        pins: { r: 'D9', g: 'D10', b: 'D11' },
      },
      {
        id: 'res-r',
        kind: 'resistor',
        pos: bbHole(bb, 9, 8),
        tooltipTitle: '220 Ω RED RESISTOR',
        tooltipBody: 'Limits current for the red channel (pin ~9).',
      },
      {
        id: 'res-g',
        kind: 'resistor',
        pos: bbHole(bb, 11, 8),
        tooltipTitle: '220 Ω GREEN RESISTOR',
        tooltipBody: 'Limits current for the green channel (pin ~10).',
      },
      {
        id: 'res-b',
        kind: 'resistor',
        pos: bbHole(bb, 13, 8),
        tooltipTitle: '220 Ω BLUE RESISTOR',
        tooltipBody: 'Limits current for the blue channel (pin ~11).',
      },
    ],
    wires: [
      {
        id: 'w-gnd',
        from: unoPin(bp, 'GND_TOP'),
        to: bbHole(bb, 7, 4),
        arcHeight: 32,
        color: '#1f2937',
        signal: 'GND',
      },
      {
        id: 'w-r',
        from: unoPin(bp, 'D9'),
        to: bbHole(bb, 9, 3),
        arcHeight: 44,
        color: '#dc2626',
        signal: 'D9',
      },
      {
        id: 'w-g',
        from: unoPin(bp, 'D10'),
        to: bbHole(bb, 11, 3),
        arcHeight: 50,
        color: '#16a34a',
        signal: 'D10',
      },
      {
        id: 'w-b',
        from: unoPin(bp, 'D11'),
        to: bbHole(bb, 13, 3),
        arcHeight: 56,
        color: '#2563eb',
        signal: 'D11',
      },
    ],
  },
  callouts: [
    {
      id: 'c-gnd',
      icon: 'gnd',
      title: 'GND',
      text: 'The longest leg is the shared ground.',
      anchor3D: unoPin(bp, 'GND_TOP'),
      card: { x: 16, y: 12 },
    },
    {
      id: 'c-pwm',
      icon: 'pins',
      title: 'PINS ~9 · ~10 · ~11',
      text: 'One PWM pin for each colour channel.',
      anchor3D: unoPin(bp, 'D10'),
      card: { x: 42, y: 10 },
    },
    {
      id: 'c-rgb',
      icon: 'rgb',
      title: 'RGB LED',
      text: 'Three tiny LEDs inside one dome — click to mix.',
      anchor3D: { ...bbHole(bb, 11, 5), z: 34 },
      card: { x: 78, y: 13 },
    },
    {
      id: 'c-res3',
      icon: 'resistor',
      title: '3 RESISTORS',
      text: 'One 220 Ω resistor per channel keeps current safe.',
      anchor3D: { ...bbHole(bb, 11, 8), z: 18 },
      card: { x: 72, y: 82 },
    },
  ],
  overview: {
    title: 'MIX COLOURS',
    body: 'An RGB LED packs three LEDs — red, green and blue — under one milky lens. Dim each one separately and their light blends into almost any colour you like.',
    rows: [
      { icon: 'pins', text: 'One PWM pin per colour, 0–255 each' },
      { icon: 'rgb', text: 'Light mixes: red + green makes yellow' },
      { icon: 'led', text: 'Click the LED or edit the R, G, B chips to mix your own colour' },
    ],
  },
  pinoutSubtitle: 'Three PWM outputs plus one shared ground.',
  pinout: [
    {
      pin: '~D9',
      connects: '220 Ω → Red leg',
      does: 'Controls red channel brightness (0–255).',
      color: '#dc2626',
    },
    {
      pin: '~D10',
      connects: '220 Ω → Green leg',
      does: 'Controls green channel brightness (0–255).',
      color: '#16a34a',
    },
    {
      pin: '~D11',
      connects: '220 Ω → Blue leg',
      does: 'Controls blue channel brightness (0–255).',
      color: '#2563eb',
    },
    {
      pin: 'GND',
      connects: 'Common cathode (longest leg)',
      does: 'Shared return path for all three LEDs.',
      color: '#1f2937',
    },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    {
      step: 1,
      code: 'analogWrite(RED, 170)',
      text: 'Sets the red channel PWM duty cycle out of 255.',
    },
    {
      step: 2,
      code: 'analogWrite(GREEN, 40)',
      text: 'Blends in green light — try setting R=255, G=200, B=0 for warm yellow!',
    },
    {
      step: 3,
      code: 'analogWrite(BLUE, 255)',
      text: 'Full-strength blue combined with red creates bright violet.',
    },
    {
      step: 4,
      text: 'Click the RGB LED in the scene to open interactive sliders synced directly with the code chips.',
    },
  ],
  specs: [
    { label: 'PACKAGE', value: '5 mm 4-pin common cathode' },
    { label: 'COLOUR DEPTH', value: '24-bit (16.7 M shades)' },
    { label: 'PWM CHANNELS', value: '3 (pins ~9, ~10, ~11)' },
    { label: 'RESISTORS', value: '3 × 220 Ω (one per diode)' },
  ],
  code: `const int RED = 9;
const int GREEN = 10;
const int BLUE = 11;

void setup() {
  Serial.begin(9600);
  pinMode(RED, OUTPUT);
  pinMode(GREEN, OUTPUT);
  pinMode(BLUE, OUTPUT);
}

void loop() {
  analogWrite(RED, {{red:170}});
  analogWrite(GREEN, {{green:40}});
  analogWrite(BLUE, {{blue:255}});
  delay(120);
}`,
  chips: [
    { id: 'red', defaultValue: 170, min: 0, max: 255, step: 5, label: 'Red' },
    { id: 'green', defaultValue: 40, min: 0, max: 255, step: 5, label: 'Green' },
    { id: 'blue', defaultValue: 255, min: 0, max: 255, step: 5, label: 'Blue' },
  ],
  schematicCaption: 'Three PWM pins feed independent 220 Ω resistors into the RGB LED with a shared cathode to GND.',
  completeWhen: 'interact',
};
