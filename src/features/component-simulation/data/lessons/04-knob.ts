import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

export const lesson04: Lesson = {
  id: 4,
  title: 'TURN A KNOB',
  shortTitle: '4. TURN A KNOB',
  thumbKey: 'knob',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'pot-main',
        kind: 'potentiometer',
        pos: bbHole(bb, 7, 5),
        tooltipTitle: '10 kΩ POTENTIOMETER',
        tooltipBody: 'Drag around the knob (or up/down) to vary voltage on A0 from 0 V to 5 V.',
        pins: { wiper: 'A0' },
      },
      {
        id: 'led-pwm',
        kind: 'led',
        pos: bbHole(bb, 15, 6),
        color: '#ef4444',
        tooltipTitle: 'PWM DIMMABLE LED',
        tooltipBody: 'Brightness smoothly follows the potentiometer using pin ~9 PWM.',
        pins: { anode: 'D9' },
      },
      {
        id: 'res-pwm',
        kind: 'resistor',
        pos: bbHole(bb, 12, 8),
        tooltipTitle: '220 Ω RESISTOR',
        tooltipBody: 'Protects the dimmable LED.',
      },
    ],
    wires: [
      {
        id: 'w-5v',
        from: unoPin(bp, '5V'),
        to: bbHole(bb, 5, 8),
        arcHeight: 34,
        color: '#dc2626',
        signal: '5V',
      },
      {
        id: 'w-gnd',
        from: unoPin(bp, 'GND'),
        to: bbHole(bb, 9, 8),
        arcHeight: 30,
        color: '#1f2937',
        signal: 'GND',
      },
      {
        id: 'w-a0',
        from: unoPin(bp, 'A0'),
        to: bbHole(bb, 7, 8),
        arcHeight: 42,
        color: '#16a34a',
        signal: 'A0',
      },
      {
        id: 'w-d9',
        from: unoPin(bp, 'D9'),
        to: bbHole(bb, 15, 4),
        arcHeight: 50,
        color: '#f59e0b',
        signal: 'D9',
      },
    ],
  },
  callouts: [
    {
      id: 'c-pot',
      icon: 'knob',
      title: 'POTENTIOMETER',
      text: 'Drag around the knob to turn it.',
      anchor3D: { ...bbHole(bb, 7, 5), z: 32 },
      card: { x: 42, y: 11 },
    },
    {
      id: 'c-led',
      icon: 'led',
      title: 'LED',
      text: 'Brightness follows the knob.',
      anchor3D: { ...bbHole(bb, 15, 6), z: 30 },
      card: { x: 76, y: 12 },
    },
    {
      id: 'c-a0',
      icon: 'wave',
      title: 'PIN A0',
      text: 'Reads the knob as a number, 0–1023.',
      anchor3D: unoPin(bp, 'A0'),
      card: { x: 18, y: 78 },
    },
    {
      id: 'c-d9',
      icon: 'pins',
      title: 'PIN ~9 (PWM)',
      text: 'Dims the LED with fast pulses.',
      anchor3D: unoPin(bp, 'D9'),
      card: { x: 73, y: 80 },
    },
  ],
  overview: {
    title: 'TURN A KNOB',
    body: 'A potentiometer is a resistor with a slider. Turning the knob moves the middle leg between 0 V and 5 V, and an analog pin turns that into a number.',
    rows: [
      { icon: 'knob', text: 'Drag around the knob to turn it' },
      { icon: 'wave', text: '', code: 'analogRead()', suffix: ' gives 0–1023' },
      { icon: 'pins', text: '', code: 'analogWrite()', suffix: ' dims the LED, 0–255' },
    ],
  },
  pinoutSubtitle: 'Three legs for the knob and one PWM pin for the LED.',
  pinout: [
    {
      pin: '5V · GND',
      connects: 'Potentiometer outer legs',
      does: 'Sets the 0 V to 5 V voltage divider range.',
      color: '#dc2626',
    },
    {
      pin: 'A0',
      connects: 'Potentiometer middle leg (wiper)',
      does: 'Reads 0–1023 proportional to knob angle.',
      color: '#16a34a',
    },
    {
      pin: '~D9',
      connects: 'LED anode (PWM)',
      does: 'Modulates pulse width (0–255) to set brightness.',
      color: '#f59e0b',
    },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    {
      step: 1,
      code: 'int value = analogRead(POT);',
      text: 'Samples voltage on A0 using the 10-bit ADC, producing a value from 0 to 1023.',
    },
    {
      step: 2,
      code: 'analogWrite(LED, value / 4);',
      text: 'Divides by 4 to scale 0–1023 down to the 8-bit PWM range 0–255.',
    },
    {
      step: 3,
      code: 'Serial.println(value);',
      text: 'Streams the live raw knob reading to the Serial Monitor.',
    },
  ],
  specs: [
    { label: 'POTENTIOMETER', value: '10 kΩ linear, 270° travel' },
    { label: 'ADC', value: '10-bit, 0–1023' },
    { label: 'RESOLUTION', value: '≈ 4.9 mV per step' },
    { label: 'PWM', value: '8-bit, 0–255 at ~490 Hz' },
    { label: 'READ TIME', value: '≈ 100 µs per', code: 'analogRead()' },
  ],
  code: `const int POT = A0;
const int LED = 9;

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
}

void loop() {
  int value = analogRead(POT);
  analogWrite(LED, value / 4);
  Serial.println(value);
  delay({{sampleMs:60}});
}`,
  chips: [
    { id: 'sampleMs', defaultValue: 60, min: 25, max: 500, step: 15, unit: 'ms', label: 'Sample rate' },
  ],
  schematicCaption: 'The potentiometer splits 5 V to GND into a variable wiper voltage read by A0.',
  completeWhen: 'interact',
};
