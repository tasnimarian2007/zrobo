export type Fidelity = 'visual' | 'connectivity' | 'behavioral' | 'spice' | 'firmware';

export type CategoryId =
  | 'boards'
  | 'power'
  | 'passives'
  | 'semiconductors'
  | 'input'
  | 'sensors'
  | 'actuators';

export type PinType =
  | 'power'
  | 'ground'
  | 'input'
  | 'output'
  | 'io'
  | 'analog'
  | 'passive'
  | 'nc';

export interface PropertyDef {
  key: string;
  label: string;
  kind: 'number' | 'select' | 'boolean' | 'range' | 'text';
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string | number; label: string }[];
  liveSimEditable?: boolean;
}

export interface ComponentPin {
  id: string;
  name: string;
  type: PinType;
  required: boolean;
  polarity?: '+' | '-';
  /** Local coordinates in canvas pixels (aligned to 18px = 2.54mm pitch) */
  position: { x: number; y: number };
  electrical?: {
    maxV?: number;
    maxSourceA?: number;
    maxSinkA?: number;
    nominalV?: number;
  };
  functions?: string[];
  description?: string;
}

export interface ComponentDefinition {
  id: string;
  schemaVersion: 1;
  displayName: string;
  shortPrefix: string;
  category: CategoryId;
  tags: string[];
  description: string;
  size: { w: number; h: number };
  /** Whether pins can snap into breadboard holes */
  snapsToBreadboard: boolean;
  pins: ComponentPin[];
  electrical: {
    nominalSupplyV?: number;
    minSupplyV?: number;
    maxSupplyV?: number;
    maxCurrentA?: number;
    maxPowerW?: number;
    forwardV?: number;
    maxInputV?: number;
    ratingsSource: string;
  };
  properties: PropertyDef[];
  defaults: Record<string, string | number | boolean>;
  supports: {
    place: boolean;
    connect: boolean;
    behavioral: boolean;
    spice: boolean;
    firmware: boolean;
  };
  fidelityLabel: string;
}

export interface ComponentInstance {
  id: string;
  definitionId: string;
  label: string;
  placement: {
    x: number;
    y: number;
    rotation: 0 | 90 | 180 | 270;
  };
  properties: Record<string, string | number | boolean>;
}

export interface BreadboardSpec {
  id: 'bb-half' | 'bb-full';
  name: string;
  columns: number;
  rowsPerHalf: number;
  pitchPx: number;
  splitRails: boolean;
}

export interface BreadboardPlacement {
  id: string;
  specId: 'bb-half' | 'bb-full';
  placement: { x: number; y: number };
  splitRails?: boolean;
}

export interface BreadboardHole {
  holeId: string;
  breadboardId: string;
  nodeId: string;
  zone: 'top-rail-pos' | 'top-rail-neg' | 'main-top' | 'main-bottom' | 'bot-rail-pos' | 'bot-rail-neg';
  col: number;
  row: string;
  /** Local coordinates relative to breadboard top-left */
  localX: number;
  localY: number;
}

export interface PinAttachment {
  componentId: string;
  pinId: string;
  breadboardId: string;
  holeId: string;
}

export type Terminal =
  | { kind: 'pin'; componentId: string; pinId: string }
  | { kind: 'hole'; breadboardId: string; holeId: string };

export interface WireConnection {
  id: string;
  a: Terminal;
  b: Terminal;
  color: string;
  waypoints?: { x: number; y: number }[];
}

export type NetRole = 'gnd' | 'supply' | 'signal' | 'analog' | 'unknown';

export interface Net {
  id: string;
  label: string;
  terminals: Terminal[];
  role: NetRole;
  nominalV?: number;
  evidence: string[];
}

export interface CircuitGraph {
  hash: string;
  nets: Net[];
  netOfTerminal: Record<string, string>;
  componentPins: Record<string, Record<string, string>>;
}

export interface CircuitProject {
  schemaVersion: 1;
  id: string;
  name: string;
  updatedAt: string;
  breadboards: BreadboardPlacement[];
  components: ComponentInstance[];
  attachments: PinAttachment[];
  wires: WireConnection[];
  code: {
    language: 'arduino-cpp';
    source: string;
  };
  metadata: {
    task?: string;
    starterId?: string;
  };
}

export type DiagnosticSeverity = 'error' | 'warning' | 'info';
export type DiagnosticCertainty = 'confirmed' | 'potential' | 'warning' | 'info';

export type CircuitPatchOp =
  | { op: 'addComponent'; instance: ComponentInstance }
  | { op: 'removeComponent'; id: string }
  | { op: 'moveComponent'; id: string; to: ComponentInstance['placement'] }
  | { op: 'setProperty'; id: string; key: string; value: string | number | boolean }
  | { op: 'addWire'; wire: WireConnection }
  | { op: 'removeWire'; id: string };

export interface CircuitPatch {
  ops: CircuitPatchOp[];
}

export interface DiagnosticResult {
  id: string;
  ruleId: string;
  severity: DiagnosticSeverity;
  certainty: DiagnosticCertainty;
  category: string;
  componentId?: string;
  pinId?: string;
  wireId?: string;
  netId?: string;
  title: string;
  explanation: string;
  evidence: { kind: string; ref: string; detail: string }[];
  recommendation: string;
  unknowns?: string[];
  safetyWarning?: boolean;
  fix?: {
    summary: string;
    patch: CircuitPatch;
  };
}

export interface FirmwareFacts {
  pinModes: Record<string, 'OUTPUT' | 'INPUT' | 'INPUT_PULLUP'>;
  pinsWritten: string[];
  pinsAnalogWritten: string[];
  pinsRead: string[];
  analogReads: string[];
  usesSerial: boolean;
  serialBaud?: number;
  servoPins: string[];
  extractionNote: string;
}

export interface SimulationState {
  status: 'stopped' | 'running' | 'paused' | 'error';
  tSim: number;
  netVoltages: Record<string, { v: number; source: 'behavioral' | 'dc-solver' | 'firmware' }>;
  branchCurrents: Record<string, { a: number; source: string }>;
  pinStates: Record<string, 'HIGH' | 'LOW' | 'Z' | number>;
  componentVisuals: Record<string, Record<string, number | string | boolean>>;
  serial: { id: string; t: number; text: string }[];
  consoleLogs: { id: string; t: number; level: 'info' | 'warn' | 'error'; text: string }[];
}

export interface HighlightItem {
  kind: 'component' | 'wire' | 'net' | 'hole';
  id: string;
  style: 'error' | 'warn' | 'focus' | 'fix';
}

export interface HighlightSet {
  source: 'diagnostic' | 'mentor' | 'hover';
  items: HighlightItem[];
  ghostWires?: { a: Terminal; b: Terminal; label?: string }[];
}

export interface AIContext {
  circuitId: string;
  projectName: string;
  revision: string;
  inventory: {
    id: string;
    label: string;
    type: string;
    displayName: string;
    fidelity: string;
    properties: Record<string, string | number | boolean>;
    pinNets: Record<string, string>;
  }[];
  nets: {
    id: string;
    label: string;
    role: NetRole;
    nominalV?: number;
    members: string[];
  }[];
  diagnostics: DiagnosticResult[];
  simulation: {
    status: SimulationState['status'];
    tSim: number;
    measuredVoltages: Record<string, { v: number; source: string }>;
    measuredCurrents: Record<string, { a: number; source: string }>;
  };
  code: {
    source: string;
    facts: FirmwareFacts;
  };
  task?: string;
  selection?: {
    componentId?: string;
    wireId?: string;
    netId?: string;
  };
  hintLevels: Record<string, 1 | 2 | 3 | 4>;
}

export type MentorMode =
  | 'chat'
  | 'inspect'
  | 'diagnose'
  | 'explain_component'
  | 'guide'
  | 'explain_circuit'
  | 'check_code'
  | 'hint'
  | 'teach'
  | 'improve';

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  mode?: MentorMode;
  content: string;
  timestamp: number;
  revision: string;
  referencedIds?: string[];
  error?: boolean;
}
