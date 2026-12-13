import { Lesson } from '../types';
import { UNO_DUAL_POS, BB_DUAL_POS, unoPin, bbHole } from '../boardCoords';

const bp = UNO_DUAL_POS;
const bb = BB_DUAL_POS;

/** Assumed scene per implementation plan: TMP36 temperature sensor + warning LED + draggable hair dryer */
export const lesson11: Lesson = {
  id: 11,
  title: 'SENSE HEAT',
  shortTitle: '11. SENSE HEAT',
  thumbKey: 'heat',
  scene: {
    board: true,
    boardPos: bp,
    breadboard: true,
    breadboardPos: bb,
    parts: [
      {
        id: 'temp-main',
        kind: 'temp-sensor',
        pos: bbHole(bb, 8, 7),
        tooltipTitle: 'TMP36 TEMPERATURE SENSOR',
        tooltipBody: 'Outputs 10 mV per °C (+500 mV offset) onto pin A0.',
        pins: { signal: 'A0' },
      },
      {
        id: 'led-warn',
        kind: 'led',
        pos: bbHole(bb, 15, 5),
        color: '#ef4444',
        tooltipTitle: 'OVERHEAT WARNING LED',
        tooltipBody: 'Lights up on pin 13 whenever temperature rises above the threshold chip.',
        pins: { anode: 'D13' },
      },
      {
        id: 'res-warn',
        kind: 'resistor',
        pos: bbHole(bb, 14, 7),
        label: '220Ω',
        tooltipTitle: '220 Ω LED RESISTOR',
        tooltipBody: 'Protects the warning LED.',
      },
      {
        id: 'dryer-main',
        kind: 'hair-dryer',
        pos: { x: bb.x + 56, y: bb.y + 132, z: 0 },
        tooltipTitle: 'HAIR DRYER (DRAG CLOSER)',
        tooltipBody: 'Drag closer to heat the sensor; move away to let it cool back down.',
      },
    ],
    wires: [
      { id: 'w-5v', from: unoPin(bp, '5V'), to: bbHole(bb, 6, 9), arcHeight: 34, color: '#dc2626', signal: '5V', labelT: 0.32 },
      { id: 'w-gnd', from: unoPin(bp, 'GND'), to: bbHole(bb, 10, 9), arcHeight: 28, color: '#1f2937', signal: 'GND', labelT: 0.68 },
      { id: 'w-a0', from: unoPin(bp, 'A0'), to: bbHole(bb, 8, 9), arcHeight: 42, color: '#16a34a', signal: 'TEMP', labelT: 0.5 },
      { id: 'w-d13', from: unoPin(bp, 'D13'), to: bbHole(bb, 15, 3), arcHeight: 54, color: '#f59e0b', signal: 'D13', labelT: 0.58 },
    ],
  },
  callouts: [
    {
      id: 'c-sens',
      icon: 'heat',
      title: 'TEMPERATURE SENSOR',
      text: 'TMP36 turns heat into a steady analog voltage.',
      anchor3D: { ...bbHole(bb, 8, 7), z: 22 },
      card: { x: 40, y: 11 },
    },
    {
      id: 'c-led',
      icon: 'led',
      title: 'WARNING LED',
      text: 'Turns on when heat exceeds the threshold chip.',
      anchor3D: { ...bbHole(bb, 15, 5), z: 32 },
      card: { x: 78, y: 14 },
    },
    {
      id: 'c-a0',
      icon: 'wave',
      title: 'PIN A0',
      text: 'Reads sensor voltage and converts it to °C.',
      anchor3D: unoPin(bp, 'A0'),
      card: { x: 18, y: 80 },
    },
    {
      id: 'c-dryer',
      icon: 'heat',
      title: 'HAIR DRYER',
      text: 'Drag it closer to warm up the sensor.',
      anchor3D: { x: bb.x + 56, y: bb.y + 132, z: 22 },
      card: { x: 75, y: 82 },
    },
  ],
  overview: {
    title: 'SENSE HEAT',
    body: 'A TMP36 temperature sensor outputs a voltage that rises linearly with heat. Convert the analog reading to degrees Celsius and trigger a warning LED when it gets too hot.',
    rows: [
      { icon: 'heat', text: 'Drag the hair dryer closer to warm the sensor' },
      { icon: 'wave', text: 'Voltage formula: ', code: 'V = 0.5 + 0.01 * C' },
      { icon: 'led', text: 'Edit the threshold chip (°C) to change when the alarm lights' },
    ],
  },
  pinoutSubtitle: 'TMP36 analog output to A0 and warning LED on pin 13.',
  pinout: [
    { pin: 'A0', connects: 'TMP36 Vout (middle pin)', does: 'Reads 0.5 V + 10 mV/°C as 0–1023.', color: '#16a34a' },
    { pin: 'D13', connects: 'Warning LED + 220 Ω', does: 'Lights HIGH when temp exceeds threshold.', color: '#f59e0b' },
    { pin: '5V · GND', connects: 'TMP36 outer pins', does: 'Powers the temperature sensor.', color: '#dc2626' },
  ],
  exampleTitle: 'HOW THE CODE WORKS',
  exampleSteps: [
    { step: 1, code: 'float volts = analogRead(A0) * 5.0 / 1023.0;', text: 'Converts the 10-bit ADC count back into volts.' },
    { step: 2, code: 'float tempC = (volts - 0.5) * 100.0;', text: 'Subtracts the 500 mV offset and scales by 100 °C/V.' },
    { step: 3, code: 'digitalWrite(WARN_LED, tempC >= 35);', text: 'Switches on the red warning LED above your threshold.' },
  ],
  specs: [
    { label: 'SENSOR', value: 'TMP36 Analog Thermal IC' },
    { label: 'SCALE FACTOR', value: '10 mV / °C (500 mV at 0 °C)' },
    { label: 'RANGE', value: '−40 °C to +125 °C' },
    { label: 'AMBIENT ROOM', value: '≈ 22 °C' },
  ],
  code: `const int SENSOR = A0;
const int WARN_LED = 13;

void setup() {
  Serial.begin(9600);
  pinMode(WARN_LED, OUTPUT);
}

void loop() {
  int raw = analogRead(SENSOR);
  float volts = raw * 5.0 / 1023.0;
  int tempC = (volts - 0.5) * 100;

  if (tempC >= {{warnC:35}}) {
    digitalWrite(WARN_LED, HIGH);
    Serial.print(tempC);
    Serial.println(" C - HOT!");
  } else {
    digitalWrite(WARN_LED, LOW);
    Serial.print(tempC);
    Serial.println(" C - normal");
  }
  delay(200);
}`,
  chips: [
    { id: 'warnC', defaultValue: 35, min: 24, max: 65, step: 1, unit: '°C', label: 'Warn °C' },
  ],
  schematicCaption: 'TMP36 middle pin feeds A0; pin 13 lights the warning LED above the temperature threshold.',
  completeWhen: 'interact',
};
