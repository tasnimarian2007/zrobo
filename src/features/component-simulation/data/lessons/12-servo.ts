import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

/** Assumed scene per implementation plan: blue SG90 micro servo on pin ~9 */
export const lesson12: Lesson = {
  id: 12,
  title: 'SWEEP A SERVO',
  shortTitle: '12. SWEEP A SERVO',
  thumbKey: 'servo',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'servo-main',
        kind: 'servo',
        pos: { x: bb.x + 42, y: bb.y + 30, z: 12 },
        tooltipTitle: 'SG90 MICRO SERVO',
        tooltipBody: 'Drag the white horn directly or click to open the angle & sweep panel.',
        pins: { signal: 'D9' },
      },
    ],
    wires: [
      { id: 'w-5v', from: unoPin(bp, '5V'), to: bbHole(bb, 7, 8), arcHeight: 34, color: '#dc2626', signal: '5V', labelT: 0.34 },
      { id: 'w-gnd', from: unoPin(bp, 'GND'), to: bbHole(bb, 9, 8), arcHeight: 28, color: '#1f2937', signal: 'GND', labelT: 0.66 },
      { id: 'w-sig', from: unoPin(bp, 'D9'), to: bbHole(bb, 11, 3), arcHeight: 50, color: '#f59e0b', signal: 'SERVO', labelT: 0.5 },
    ],
  },
  callouts: [
    {
      id: 'c-d9',
      icon: 'pins',
      title: 'PIN ~9',
      text: 'Sends timed control pulses (1–2 ms) every 20 ms.',
      anchor3D: unoPin(bp, 'D9'),
      card: { x: 32, y: 12 },
    },
    {
      id: 'c-servo',
      icon: 'motor',
      title: 'SERVO',
      text: 'Built-in gears and feedback hold an exact angle.',
      anchor3D: { x: bb.x + 54, y: bb.y + 38, z: 36 },
      card: { x: 78, y: 14 },
    },
    {
      id: 'c-wires',
      icon: 'plug',
      title: 'THREE WIRES',
      text: 'Power (5V), ground (GND), and orange signal.',
      anchor3D: unoPin(bp, '5V'),
      card: { x: 18, y: 80 },
    },
    {
      id: 'c-ang',
      icon: 'knob',
      title: 'ANGLE 0–180°',
      text: 'Drag the horn or use the floating control panel.',
      anchor3D: { x: bb.x + 62, y: bb.y + 42, z: 26 },
      card: { x: 75, y: 82 },
    },
  ],
  overview: {
    title: 'SWEEP A SERVO',
    body: 'Unlike a regular spinning motor, a servo motor moves to an exact angle between 0° and 180° and holds it there using an internal potentiometer.',
    rows: [
      { icon: 'motor', text: 'Uses ', code: '#include <Servo.h>', suffix: ' and myservo.write(angle)' },
      { icon: 'knob', text: 'Drag the white horn or adjust the floating angle slider' },
      { icon: 'wave', text: 'Toggle "Sweep automatically" to sweep smoothly back and forth' },
    ],
  },
  pinoutSubtitle: 'Three wires: 5V power, GND, and PWM signal on pin ~9.',
  pinout: [
    { pin: '~D9', connects: 'Servo signal (orange)', does: 'Carries 50 Hz servo angle pulses.', color: '#f59e0b' },
    { pin: '5V', connects: 'Servo VCC (red)', does: 'Powers the servo motor and gear train.', color: '#dc2626' },
    { pin: 'GND', connects: 'Servo GND (brown)', does: 'Common ground return.', color: '#1f2937' },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    { step: 1, code: 'myservo.attach(9);', text: 'Links the Servo object to digital pin 9.' },
    { step: 2, code: 'for (int pos = 0; pos <= 180; pos += 5)', text: 'Steps smoothly from 0° across to 180°.' },
    { step: 3, code: 'myservo.write(pos); delay(15);', text: 'Commands each angle and pauses briefly so the horn can keep up.' },
  ],
  specs: [
    { label: 'SERVO', value: 'SG90 9g micro servo' },
    { label: 'TRAVEL', value: '0° – 180° closed-loop' },
    { label: 'PULSE WIDTH', value: '1.0 ms (0°) – 2.0 ms (180°)' },
    { label: 'TORQUE', value: '≈ 1.8 kg·cm at 5 V' },
  ],
  code: `#include <Servo.h>

Servo myservo;

void setup() {
  Serial.begin(9600);
  myservo.attach(9);
}

void loop() {
  for (int pos = 0; pos <= 180; pos += 6) {
    myservo.write(pos);
    delay({{stepMs:25}});
  }
  Serial.println("Reached 180 deg");
  for (int pos = 180; pos >= 0; pos -= 6) {
    myservo.write(pos);
    delay({{stepMs:25}});
  }
  Serial.println("Reached 0 deg");
}`,
  chips: [
    { id: 'stepMs', defaultValue: 25, min: 10, max: 120, step: 5, unit: 'ms', label: 'Step delay' },
  ],
  schematicCaption: 'Pin ~9 sends angle pulses to the SG90 micro servo powered by 5 V and GND.',
  completeWhen: 'interact',
};
