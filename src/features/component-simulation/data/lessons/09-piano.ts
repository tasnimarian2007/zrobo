import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

/** Assumed scene per implementation plan: 5 coloured keys (D2-D6) + piezo buzzer (D8) */
export const lesson09: Lesson = {
  id: 9,
  title: 'MINI PIANO',
  shortTitle: '9. MINI PIANO',
  thumbKey: 'piano',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'piano-main',
        kind: 'piano-keys',
        pos: { x: bb.x + 14, y: bb.y + 42, z: 12 },
        tooltipTitle: '5-KEY MINI PIANO',
        tooltipBody: 'Click any coloured key or press A, S, D, F, G on your keyboard.',
        pins: { k0: 'D2', k1: 'D3', k2: 'D4', k3: 'D5', k4: 'D6' },
      },
      {
        id: 'buzzer-piano',
        kind: 'buzzer',
        pos: bbHole(bb, 16, 2),
        tooltipTitle: 'PIEZO BUZZER',
        tooltipBody: 'Plays the frequency of whichever piano key is held down.',
        pins: { signal: 'D8' },
      },
    ],
    wires: [
      { id: 'w-k0', from: unoPin(bp, 'D2'), to: bbHole(bb, 2, 5), arcHeight: 34, color: '#ef4444', signal: 'D2', labelT: 0.28 },
      { id: 'w-k1', from: unoPin(bp, 'D3'), to: bbHole(bb, 5, 5), arcHeight: 40, color: '#f59e0b', signal: 'D3', labelT: 0.42 },
      { id: 'w-k2', from: unoPin(bp, 'D4'), to: bbHole(bb, 8, 5), arcHeight: 46, color: '#22c55e', signal: 'D4', labelT: 0.56 },
      { id: 'w-k3', from: unoPin(bp, 'D5'), to: bbHole(bb, 11, 5), arcHeight: 52, color: '#38bdf8', signal: 'D5', labelT: 0.68 },
      { id: 'w-k4', from: unoPin(bp, 'D6'), to: bbHole(bb, 14, 5), arcHeight: 58, color: '#a855f7', signal: 'D6', labelT: 0.78 },
      { id: 'w-buz', from: unoPin(bp, 'D8'), to: bbHole(bb, 16, 1), arcHeight: 62, color: '#1fb5b0', signal: 'D8', labelT: 0.5 },
      { id: 'w-gnd', from: unoPin(bp, 'GND'), to: bbHole(bb, 2, 10), arcHeight: 26, color: '#1f2937', signal: 'GND', labelT: 0.45 },
    ],
  },
  callouts: [
    {
      id: 'c-keys',
      icon: 'button',
      title: 'KEYS (A S D F G)',
      text: 'Click the coloured keys or use keyboard A–G.',
      anchor3D: { x: bb.x + 56, y: bb.y + 52, z: 24 },
      card: { x: 40, y: 11 },
    },
    {
      id: 'c-buz',
      icon: 'sound',
      title: 'BUZZER',
      text: 'Plays the matching note from the frequency array.',
      anchor3D: { ...bbHole(bb, 16, 2), z: 26 },
      card: { x: 78, y: 13 },
    },
    {
      id: 'c-pins',
      icon: 'pins',
      title: 'ONE PIN PER KEY',
      text: 'Pins 2–6 use INPUT_PULLUP — LOW means pressed.',
      anchor3D: unoPin(bp, 'D4'),
      card: { x: 18, y: 80 },
    },
    {
      id: 'c-notes',
      icon: 'wave',
      title: 'NOTES',
      text: 'C4 (262) · D4 (294) · E4 (330) · F4 (349) · G4 (392) Hz.',
      anchor3D: { x: bb.x + 92, y: bb.y + 58, z: 18 },
      card: { x: 75, y: 82 },
    },
  ],
  overview: {
    title: 'MINI PIANO',
    body: 'Wire five push-button keys to pins 2–6 and store a musical scale in an array. A compact for-loop scans every key and plays the matching frequency on the buzzer.',
    rows: [
      { icon: 'button', text: 'Click the coloured keys or press A S D F G on your keyboard' },
      { icon: 'pins', text: 'Uses ', code: 'INPUT_PULLUP', suffix: ' so no external resistors are needed' },
      { icon: 'sound', text: 'Arrays pair each pin with its note frequency and name' },
    ],
  },
  pinoutSubtitle: 'Five active-LOW keys on D2–D6 plus the piezo buzzer on D8.',
  pinout: [
    { pin: 'D2–D6', connects: 'Keys A, S, D, F, G', does: 'Read LOW when pressed (INPUT_PULLUP).', color: '#22c55e' },
    { pin: 'D8', connects: 'Piezo buzzer (+)', does: 'Plays C4–G4 square waves.', color: '#8b5cf6' },
    { pin: 'GND', connects: 'Common key & buzzer return', does: 'Shared ground rail.', color: '#1f2937' },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    { step: 1, code: 'int notes[] = {262, 294, 330, 349, 392};', text: 'Stores the five pentatonic / C-major pitches in an array.' },
    { step: 2, code: 'for (int i = 0; i < 5; i++)', text: 'Loops across pins 2 to 6 checking digitalRead(keys[i]) == LOW.' },
    { step: 3, code: 'tone(BUZZER, notes[i]);', text: 'Sounds the pressed note and prints its name & Hz to Serial.' },
  ],
  specs: [
    { label: 'KEYS', value: '5 momentary switches (C4–G4)' },
    { label: 'INPUT MODE', value: 'Internal ~35 kΩ pull-up', code: 'INPUT_PULLUP' },
    { label: 'POLYPHONY', value: 'Monophonic (1 tone at a time)' },
    { label: 'KEYBOARD SHORTCUT', value: 'A · S · D · F · G' },
  ],
  code: `const int BUZZER = 8;
const int keys[] = {2, 3, 4, 5, 6};
const int notes[] = {262, 294, 330, 349, 392};
const char* names[] = {"C4", "D4", "E4", "F4", "G4"};

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 5; i++) {
    pinMode(keys[i], INPUT_PULLUP);
  }
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  bool playing = false;
  for (int i = 0; i < 5; i++) {
    if (digitalRead(keys[i]) == LOW) {
      tone(BUZZER, notes[i]);
      Serial.print(names[i]);
      Serial.print(" ");
      Serial.print(notes[i]);
      Serial.println(" Hz");
      playing = true;
      break;
    }
  }
  if (!playing) noTone(BUZZER);
  delay({{scanMs:45}});
}`,
  chips: [
    { id: 'scanMs', defaultValue: 45, min: 20, max: 200, step: 5, unit: 'ms', label: 'Scan interval' },
  ],
  schematicCaption: 'Each key shorts its INPUT_PULLUP pin to GND; pin 8 drives the buzzer with the matching note.',
  completeWhen: 'interact',
};
