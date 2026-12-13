import { CategoryId, ComponentDefinition } from './types';
import { PITCH_PX } from './breadboard';

const P = PITCH_PX; // 18px = 2.54mm

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'boards', label: 'Microcontrollers' },
  { id: 'power', label: 'Power' },
  { id: 'passives', label: 'Passives' },
  { id: 'semiconductors', label: 'LEDs & Semis' },
  { id: 'input', label: 'Inputs & Switches' },
  { id: 'sensors', label: 'Sensors' },
  { id: 'actuators', label: 'Motors & Output' },
];

export const COMPONENT_DEFINITIONS: ComponentDefinition[] = [
  /* ───────────── Microcontrollers ───────────── */
  {
    id: 'arduino-uno',
    schemaVersion: 1,
    displayName: 'Arduino Uno R3',
    shortPrefix: 'UNO',
    category: 'boards',
    tags: ['mcu', 'arduino', 'uno', 'atmega328p', 'microcontroller'],
    description: 'ATmega328P microcontroller board with 14 digital I/O pins, 6 analog inputs, 5V/3.3V power rails, and programmable sketch execution.',
    size: { w: 296, h: 210 },
    snapsToBreadboard: false,
    pins: [
      // Top digital header (right to left: D0..D13, GND, AREF)
      { id: 'AREF', name: 'AREF', type: 'analog', required: false, position: { x: 82, y: 12 } },
      { id: 'GND_TOP', name: 'GND', type: 'ground', required: false, polarity: '-', position: { x: 96, y: 12 }, electrical: { nominalV: 0 } },
      { id: 'D13', name: 'D13', type: 'io', required: false, position: { x: 110, y: 12 }, functions: ['LED_BUILTIN', 'SCK'], electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D12', name: 'D12', type: 'io', required: false, position: { x: 124, y: 12 }, functions: ['MISO'], electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D11', name: 'D11~', type: 'io', required: false, position: { x: 138, y: 12 }, functions: ['PWM', 'MOSI'], electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D10', name: 'D10~', type: 'io', required: false, position: { x: 152, y: 12 }, functions: ['PWM', 'SS'], electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D9', name: 'D9~', type: 'io', required: false, position: { x: 166, y: 12 }, functions: ['PWM'], electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D8', name: 'D8', type: 'io', required: false, position: { x: 180, y: 12 }, electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D7', name: 'D7', type: 'io', required: false, position: { x: 198, y: 12 }, electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D6', name: 'D6~', type: 'io', required: false, position: { x: 212, y: 12 }, functions: ['PWM'], electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D5', name: 'D5~', type: 'io', required: false, position: { x: 226, y: 12 }, functions: ['PWM'], electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D4', name: 'D4', type: 'io', required: false, position: { x: 240, y: 12 }, electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D3', name: 'D3~', type: 'io', required: false, position: { x: 254, y: 12 }, functions: ['PWM'], electrical: { maxV: 5, maxSourceA: 0.02 } },
      { id: 'D2', name: 'D2', type: 'io', required: false, position: { x: 268, y: 12 }, electrical: { maxV: 5, maxSourceA: 0.02 } },
      // Bottom power & analog header
      { id: '3V3', name: '3.3V', type: 'power', required: false, polarity: '+', position: { x: 112, y: 198 }, electrical: { nominalV: 3.3, maxSourceA: 0.05 } },
      { id: '5V', name: '5V', type: 'power', required: false, polarity: '+', position: { x: 126, y: 198 }, electrical: { nominalV: 5, maxSourceA: 0.5 } },
      { id: 'GND1', name: 'GND', type: 'ground', required: false, polarity: '-', position: { x: 140, y: 198 }, electrical: { nominalV: 0 } },
      { id: 'GND2', name: 'GND', type: 'ground', required: false, polarity: '-', position: { x: 154, y: 198 }, electrical: { nominalV: 0 } },
      { id: 'VIN', name: 'VIN', type: 'power', required: false, polarity: '+', position: { x: 168, y: 198 }, electrical: { maxV: 12 } },
      { id: 'A0', name: 'A0', type: 'analog', required: false, position: { x: 198, y: 198 }, functions: ['ADC'] },
      { id: 'A1', name: 'A1', type: 'analog', required: false, position: { x: 212, y: 198 }, functions: ['ADC'] },
      { id: 'A2', name: 'A2', type: 'analog', required: false, position: { x: 226, y: 198 }, functions: ['ADC'] },
      { id: 'A3', name: 'A3', type: 'analog', required: false, position: { x: 240, y: 198 }, functions: ['ADC'] },
      { id: 'A4', name: 'A4', type: 'analog', required: false, position: { x: 254, y: 198 }, functions: ['ADC', 'SDA'] },
      { id: 'A5', name: 'A5', type: 'analog', required: false, position: { x: 268, y: 198 }, functions: ['ADC', 'SCL'] },
    ],
    electrical: {
      nominalSupplyV: 5,
      minSupplyV: 5,
      maxSupplyV: 5,
      maxCurrentA: 0.02,
      ratingsSource: 'ATmega328P educational guideline (20mA rec / 40mA abs max per I/O pin)',
    },
    properties: [
      { key: 'powered', label: 'USB Power', kind: 'boolean', liveSimEditable: true },
    ],
    defaults: { powered: true },
    supports: { place: true, connect: true, behavioral: true, spice: false, firmware: true },
    fidelityLabel: 'Runs code · Behavioral I/O',
  },

  /* ───────────── Power ───────────── */
  {
    id: 'battery-9v',
    schemaVersion: 1,
    displayName: '9V Battery',
    shortPrefix: 'BAT',
    category: 'power',
    tags: ['battery', '9v', 'power', 'supply', 'dc'],
    description: 'Standard 9V alkaline battery block. Supplies +9V on positive terminal relative to negative reference.',
    size: { w: 72, h: 112 },
    snapsToBreadboard: false,
    pins: [
      { id: 'pos', name: '+9V', type: 'power', required: false, polarity: '+', position: { x: 24, y: 8 }, electrical: { nominalV: 9 } },
      { id: 'neg', name: 'GND (-)', type: 'ground', required: false, polarity: '-', position: { x: 48, y: 8 }, electrical: { nominalV: 0 } },
    ],
    electrical: {
      nominalSupplyV: 9,
      maxCurrentA: 0.5,
      ratingsSource: 'Educational default 9V alkaline model',
    },
    properties: [
      { key: 'voltage', label: 'Voltage', kind: 'number', unit: 'V', min: 1.5, max: 12, step: 0.5, liveSimEditable: true },
    ],
    defaults: { voltage: 9 },
    supports: { place: true, connect: true, behavioral: true, spice: true, firmware: false },
    fidelityLabel: 'DC Electrical sim',
  },
  {
    id: 'dc-supply',
    schemaVersion: 1,
    displayName: '5V DC Supply',
    shortPrefix: 'PSU',
    category: 'power',
    tags: ['power', 'supply', '5v', '3.3v', 'bench'],
    description: 'Regulated bench power supply with selectable output voltage (3.3V, 5V, 9V, 12V).',
    size: { w: 96, h: 72 },
    snapsToBreadboard: false,
    pins: [
      { id: 'pos', name: 'V+', type: 'power', required: false, polarity: '+', position: { x: 26, y: 66 }, electrical: { nominalV: 5 } },
      { id: 'neg', name: 'GND', type: 'ground', required: false, polarity: '-', position: { x: 70, y: 66 }, electrical: { nominalV: 0 } },
    ],
    electrical: {
      nominalSupplyV: 5,
      maxCurrentA: 2,
      ratingsSource: 'Educational regulated bench supply',
    },
    properties: [
      {
        key: 'voltage',
        label: 'Output Voltage',
        kind: 'select',
        unit: 'V',
        options: [
          { value: 3.3, label: '3.3 V' },
          { value: 5, label: '5.0 V' },
          { value: 9, label: '9.0 V' },
          { value: 12, label: '12.0 V' },
        ],
        liveSimEditable: true,
      },
    ],
    defaults: { voltage: 5 },
    supports: { place: true, connect: true, behavioral: true, spice: true, firmware: false },
    fidelityLabel: 'DC Electrical sim',
  },

  /* ───────────── Passives ───────────── */
  {
    id: 'resistor',
    schemaVersion: 1,
    displayName: 'Resistor',
    shortPrefix: 'R',
    category: 'passives',
    tags: ['resistor', 'ohm', 'current', 'limit', 'passive'],
    description: 'Axial carbon-film resistor with live 4-band color code. Limits current and forms voltage dividers.',
    size: { w: P * 4, h: 24 },
    snapsToBreadboard: true,
    pins: [
      { id: 't1', name: 'Terminal 1', type: 'passive', required: false, position: { x: 0, y: 12 } },
      { id: 't2', name: 'Terminal 2', type: 'passive', required: false, position: { x: P * 4, y: 12 } },
    ],
    electrical: {
      maxPowerW: 0.25,
      ratingsSource: 'Standard 1/4 W axial resistor',
    },
    properties: [
      {
        key: 'resistance',
        label: 'Resistance',
        kind: 'select',
        unit: 'Ω',
        options: [
          { value: 100, label: '100 Ω' },
          { value: 220, label: '220 Ω' },
          { value: 330, label: '330 Ω' },
          { value: 470, label: '470 Ω' },
          { value: 1000, label: '1 kΩ' },
          { value: 2200, label: '2.2 kΩ' },
          { value: 4700, label: '4.7 kΩ' },
          { value: 10000, label: '10 kΩ' },
          { value: 100000, label: '100 kΩ' },
        ],
        liveSimEditable: true,
      },
    ],
    defaults: { resistance: 220 },
    supports: { place: true, connect: true, behavioral: true, spice: true, firmware: false },
    fidelityLabel: 'DC Electrical sim',
  },
  {
    id: 'potentiometer',
    schemaVersion: 1,
    displayName: 'Potentiometer',
    shortPrefix: 'POT',
    category: 'passives',
    tags: ['potentiometer', 'knob', 'variable', 'analog', 'divider'],
    description: '3-terminal rotary variable resistor. Turn the wiper dial live during simulation to vary voltage.',
    size: { w: 54, h: 58 },
    snapsToBreadboard: true,
    pins: [
      { id: 't1', name: 'Terminal 1', type: 'passive', required: false, position: { x: 9, y: 54 } },
      { id: 'wiper', name: 'Wiper', type: 'analog', required: false, position: { x: 27, y: 54 } },
      { id: 't2', name: 'Terminal 2', type: 'passive', required: false, position: { x: 45, y: 54 } },
    ],
    electrical: {
      maxPowerW: 0.5,
      ratingsSource: 'Educational linear rotary potentiometer',
    },
    properties: [
      { key: 'resistance', label: 'Total Resistance', kind: 'number', unit: 'Ω', min: 1000, max: 100000, step: 1000 },
      { key: 'wiperPos', label: 'Knob Position', kind: 'range', unit: '%', min: 0, max: 100, step: 1, liveSimEditable: true },
    ],
    defaults: { resistance: 10000, wiperPos: 50 },
    supports: { place: true, connect: true, behavioral: true, spice: true, firmware: false },
    fidelityLabel: 'Simplified + DC sim',
  },
  {
    id: 'capacitor',
    schemaVersion: 1,
    displayName: 'Electrolytic Capacitor',
    shortPrefix: 'C',
    category: 'passives',
    tags: ['capacitor', 'polarized', 'filter', 'passive'],
    description: 'Polarized electrolytic capacitor. Observe positive (+) and negative (-) orientation carefully.',
    size: { w: 36, h: 48 },
    snapsToBreadboard: true,
    pins: [
      { id: 'pos', name: 'Anode (+)', type: 'passive', required: false, polarity: '+', position: { x: 9, y: 44 } },
      { id: 'neg', name: 'Cathode (-)', type: 'passive', required: false, polarity: '-', position: { x: 27, y: 44 } },
    ],
    electrical: {
      maxSupplyV: 25,
      ratingsSource: 'Educational 25V electrolytic cap',
    },
    properties: [
      { key: 'capacitanceUf', label: 'Capacitance', kind: 'number', unit: 'µF', min: 1, max: 1000, step: 10 },
    ],
    defaults: { capacitanceUf: 100 },
    supports: { place: true, connect: true, behavioral: false, spice: true, firmware: false },
    fidelityLabel: 'Wiring + polarity checks',
  },

  /* ───────────── Semiconductors ───────────── */
  {
    id: 'led',
    schemaVersion: 1,
    displayName: '5mm LED',
    shortPrefix: 'LED',
    category: 'semiconductors',
    tags: ['led', 'light', 'diode', 'red', 'green', 'blue', 'yellow'],
    description: 'Standard 5mm Light Emitting Diode. Long bent leg is Anode (+), flat side is Cathode (-). Always use a series resistor.',
    size: { w: 36, h: 52 },
    snapsToBreadboard: true,
    pins: [
      { id: 'cathode', name: 'Cathode (-)', type: 'passive', required: false, polarity: '-', position: { x: 9, y: 48 } },
      { id: 'anode', name: 'Anode (+)', type: 'passive', required: false, polarity: '+', position: { x: 27, y: 48 } },
    ],
    electrical: {
      forwardV: 2.0,
      maxCurrentA: 0.025,
      ratingsSource: 'Typical 5mm LED (Vf ~2.0V red/yellow, ~2.2V green, ~3.0V blue; Imax 25mA)',
    },
    properties: [
      {
        key: 'color',
        label: 'LED Color',
        kind: 'select',
        options: [
          { value: 'red', label: 'Red (2.0V)' },
          { value: 'green', label: 'Green (2.2V)' },
          { value: 'yellow', label: 'Yellow (2.1V)' },
          { value: 'blue', label: 'Blue (3.0V)' },
          { value: 'white', label: 'White (3.2V)' },
        ],
        liveSimEditable: true,
      },
    ],
    defaults: { color: 'red' },
    supports: { place: true, connect: true, behavioral: true, spice: true, firmware: false },
    fidelityLabel: 'DC + Behavioral glow',
  },
  {
    id: 'diode',
    schemaVersion: 1,
    displayName: 'Rectifier Diode',
    shortPrefix: 'D',
    category: 'semiconductors',
    tags: ['diode', '1n4007', 'flyback', 'protection'],
    description: 'Standard silicon diode allowing current to flow primarily from Anode (+) to Cathode (-) marked with silver band.',
    size: { w: P * 4, h: 24 },
    snapsToBreadboard: true,
    pins: [
      { id: 'anode', name: 'Anode (+)', type: 'passive', required: false, polarity: '+', position: { x: 0, y: 12 } },
      { id: 'cathode', name: 'Cathode (-)', type: 'passive', required: false, polarity: '-', position: { x: P * 4, y: 12 } },
    ],
    electrical: {
      forwardV: 0.7,
      maxCurrentA: 1.0,
      ratingsSource: 'Typical 1N4007 silicon diode',
    },
    properties: [],
    defaults: {},
    supports: { place: true, connect: true, behavioral: true, spice: true, firmware: false },
    fidelityLabel: 'DC Electrical sim',
  },
  {
    id: 'npn-transistor',
    schemaVersion: 1,
    displayName: 'NPN Transistor (2N2222)',
    shortPrefix: 'Q',
    category: 'semiconductors',
    tags: ['transistor', 'npn', 'bjt', 'switch', 'amplifier'],
    description: 'General-purpose NPN bipolar junction transistor for switching higher-current loads from microcontroller pins.',
    size: { w: 54, h: 48 },
    snapsToBreadboard: true,
    pins: [
      { id: 'collector', name: 'Collector (C)', type: 'passive', required: false, position: { x: 9, y: 44 } },
      { id: 'base', name: 'Base (B)', type: 'input', required: false, position: { x: 27, y: 44 } },
      { id: 'emitter', name: 'Emitter (E)', type: 'passive', required: false, position: { x: 45, y: 44 } },
    ],
    electrical: {
      maxCurrentA: 0.6,
      ratingsSource: 'Educational 2N2222 switching model',
    },
    properties: [],
    defaults: {},
    supports: { place: true, connect: true, behavioral: true, spice: false, firmware: false },
    fidelityLabel: 'Simplified switch',
  },

  /* ───────────── Input ───────────── */
  {
    id: 'pushbutton',
    schemaVersion: 1,
    displayName: 'Tactile Pushbutton',
    shortPrefix: 'BTN',
    category: 'input',
    tags: ['button', 'switch', 'momentary', 'tactile', 'input'],
    description: 'Momentary 4-pin tactile switch (straddles breadboard center gap). Click during simulation to press.',
    size: { w: 48, h: 66 },
    snapsToBreadboard: true,
    pins: [
      { id: 't1a', name: 'Terminal 1a', type: 'passive', required: false, position: { x: 6, y: 6 } },
      { id: 't2a', name: 'Terminal 2a', type: 'passive', required: false, position: { x: 42, y: 6 } },
      { id: 't1b', name: 'Terminal 1b', type: 'passive', required: false, position: { x: 6, y: 60 } },
      { id: 't2b', name: 'Terminal 2b', type: 'passive', required: false, position: { x: 42, y: 60 } },
    ],
    electrical: {
      maxCurrentA: 0.05,
      ratingsSource: 'Standard 6mm tactile switch',
    },
    properties: [
      { key: 'pressed', label: 'Latched Press', kind: 'boolean', liveSimEditable: true },
    ],
    defaults: { pressed: false },
    supports: { place: true, connect: true, behavioral: true, spice: true, firmware: false },
    fidelityLabel: 'Interactive switch',
  },
  {
    id: 'slide-switch',
    schemaVersion: 1,
    displayName: 'Slide Switch (SPDT)',
    shortPrefix: 'SW',
    category: 'input',
    tags: ['switch', 'spdt', 'slide', 'toggle'],
    description: 'Single-pole double-throw slide switch connecting the common center pin to Terminal 1 or Terminal 2.',
    size: { w: 54, h: 42 },
    snapsToBreadboard: true,
    pins: [
      { id: 't1', name: 'Terminal 1', type: 'passive', required: false, position: { x: 9, y: 38 } },
      { id: 'common', name: 'Common', type: 'passive', required: false, position: { x: 27, y: 38 } },
      { id: 't2', name: 'Terminal 2', type: 'passive', required: false, position: { x: 45, y: 38 } },
    ],
    electrical: {
      maxCurrentA: 0.3,
      ratingsSource: 'Standard SPDT slide switch',
    },
    properties: [
      {
        key: 'position',
        label: 'Switch Position',
        kind: 'select',
        options: [
          { value: 'left', label: 'Left (Common ↔ T1)' },
          { value: 'right', label: 'Right (Common ↔ T2)' },
        ],
        liveSimEditable: true,
      },
    ],
    defaults: { position: 'left' },
    supports: { place: true, connect: true, behavioral: true, spice: true, firmware: false },
    fidelityLabel: 'Interactive switch',
  },

  /* ───────────── Sensors ───────────── */
  {
    id: 'hcsr04',
    schemaVersion: 1,
    displayName: 'HC-SR04 Ultrasonic Sensor',
    shortPrefix: 'US',
    category: 'sensors',
    tags: ['ultrasonic', 'distance', 'hc-sr04', 'sensor', 'sonar'],
    description: 'Ultrasonic rangefinder (2–400 cm). Adjust simulated target distance live; echo pulse = ~58.3 µs/cm.',
    size: { w: 94, h: 58 },
    snapsToBreadboard: true,
    pins: [
      { id: 'vcc', name: 'VCC (5V)', type: 'power', required: true, polarity: '+', position: { x: 20, y: 54 }, electrical: { nominalV: 5 } },
      { id: 'trig', name: 'TRIG', type: 'input', required: true, position: { x: 38, y: 54 } },
      { id: 'echo', name: 'ECHO', type: 'output', required: true, position: { x: 56, y: 54 } },
      { id: 'gnd', name: 'GND', type: 'ground', required: true, polarity: '-', position: { x: 74, y: 54 } },
    ],
    electrical: {
      nominalSupplyV: 5,
      minSupplyV: 4.5,
      maxSupplyV: 5.5,
      ratingsSource: 'HC-SR04 educational behavioral model (c = 343 m/s)',
    },
    properties: [
      { key: 'distanceCm', label: 'Target Distance', kind: 'range', unit: 'cm', min: 2, max: 400, step: 1, liveSimEditable: true },
    ],
    defaults: { distanceCm: 42 },
    supports: { place: true, connect: true, behavioral: true, spice: false, firmware: false },
    fidelityLabel: 'Simplified behavioral',
  },
  {
    id: 'photoresistor',
    schemaVersion: 1,
    displayName: 'Photoresistor (LDR)',
    shortPrefix: 'LDR',
    category: 'sensors',
    tags: ['ldr', 'light', 'sensor', 'photoresistor'],
    description: 'Light-dependent resistor whose resistance drops from ~100 kΩ in darkness to ~500 Ω in bright light.',
    size: { w: 36, h: 44 },
    snapsToBreadboard: true,
    pins: [
      { id: 't1', name: 'Terminal 1', type: 'passive', required: false, position: { x: 9, y: 40 } },
      { id: 't2', name: 'Terminal 2', type: 'passive', required: false, position: { x: 27, y: 40 } },
    ],
    electrical: {
      maxPowerW: 0.1,
      ratingsSource: 'Educational GL5528 LDR model',
    },
    properties: [
      { key: 'lightPct', label: 'Ambient Light', kind: 'range', unit: '%', min: 0, max: 100, step: 1, liveSimEditable: true },
    ],
    defaults: { lightPct: 50 },
    supports: { place: true, connect: true, behavioral: true, spice: false, firmware: false },
    fidelityLabel: 'Simplified behavioral',
  },
  {
    id: 'esp32-module',
    schemaVersion: 1,
    displayName: '3.3V Logic Sensor (I²C)',
    shortPrefix: 'SEN3V',
    category: 'sensors',
    tags: ['3.3v', 'i2c', 'sensor', 'logic', 'bmp280'],
    description: '3.3V-only digital I²C sensor breakout. Connecting 5V directly to its VCC or logic pins triggers a voltage-mismatch diagnostic.',
    size: { w: 72, h: 52 },
    snapsToBreadboard: true,
    pins: [
      { id: 'vcc', name: 'VCC (3.3V)', type: 'power', required: true, polarity: '+', position: { x: 9, y: 48 }, electrical: { nominalV: 3.3, maxV: 3.6 } },
      { id: 'gnd', name: 'GND', type: 'ground', required: true, polarity: '-', position: { x: 27, y: 48 } },
      { id: 'scl', name: 'SCL', type: 'input', required: false, position: { x: 45, y: 48 }, electrical: { maxV: 3.6 }, functions: ['SCL'] },
      { id: 'sda', name: 'SDA', type: 'io', required: false, position: { x: 63, y: 48 }, electrical: { maxV: 3.6 }, functions: ['SDA'] },
    ],
    electrical: {
      nominalSupplyV: 3.3,
      minSupplyV: 2.7,
      maxSupplyV: 3.6,
      maxInputV: 3.6,
      ratingsSource: 'Typical 3.3V I2C sensor rating (3.6V abs max)',
    },
    properties: [],
    defaults: {},
    supports: { place: true, connect: true, behavioral: false, spice: false, firmware: false },
    fidelityLabel: 'Wiring & ERC only',
  },

  /* ───────────── Actuators & Output ───────────── */
  {
    id: 'buzzer',
    schemaVersion: 1,
    displayName: 'Piezo Buzzer',
    shortPrefix: 'BZ',
    category: 'actuators',
    tags: ['buzzer', 'piezo', 'sound', 'audio', 'speaker'],
    description: 'Active piezo sounder. Emits a tone indicator when powered across + and - terminals during simulation.',
    size: { w: 48, h: 54 },
    snapsToBreadboard: true,
    pins: [
      { id: 'pos', name: 'Positive (+)', type: 'passive', required: false, polarity: '+', position: { x: 15, y: 50 } },
      { id: 'neg', name: 'Negative (-)', type: 'passive', required: false, polarity: '-', position: { x: 33, y: 50 } },
    ],
    electrical: {
      nominalSupplyV: 5,
      maxSupplyV: 12,
      maxCurrentA: 0.03,
      ratingsSource: 'Standard 5V piezo sounder',
    },
    properties: [
      { key: 'frequencyHz', label: 'Tone Frequency', kind: 'number', unit: 'Hz', min: 200, max: 4000, step: 50, liveSimEditable: true },
    ],
    defaults: { frequencyHz: 1200 },
    supports: { place: true, connect: true, behavioral: true, spice: false, firmware: false },
    fidelityLabel: 'Simplified behavioral',
  },
  {
    id: 'servo',
    schemaVersion: 1,
    displayName: 'Micro Servo (SG90)',
    shortPrefix: 'SRV',
    category: 'actuators',
    tags: ['servo', 'motor', 'pwm', 'sg90', 'actuator'],
    description: '180° positional micro servo motor driven by PWM control signal on the orange SIG wire.',
    size: { w: 86, h: 66 },
    snapsToBreadboard: false,
    pins: [
      { id: 'gnd', name: 'GND (Brown)', type: 'ground', required: true, polarity: '-', position: { x: 25, y: 62 } },
      { id: 'vcc', name: 'PWR 5V (Red)', type: 'power', required: true, polarity: '+', position: { x: 43, y: 62 }, electrical: { nominalV: 5 } },
      { id: 'sig', name: 'Signal (Orange)', type: 'input', required: true, position: { x: 61, y: 62 }, functions: ['PWM'] },
    ],
    electrical: {
      nominalSupplyV: 5,
      minSupplyV: 4.5,
      maxSupplyV: 6,
      maxCurrentA: 0.5,
      ratingsSource: 'SG90 educational behavioral model',
    },
    properties: [
      { key: 'angle', label: 'Manual Test Angle', kind: 'range', unit: '°', min: 0, max: 180, step: 1, liveSimEditable: true },
    ],
    defaults: { angle: 90 },
    supports: { place: true, connect: true, behavioral: true, spice: false, firmware: false },
    fidelityLabel: 'Simplified behavioral',
  },
  {
    id: 'dc-motor',
    schemaVersion: 1,
    displayName: 'DC Hobby Motor',
    shortPrefix: 'M',
    category: 'actuators',
    tags: ['motor', 'dc', 'actuator', 'robot', 'wheel'],
    description: 'Brushed 3V–9V DC motor. Never drive directly from an Arduino I/O pin—use a transistor or motor driver.',
    size: { w: 72, h: 58 },
    snapsToBreadboard: false,
    pins: [
      { id: 't1', name: 'Terminal 1 (+)', type: 'passive', required: false, position: { x: 18, y: 54 } },
      { id: 't2', name: 'Terminal 2 (-)', type: 'passive', required: false, position: { x: 54, y: 54 } },
    ],
    electrical: {
      nominalSupplyV: 6,
      minSupplyV: 3,
      maxSupplyV: 9,
      maxCurrentA: 0.4,
      ratingsSource: 'Standard 130-size hobby DC motor (~150-400mA)',
    },
    properties: [],
    defaults: {},
    supports: { place: true, connect: true, behavioral: true, spice: false, firmware: false },
    fidelityLabel: 'Simplified behavioral',
  },
];

export const COMPONENT_MAP: Record<string, ComponentDefinition> = Object.fromEntries(
  COMPONENT_DEFINITIONS.map((d) => [d.id, d])
);

export function getComponentDef(id: string): ComponentDefinition | undefined {
  return COMPONENT_MAP[id];
}

export function getLedForwardVoltage(color: string): number {
  switch (color) {
    case 'blue':
      return 3.0;
    case 'white':
      return 3.2;
    case 'green':
      return 2.2;
    case 'yellow':
      return 2.1;
    case 'red':
    default:
      return 2.0;
  }
}
