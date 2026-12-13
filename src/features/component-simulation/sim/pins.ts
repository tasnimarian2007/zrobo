import { PinMap, PinState } from '../data/types';

export const PIN_NAMES = [
  'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7',
  'D8', 'D9', 'D10', 'D11', 'D12', 'D13',
  'A0', 'A1', 'A2', 'A3', 'A4', 'A5',
] as const;

export const PWM_PINS = new Set(['D3', 'D5', 'D6', 'D9', 'D10', 'D11']);

export function createInitialPins(): PinMap {
  const map: PinMap = {};
  for (const name of PIN_NAMES) {
    map[name] = {
      mode: 'INPUT',
      digital: 0,
      pwm: null,
      analog: 0,
      toneHz: 0,
      servoAngle: null,
    };
  }
  return map;
}

export function clonePins(pins: PinMap): PinMap {
  const out: PinMap = {};
  for (const key of Object.keys(pins)) {
    out[key] = { ...pins[key] };
  }
  return out;
}

/** Normalize numeric or string Arduino pin identifier (e.g. 13, 14/'A0') -> 'D13' | 'A0' */
export function resolvePinName(pin: number | string): string {
  if (typeof pin === 'string') {
    const up = pin.trim().toUpperCase();
    if (up === 'LED_BUILTIN') return 'D13';
    if (/^A[0-5]$/.test(up)) return up;
    if (/^D\d+$/.test(up)) return up;
    const parsed = Number(up);
    if (!Number.isNaN(parsed)) return resolvePinName(parsed);
    return 'D13';
  }
  if (pin >= 14 && pin <= 19) return `A${pin - 14}`;
  if (pin >= 0 && pin <= 13) return `D${pin}`;
  return 'D13';
}

export function getPinLedBrightness(pins: PinMap, pinName: string): number {
  const st: PinState | undefined = pins[pinName];
  if (!st) return 0;
  if (st.pwm !== null) return Math.max(0, Math.min(1, st.pwm / 255));
  return st.digital ? 1 : 0;
}
