import { Lesson } from '../types';
import { UNO_SOLO_POS } from '../boardCoords';

const bp = UNO_SOLO_POS;

export const lesson01: Lesson = {
  id: 1,
  title: 'MEET THE BOARD',
  shortTitle: '1. MEET THE BOARD',
  thumbKey: 'meet',
  scene: {
    board: true,
    boardPos: bp,
    parts: [],
    wires: [],
  },
  callouts: [
    {
      id: 'usb',
      icon: 'usb',
      title: 'USB PORT',
      text: 'Connects to your computer for programming and power.',
      anchor3D: { x: bp.x + 12, y: bp.y + 24, z: 24 },
      card: { x: 16, y: 17 },
    },
    {
      id: 'mcu',
      icon: 'chip',
      title: 'MICROCONTROLLER',
      text: 'ATmega328P runs your code.',
      anchor3D: { x: bp.x + 96, y: bp.y + 72, z: 19 },
      card: { x: 47, y: 11 },
    },
    {
      id: 'digital',
      icon: 'pins',
      title: 'DIGITAL PINS',
      text: 'Pins 0–13 for digital input/output. (~ PWM on some pins)',
      anchor3D: { x: bp.x + 94, y: bp.y + 8, z: 21 },
      card: { x: 80, y: 20 },
    },
    {
      id: 'jack',
      icon: 'power',
      title: 'POWER JACK',
      text: 'External DC power (7–12V recommended).',
      anchor3D: { x: bp.x + 12, y: bp.y + 84, z: 21 },
      card: { x: 15, y: 74 },
    },
    {
      id: 'power-pins',
      icon: 'plug',
      title: 'POWER PINS',
      text: '5V, 3.3V, GND and VIN for power.',
      anchor3D: { x: bp.x + 78, y: bp.y + 104, z: 21 },
      card: { x: 37, y: 84 },
    },
    {
      id: 'analog-pins',
      icon: 'wave',
      title: 'ANALOG PINS',
      text: 'A0–A5 for reading analog signals.',
      anchor3D: { x: bp.x + 124, y: bp.y + 104, z: 21 },
      card: { x: 82, y: 80 },
    },
  ],
  overview: {
    title: 'UNO R3 BOARD',
    body: 'The Uno is a popular microcontroller board based on the ATmega328P. It is easy to use and ideal for learning electronics, programming, and hardware prototyping.',
    rows: [
      { icon: 'chip', text: 'Open-source hardware architecture' },
      { icon: 'led', text: 'Built-in LED on pin 13 for instant tests' },
      { icon: 'board', text: 'Used in education, robotics, and real-world prototypes' },
    ],
  },
  pinoutSubtitle: "How the Uno's headers are grouped.",
  pinout: [
    {
      pin: 'D0–D13',
      connects: 'Digital I/O',
      does: 'Read buttons, drive LEDs. ~3, 5, 6, 9, 10, 11 support PWM.',
      color: '#2e4a9e',
    },
    {
      pin: 'A0–A5',
      connects: 'Analog in',
      does: '10-bit readings, 0–1023 for 0–5 V.',
      color: '#1fb5b0',
    },
    {
      pin: '5V · 3.3V',
      connects: 'Power out',
      does: 'Regulated supply for sensors and modules.',
      color: '#d94343',
    },
    {
      pin: 'GND',
      connects: 'Ground',
      does: 'Every circuit returns here.',
      color: '#1f2937',
    },
    {
      pin: 'VIN',
      connects: 'Power in',
      does: 'Raw jack voltage, 7–12 V.',
      color: '#c96f28',
    },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    {
      step: 1,
      code: 'pinMode(LED_BUILTIN, OUTPUT)',
      text: 'Configures pin 13 (connected to the tiny yellow "L" LED on the board) as a digital output.',
    },
    {
      step: 2,
      code: 'digitalWrite(LED_BUILTIN, HIGH)',
      text: 'Drives pin 13 to 5 V, turning the on-board "L" LED bright.',
    },
    {
      step: 3,
      code: 'delay(1000)',
      text: 'Pauses the microcontroller for 1000 milliseconds (1 second) before switching the LED back off.',
    },
    {
      step: 4,
      code: 'void loop()',
      text: 'Repeats forever as long as the board has power.',
    },
  ],
  specs: [
    { label: 'MICROCONTROLLER', value: 'ATmega328P' },
    { label: 'OPERATING VOLTAGE', value: '5 V' },
    { label: 'INPUT VOLTAGE', value: '7–12 V' },
    { label: 'DIGITAL I/O PINS', value: '14 (6 PWM)' },
    { label: 'ANALOG INPUTS', value: '6' },
    { label: 'FLASH MEMORY', value: '32 KB' },
    { label: 'SRAM / EEPROM', value: '2 KB / 1 KB' },
    { label: 'CLOCK SPEED', value: '16 MHz' },
  ],
  code: `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay({{blinkOn:1000}});
  digitalWrite(LED_BUILTIN, LOW);
  delay({{blinkOff:1000}});
}`,
  chips: [
    { id: 'blinkOn', defaultValue: 1000, min: 80, max: 3000, step: 50, unit: 'ms', label: 'On time' },
    { id: 'blinkOff', defaultValue: 1000, min: 80, max: 3000, step: 50, unit: 'ms', label: 'Off time' },
  ],
  schematicCaption: 'The LED marked L, built right onto pin 13 of the board.',
  completeWhen: 'run',
};
