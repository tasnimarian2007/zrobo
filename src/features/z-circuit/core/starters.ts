import { CircuitProject, ComponentInstance } from './types';
import { generateBreadboard, holeWorldPosition } from './breadboard';
import { getComponentDef } from './registry';
import { recomputeAttachments, rotateLocalPoint } from './graph';

/**
 * Computes exact component top-left placement so that `anchorPinId` lands
 * precisely on `holeId` of the generated breadboard.
 */
function placePinOnHole(
  board: ReturnType<typeof generateBreadboard>,
  defId: string,
  anchorPinId: string,
  holeId: string,
  rotation: 0 | 90 | 180 | 270 = 0
): { x: number; y: number; rotation: 0 | 90 | 180 | 270 } {
  const def = getComponentDef(defId)!;
  const pin = def.pins.find((p) => p.id === anchorPinId)!;
  const hole = board.holeMap[holeId]!;
  const worldHole = holeWorldPosition(board, hole);
  const localPin = rotateLocalPoint(pin.position.x, pin.position.y, def.size.w, def.size.h, rotation);
  return {
    x: Math.round(worldHole.x - localPin.x),
    y: Math.round(worldHole.y - localPin.y),
    rotation,
  };
}

function finalizeProject(raw: Omit<CircuitProject, 'attachments' | 'updatedAt'>): CircuitProject {
  const boards = raw.breadboards.map(generateBreadboard);
  const attachments = recomputeAttachments(raw.components, boards);
  return {
    ...raw,
    updatedAt: new Date().toISOString(),
    attachments,
  };
}

export interface StarterPreset {
  id: string;
  name: string;
  subtitle: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Debug Challenge';
  build: () => CircuitProject;
}

export const STARTER_PROJECTS: StarterPreset[] = [
  {
    id: 'led-blink',
    name: 'Arduino LED Blink',
    subtitle: 'D13 → 220 Ω → Red LED → GND',
    difficulty: 'Beginner',
    build: () => {
      const bp = { id: 'bb1', specId: 'bb-half' as const, placement: { x: 400, y: 120 } };
      const board = generateBreadboard(bp);

      const components: ComponentInstance[] = [
        {
          id: 'uno1',
          definitionId: 'arduino-uno',
          label: 'UNO1',
          placement: { x: 48, y: 185, rotation: 0 },
          properties: { powered: true },
        },
        {
          id: 'r1',
          definitionId: 'resistor',
          label: 'R1',
          // t1 on col 8 row e, t2 spans 4 pitches to col 12 row e
          placement: placePinOnHole(board, 'resistor', 't1', 'bb1:main:8:e', 0),
          properties: { resistance: 220 },
        },
        {
          id: 'led1',
          definitionId: 'led',
          label: 'LED1',
          // cathode on col 11 row c, anode on col 12 row c (shares strip c12 with R1.t2!)
          placement: placePinOnHole(board, 'led', 'anode', 'bb1:main:12:c', 0),
          properties: { color: 'red' },
        },
      ];

      return finalizeProject({
        schemaVersion: 1,
        id: 'starter-led-blink',
        name: 'Arduino LED Blink',
        breadboards: [bp],
        components,
        wires: [
          {
            id: 'w1',
            a: { kind: 'pin', componentId: 'uno1', pinId: 'D13' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:8:a' },
            color: '#ef4444',
          },
          {
            id: 'w2',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:11:a' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-neg:9' },
            color: '#1e293b',
          },
          {
            id: 'w3',
            a: { kind: 'pin', componentId: 'uno1', pinId: 'GND_TOP' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-neg:2' },
            color: '#1e293b',
          },
        ],
        code: {
          language: 'arduino-cpp',
          source: `// ZRobo Starter 1: Arduino LED Blink
const int ledPin = 13;

void setup() {
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(ledPin, HIGH);
  Serial.println("LED1 ON (D13 = 5V)");
  delay(800);

  digitalWrite(ledPin, LOW);
  Serial.println("LED1 OFF (D13 = 0V)");
  delay(800);
}
`,
        },
        metadata: {
          starterId: 'led-blink',
          task: 'Build and simulate a basic Arduino LED blink circuit using a 220 Ω current-limiting resistor.',
        },
      });
    },
  },
  {
    id: 'button-led',
    name: 'Button-Controlled LED',
    subtitle: 'Tactile switch on D2 with 10 kΩ pull-down → Green LED on D8',
    difficulty: 'Beginner',
    build: () => {
      const bp = { id: 'bb1', specId: 'bb-half' as const, placement: { x: 400, y: 120 } };
      const board = generateBreadboard(bp);

      const components: ComponentInstance[] = [
        {
          id: 'uno1',
          definitionId: 'arduino-uno',
          label: 'UNO1',
          placement: { x: 48, y: 185, rotation: 0 },
          properties: { powered: true },
        },
        {
          id: 'btn1',
          definitionId: 'pushbutton',
          label: 'BTN1',
          // Straddles the breadboard center gap cleanly: t1a at col 7 e, t2a at col 9 e, t1b at col 7 f, t2b at col 9 f
          placement: placePinOnHole(board, 'pushbutton', 't1a', 'bb1:main:7:e', 0),
          properties: { pressed: false },
        },
        {
          id: 'r_pd',
          definitionId: 'resistor',
          label: 'R1',
          // 10k pull-down from col 9 row g to col 13 row g
          placement: placePinOnHole(board, 'resistor', 't1', 'bb1:main:9:g', 0),
          properties: { resistance: 10000 },
        },
        {
          id: 'r_led',
          definitionId: 'resistor',
          label: 'R2',
          placement: placePinOnHole(board, 'resistor', 't1', 'bb1:main:17:e', 0),
          properties: { resistance: 220 },
        },
        {
          id: 'led1',
          definitionId: 'led',
          label: 'LED1',
          placement: placePinOnHole(board, 'led', 'anode', 'bb1:main:21:c', 0),
          properties: { color: 'green' },
        },
      ];

      return finalizeProject({
        schemaVersion: 1,
        id: 'starter-button-led',
        name: 'Button-Controlled LED',
        breadboards: [bp],
        components,
        wires: [
          {
            id: 'w_5v',
            a: { kind: 'pin', componentId: 'uno1', pinId: '5V' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:bot-pos:2' },
            color: '#ef4444',
          },
          {
            id: 'w_gnd',
            a: { kind: 'pin', componentId: 'uno1', pinId: 'GND1' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:bot-neg:2' },
            color: '#1e293b',
          },
          {
            id: 'w_btn_5v',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:7:j' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:bot-pos:6' },
            color: '#ef4444',
          },
          {
            id: 'w_pd_gnd',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:13:j' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:bot-neg:11' },
            color: '#1e293b',
          },
          {
            id: 'w_btn_d2',
            a: { kind: 'pin', componentId: 'uno1', pinId: 'D2' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:9:b' },
            color: '#f59e0b',
          },
          {
            id: 'w_d8_r2',
            a: { kind: 'pin', componentId: 'uno1', pinId: 'D8' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:17:b' },
            color: '#10b981',
          },
          {
            id: 'w_led_gnd',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:20:a' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-neg:16' },
            color: '#1e293b',
          },
          {
            id: 'w_gnd_top',
            a: { kind: 'pin', componentId: 'uno1', pinId: 'GND_TOP' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-neg:2' },
            color: '#1e293b',
          },
        ],
        code: {
          language: 'arduino-cpp',
          source: `// ZRobo Starter 2: Button-Controlled LED
// Click BTN1 on the canvas while simulating to press it!
const int buttonPin = 2;
const int ledPin = 8;

void setup() {
  pinMode(buttonPin, INPUT);
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int pressed = digitalRead(buttonPin);
  if (pressed == HIGH) {
    digitalWrite(ledPin, HIGH);
  } else {
    digitalWrite(ledPin, LOW);
  }
}
`,
        },
        metadata: {
          starterId: 'button-led',
          task: 'Read a pushbutton on D2 with a 10 kΩ pull-down resistor and light LED1 on D8 when pressed.',
        },
      });
    },
  },
  {
    id: 'pot-dimmer',
    name: 'Potentiometer PWM Dimmer',
    subtitle: '10 kΩ Pot on A0 → Blue LED brightness on D9 PWM',
    difficulty: 'Intermediate',
    build: () => {
      const bp = { id: 'bb1', specId: 'bb-half' as const, placement: { x: 400, y: 120 } };
      const board = generateBreadboard(bp);

      const components: ComponentInstance[] = [
        {
          id: 'uno1',
          definitionId: 'arduino-uno',
          label: 'UNO1',
          placement: { x: 48, y: 185, rotation: 0 },
          properties: { powered: true },
        },
        {
          id: 'pot1',
          definitionId: 'potentiometer',
          label: 'POT1',
          placement: placePinOnHole(board, 'potentiometer', 'wiper', 'bb1:main:9:h', 0),
          properties: { resistance: 10000, wiperPos: 70 },
        },
        {
          id: 'r1',
          definitionId: 'resistor',
          label: 'R1',
          placement: placePinOnHole(board, 'resistor', 't1', 'bb1:main:16:e', 0),
          properties: { resistance: 220 },
        },
        {
          id: 'led1',
          definitionId: 'led',
          label: 'LED1',
          placement: placePinOnHole(board, 'led', 'anode', 'bb1:main:20:c', 0),
          properties: { color: 'blue' },
        },
      ];

      return finalizeProject({
        schemaVersion: 1,
        id: 'starter-pot-dimmer',
        name: 'Potentiometer PWM Dimmer',
        breadboards: [bp],
        components,
        wires: [
          {
            id: 'w_5v',
            a: { kind: 'pin', componentId: 'uno1', pinId: '5V' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:bot-pos:2' },
            color: '#ef4444',
          },
          {
            id: 'w_gnd',
            a: { kind: 'pin', componentId: 'uno1', pinId: 'GND1' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:bot-neg:2' },
            color: '#1e293b',
          },
          {
            id: 'w_pot_gnd',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:8:j' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:bot-neg:7' },
            color: '#1e293b',
          },
          {
            id: 'w_pot_5v',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:10:j' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:bot-pos:9' },
            color: '#ef4444',
          },
          {
            id: 'w_pot_a0',
            a: { kind: 'pin', componentId: 'uno1', pinId: 'A0' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:9:j' },
            color: '#0ea5e9',
          },
          {
            id: 'w_d9_r1',
            a: { kind: 'pin', componentId: 'uno1', pinId: 'D9' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:16:b' },
            color: '#3b82f6',
          },
          {
            id: 'w_led_gnd',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:19:a' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-neg:15' },
            color: '#1e293b',
          },
          {
            id: 'w_gnd_top',
            a: { kind: 'pin', componentId: 'uno1', pinId: 'GND_TOP' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-neg:2' },
            color: '#1e293b',
          },
        ],
        code: {
          language: 'arduino-cpp',
          source: `// ZRobo Starter 3: Potentiometer PWM Dimmer
// Select POT1 and adjust its knob slider live during simulation!
const int potPin = A0;
const int ledPin = 9;

void setup() {
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int val = analogRead(potPin);
  int brightness = map(val, 0, 1023, 0, 255);
  analogWrite(ledPin, brightness);
  delay(100);
}
`,
        },
        metadata: {
          starterId: 'pot-dimmer',
          task: 'Use a 10 kΩ potentiometer as a voltage divider into A0 to smoothly control LED1 brightness via PWM on D9.',
        },
      });
    },
  },
  {
    id: 'debug-challenge',
    name: 'Debug Challenge: Broken LEDs',
    subtitle: 'Find & repair 2 real wiring faults with Active Zoro Mentor',
    difficulty: 'Debug Challenge',
    build: () => {
      const bp = { id: 'bb1', specId: 'bb-half' as const, placement: { x: 400, y: 120 } };
      const board = generateBreadboard(bp);

      const components: ComponentInstance[] = [
        {
          id: 'psu1',
          definitionId: 'dc-supply',
          label: 'PSU1',
          placement: { x: 140, y: 205, rotation: 0 },
          properties: { voltage: 5 },
        },
        {
          id: 'led1',
          definitionId: 'led',
          label: 'LED1',
          // Fault 1: Wired directly across 5V and GND with NO current-limiting resistor (ERC-031 confirmed)
          placement: placePinOnHole(board, 'led', 'anode', 'bb1:main:9:c', 0),
          properties: { color: 'red' },
        },
        {
          id: 'r2',
          definitionId: 'resistor',
          label: 'R1',
          placement: placePinOnHole(board, 'resistor', 't1', 'bb1:main:15:e', 0),
          properties: { resistance: 330 },
        },
        {
          id: 'led2',
          definitionId: 'led',
          label: 'LED2',
          // Fault 2: Rotated 180° (reversed polarity! Cathode connected to 5V via R1, Anode to GND -> ERC-030 confirmed)
          placement: placePinOnHole(board, 'led', 'cathode', 'bb1:main:19:c', 180),
          properties: { color: 'yellow' },
        },
      ];

      return finalizeProject({
        schemaVersion: 1,
        id: 'starter-debug-challenge',
        name: 'Debug Challenge: Broken LEDs',
        breadboards: [bp],
        components,
        wires: [
          {
            id: 'w_psu_pos',
            a: { kind: 'pin', componentId: 'psu1', pinId: 'pos' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-pos:2' },
            color: '#ef4444',
          },
          {
            id: 'w_psu_neg',
            a: { kind: 'pin', componentId: 'psu1', pinId: 'neg' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-neg:2' },
            color: '#1e293b',
          },
          // LED1 direct to 5V and GND (missing resistor!)
          {
            id: 'w_l1_pos',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-pos:7' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:9:a' },
            color: '#ef4444',
          },
          {
            id: 'w_l1_neg',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:8:a' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-neg:6' },
            color: '#1e293b',
          },
          // R1 from 5V to col 19 (LED2 cathode because reversed!)
          {
            id: 'w_r1_pos',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-pos:12' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:15:a' },
            color: '#ef4444',
          },
          {
            id: 'w_l2_gnd',
            a: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:main:20:a' },
            b: { kind: 'hole', breadboardId: 'bb1', holeId: 'bb1:rail:top-neg:16' },
            color: '#1e293b',
          },
        ],
        code: {
          language: 'arduino-cpp',
          source: `// Debug Challenge: No microcontroller needed!
// Inspect Diagnostics or ask Active Zoro Mentor to help you find
// why LED1 is over-current and LED2 won't light up.
`,
        },
        metadata: {
          starterId: 'debug-challenge',
          task: 'Diagnose and fix two common beginner breadboard errors: a missing current-limiting resistor on LED1 and reversed polarity on LED2.',
        },
      });
    },
  },
];
