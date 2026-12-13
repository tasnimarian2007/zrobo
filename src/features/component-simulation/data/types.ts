export type Lang = 'en' | 'bn';

export type PartKind =
  | 'led'
  | 'resistor'
  | 'button'
  | 'potentiometer'
  | 'rgb-led'
  | 'hcsr04'
  | 'obstacle'
  | 'buzzer'
  | 'piano-keys'
  | 'dc-motor'
  | 'transistor'
  | 'temp-sensor'
  | 'hair-dryer'
  | 'servo'
  | 'stepper-driver'
  | 'prize-wheel'
  | 'plant-pot'
  | 'water-jug'
  | 'strength-gauge'
  | 'force-pad'
  | 'gold-weights'
  | 'traffic-light';

export type ObstacleKind = 'car' | 'box' | 'ball' | 'wall';
export type MotorRampMode = 'ramp' | 'steady' | 'pulse';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface PartInstance {
  id: string;
  kind: PartKind;
  pos: Vec3;
  color?: string;
  label?: string;
  tooltipTitle: string;
  tooltipBody: string;
  /** Pin bindings used by the circuit simulator */
  pins?: Record<string, string | number>;
}

export type WireSignal =
  | '5V'
  | 'GND'
  | 'D2'
  | 'D3'
  | 'D4'
  | 'D5'
  | 'D6'
  | 'D8'
  | 'D9'
  | 'D10'
  | 'D11'
  | 'D13'
  | 'A0'
  | 'TRIG'
  | 'ECHO'
  | 'MOTOR'
  | 'SERVO'
  | 'COIL_A'
  | 'COIL_B'
  | 'COIL_C'
  | 'COIL_D'
  | 'TEMP'
  | 'MOIST'
  | 'FSR'
  | 'BELL';

export interface WireSpec {
  id: string;
  from: Vec3;
  to: Vec3;
  arcHeight?: number;
  color: string;
  signal: WireSignal;
  labelOverride?: string;
  /** Position along bezier [0.2..0.8] so adjacent wire labels don't overlap */
  labelT?: number;
}

export type CalloutIcon =
  | 'usb'
  | 'chip'
  | 'pins'
  | 'power'
  | 'plug'
  | 'wave'
  | 'led'
  | 'resistor'
  | 'button'
  | 'knob'
  | 'rgb'
  | 'sonar'
  | 'car'
  | 'sound'
  | 'gnd'
  | 'board'
  | 'motor'
  | 'heat'
  | 'plant'
  | 'force'
  | 'wheel'
  | 'traffic';

export interface CalloutSpec {
  id: string;
  icon: CalloutIcon;
  title: string;
  text: string;
  anchor3D: Vec3;
  card: { x: number; y: number };
}

export interface OverviewRow {
  icon: CalloutIcon;
  text: string;
  code?: string;
  suffix?: string;
}

export interface PinoutRow {
  pin: string;
  connects: string;
  does: string;
  color: string;
}

export interface ExampleStep {
  step: number;
  code?: string;
  text: string;
}

export interface SpecItem {
  label: string;
  value: string;
  code?: string;
}

export interface CodeChipMeta {
  id: string;
  defaultValue: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  label?: string;
}

export interface Lesson {
  id: number;
  title: string;
  shortTitle: string;
  thumbKey: string;
  scene: {
    board: true;
    boardPos: Vec3;
    breadboard?: boolean;
    breadboardPos?: Vec3;
    parts: PartInstance[];
    wires: WireSpec[];
  };
  callouts: CalloutSpec[];
  overview: {
    title: string;
    body: string;
    rows: OverviewRow[];
  };
  pinoutSubtitle: string;
  pinout: PinoutRow[];
  exampleTitle: string;
  exampleSteps: ExampleStep[];
  specs: SpecItem[];
  code: string;
  chips: CodeChipMeta[];
  schematicCaption: string;
  completeWhen: 'run' | 'interact';
}

export interface LessonCatalogItem {
  id: number;
  title: string;
  thumbKey: string;
  available: boolean;
}

export interface PinState {
  mode: 'INPUT' | 'OUTPUT' | 'INPUT_PULLUP';
  digital: 0 | 1;
  pwm: number | null;
  analog: number;
  toneHz: number;
  servoAngle: number | null; // 0..180 for Servo.write()
}

export type PinMap = Record<string, PinState>;

export interface StepperVisualState {
  steps: number; // cumulative step count (2048 = 360 deg)
  activeCoil: number; // 0..3 for LEDs A-D, -1 when idle
  moving: boolean;
}

export interface SimInteractionState {
  ledColorIndex: number;
  resistorIndex: number;
  buttonPressed: boolean;
  buttonToggleMode: boolean;
  buttonLatched: boolean;
  potAngle: number;
  rgbOverride: [number, number, number] | null;
  obstacleKind: ObstacleKind;
  obstacleDistanceCm: number;
  obstacleAutoDrive: boolean;
  buzzerButtonPressed: boolean;
  buzzerMelodyMode: boolean;
  /** Lesson 9: active piano key indices 0..4 */
  pianoKeysDown: boolean[];
  /** Lesson 10: motor ramp profile */
  motorRampMode: MotorRampMode;
  /** Lesson 11: hair dryer distance 0 (right next to sensor) .. 1 (far) & live temperature C */
  dryerDistance: number;
  tempC: number;
  /** Lesson 12: manual servo angle 0..180 & auto-sweep switch */
  servoAngleManual: number;
  servoAutoSweep: boolean;
  /** Lesson 13: stepper wheel button & config */
  wheelSpinPressed: boolean;
  wheelRpm: number;
  wheelAccel: number;
  wheelExtraTurns: number;
  wheelDirection: 1 | -1; // 1 = CW, -1 = CCW
  /** Lesson 14: water jug position 0 (over pot) .. 1 (resting aside) & moisture % 0..100 */
  jugDistance: number;
  soilMoisturePct: number;
  /** Lesson 15: FSR manual press force (0..1), active weights [100g, 200g, 500g], best peak reset nonce */
  fsrDragForce: number;
  activeWeights: [boolean, boolean, boolean];
  forceResetCounter: number;
  soundMuted: boolean;
}
