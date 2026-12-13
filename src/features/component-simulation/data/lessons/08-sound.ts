import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

/** Assumed scene per implementation plan: black piezo buzzer on D8 + push button on D2 */
export const lesson08: Lesson = {
  id: 8,
  title: 'MAKE A SOUND',
  shortTitle: '8. MAKE A SOUND',
  thumbKey: 'sound',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'btn-sound',
        kind: 'button',
        pos: bbHole(bb, 6, 5),
        tooltipTitle: 'PUSH BUTTON',
        tooltipBody: 'Hold to play the note at the chosen frequency (Hz).',
        pins: { signal: 'D2' },
      },
      {
        id: 'res-sound-pd',
        kind: 'resistor',
        pos: bbHole(bb, 3, 8),
        label: '10kΩ',
        tooltipTitle: '10 kΩ PULL-DOWN RESISTOR',
        tooltipBody: 'Keeps pin 2 LOW when the button is not pressed.',
      },
      {
        id: 'buzzer-main',
        kind: 'buzzer',
        pos: bbHole(bb, 14, 5),
        tooltipTitle: 'PIEZO BUZZER',
        tooltipBody: 'A square wave vibrates the piezo disc. Click the buzzer to toggle a short melody!',
        pins: { signal: 'D8' },
      },
    ],
    wires: [
      {
        id: 'w-5v',
        from: unoPin(bp, '5V'),
        to: bbHole(bb, 5, 9),
        arcHeight: 34,
        color: '#dc2626',
        signal: '5V',
        labelT: 0.35,
      },
      {
        id: 'w-gnd',
        from: unoPin(bp, 'GND'),
        to: bbHole(bb, 14, 9),
        arcHeight: 30,
        color: '#1f2937',
        signal: 'GND',
        labelT: 0.65,
      },
      {
        id: 'w-d2',
        from: unoPin(bp, 'D2'),
        to: bbHole(bb, 7, 3),
        arcHeight: 44,
        color: '#2563eb',
        signal: 'D2',
        labelT: 0.42,
      },
      {
        id: 'w-d8',
        from: unoPin(bp, 'D8'),
        to: bbHole(bb, 14, 3),
        arcHeight: 54,
        color: '#8b5cf6',
        signal: 'D8',
        labelT: 0.62,
      },
    ],
  },
  callouts: [
    {
      id: 'c-btn',
      icon: 'button',
      title: 'BUTTON',
      text: 'Press and hold to sound the note.',
      anchor3D: { ...bbHole(bb, 6, 5), z: 24 },
      card: { x: 40, y: 11 },
    },
    {
      id: 'c-buz',
      icon: 'sound',
      title: 'BUZZER',
      text: 'A square wave makes the sound — click to try a melody.',
      anchor3D: { ...bbHole(bb, 14, 5), z: 28 },
      card: { x: 78, y: 14 },
    },
    {
      id: 'c-d8',
      icon: 'pins',
      title: 'PIN 8',
      text: 'Drives the buzzer with tone() square waves.',
      anchor3D: unoPin(bp, 'D8'),
      card: { x: 18, y: 79 },
    },
    {
      id: 'c-hz',
      icon: 'wave',
      title: 'FREQUENCY (HZ)',
      text: 'Higher frequency produces a higher musical pitch.',
      anchor3D: { ...bbHole(bb, 14, 9), z: 16 },
      card: { x: 74, y: 82 },
    },
  ],
  overview: {
    title: 'MAKE A SOUND',
    body: 'A passive piezo buzzer bends a tiny ceramic disc every time voltage flips. Toggle a pin hundreds of times a second and you hear a clear musical pitch.',
    rows: [
      { icon: 'sound', text: '', code: 'tone()', suffix: ' sets the pitch' },
      { icon: 'wave', text: 'Higher frequency means higher pitch' },
      { icon: 'button', text: 'Click the buzzer to try a short melody from an array' },
    ],
  },
  pinoutSubtitle: 'One input pin for the button and one tone output pin for the buzzer.',
  pinout: [
    { pin: 'D8', connects: 'Piezo buzzer (+)', does: 'Outputs square wave via tone(8, Hz).', color: '#8b5cf6' },
    { pin: 'D2', connects: 'Push button + 10 kΩ pull-down', does: 'Reads HIGH while held to play.', color: '#2563eb' },
    { pin: '5V · GND', connects: 'Button supply & buzzer (-)', does: 'Power and shared ground return.', color: '#1f2937' },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    { step: 1, code: 'tone(BUZZER, 440)', text: 'Drives a 440 Hz (concert A4) square wave onto pin 8.' },
    { step: 2, code: 'noTone(BUZZER)', text: 'Stops the waveform immediately when the button is released.' },
    { step: 3, text: 'Click the buzzer in the scene to switch into Melody mode, stepping through an array of notes.' },
  ],
  specs: [
    { label: 'FREQUENCY RANGE', value: '31 Hz – 65 kHz' },
    { label: 'BUZZER TYPE', value: 'Passive (needs tone()) vs Active (fixed beep)' },
    { label: 'VOLUME', value: '≈ 80 dB at 10 cm (add 100 Ω to soften)' },
    { label: 'CONCERT A4', value: '440 Hz' },
  ],
  code: `const int BUTTON = 2;
const int BUZZER = 8;

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  if (digitalRead(BUTTON) == HIGH) {
    tone(BUZZER, {{freqHz:440}});
    Serial.print("Note ");
    Serial.print({{freqHz:440}});
    Serial.println(" Hz");
  } else {
    noTone(BUZZER);
  }
  delay(80);
}`,
  chips: [
    { id: 'freqHz', defaultValue: 440, min: 130, max: 2000, step: 10, unit: 'Hz', label: 'Note' },
  ],
  schematicCaption: 'Pin 8 drives the passive buzzer with a square wave whenever the button pulls pin 2 HIGH.',
  completeWhen: 'interact',
};
