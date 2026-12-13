import { FirmwareFacts } from './types';

function normalizePin(raw: string): string {
  const cleaned = raw.trim().replace(/^LED_BUILTIN$/, '13');
  if (/^A[0-5]$/i.test(cleaned)) return cleaned.toUpperCase();
  if (/^\d+$/.test(cleaned)) return `D${cleaned}`;
  return cleaned;
}

/**
 * Best-effort static extractor for Arduino C++ sketches.
 * Never executes arbitrary JS or uses eval().
 */
export function extractFirmwareFacts(source: string): FirmwareFacts {
  const pinModes: Record<string, 'OUTPUT' | 'INPUT' | 'INPUT_PULLUP'> = {};
  const pinsWritten = new Set<string>();
  const pinsAnalogWritten = new Set<string>();
  const pinsRead = new Set<string>();
  const analogReads = new Set<string>();
  const servoPins = new Set<string>();

  // Resolve simple const int / #define pin aliases
  const aliases: Record<string, string> = { LED_BUILTIN: '13' };
  const constRe = /(?:const\s+)?int\s+([A-Za-z_]\w*)\s*=\s*(A?\d+)\s*;/g;
  let m: RegExpExecArray | null;
  while ((m = constRe.exec(source))) {
    aliases[m[1]] = m[2];
  }
  const defRe = /#define\s+([A-Za-z_]\w*)\s+(A?\d+)/g;
  while ((m = defRe.exec(source))) {
    aliases[m[1]] = m[2];
  }

  const resolve = (token: string) => normalizePin(aliases[token.trim()] ?? token.trim());

  const pmRe = /pinMode\s*\(\s*([^,]+?)\s*,\s*(OUTPUT|INPUT_PULLUP|INPUT)\s*\)/g;
  while ((m = pmRe.exec(source))) {
    pinModes[resolve(m[1])] = m[2] as 'OUTPUT' | 'INPUT' | 'INPUT_PULLUP';
  }

  const dwRe = /digitalWrite\s*\(\s*([^,]+?)\s*,/g;
  while ((m = dwRe.exec(source))) {
    pinsWritten.add(resolve(m[1]));
  }

  const awRe = /analogWrite\s*\(\s*([^,]+?)\s*,/g;
  while ((m = awRe.exec(source))) {
    pinsAnalogWritten.add(resolve(m[1]));
  }

  const drRe = /digitalRead\s*\(\s*([^)]+?)\s*\)/g;
  while ((m = drRe.exec(source))) {
    pinsRead.add(resolve(m[1]));
  }

  const arRe = /analogRead\s*\(\s*([^)]+?)\s*\)/g;
  while ((m = arRe.exec(source))) {
    analogReads.add(resolve(m[1]));
  }

  const servoRe = /\.attach\s*\(\s*([^)]+?)\s*\)/g;
  while ((m = servoRe.exec(source))) {
    servoPins.add(resolve(m[1]));
  }

  const serialMatch = source.match(/Serial\.begin\s*\(\s*(\d+)\s*\)/);

  return {
    pinModes,
    pinsWritten: Array.from(pinsWritten),
    pinsAnalogWritten: Array.from(pinsAnalogWritten),
    pinsRead: Array.from(pinsRead),
    analogReads: Array.from(analogReads),
    usesSerial: Boolean(serialMatch),
    serialBaud: serialMatch ? Number(serialMatch[1]) : undefined,
    servoPins: Array.from(servoPins),
    extractionNote: 'Static best-effort analysis of Arduino sketch',
  };
}

export interface SketchStepOutput {
  digitalOutputs: Record<string, 'HIGH' | 'LOW'>;
  pwmOutputs: Record<string, number>; // 0..255
  servoAngles: Record<string, number>; // 0..180
  serialLines: string[];
}

interface ParsedWriteOp {
  kind: 'digitalWrite' | 'analogWrite' | 'delay' | 'serial' | 'servo';
  pin?: string;
  value?: string;
  ms?: number;
  text?: string;
}

/**
 * Safe behavioral Arduino sketch interpreter (zero eval / Function).
 * Evaluates common classroom sketches: Blink, Traffic Light, Button->LED,
 * Potentiometer->PWM Dimmer, Ultrasonic->Alert/Servo, and Serial logging.
 */
export function evaluateSketchAtTime(
  source: string,
  tSimSec: number,
  inputs: {
    digitalInputs: Record<string, boolean>;
    analogInputs: Record<string, number>; // 0..1023
    ultrasonicCm?: number;
  },
  lastSerialTickRef: { lastBucket: number }
): SketchStepOutput {
  const digitalOutputs: Record<string, 'HIGH' | 'LOW'> = {};
  const pwmOutputs: Record<string, number> = {};
  const servoAngles: Record<string, number> = {};
  const serialLines: string[] = [];

  const facts = extractFirmwareFacts(source);

  // Resolve aliases
  const aliases: Record<string, string> = { LED_BUILTIN: '13' };
  const constRe = /(?:const\s+)?int\s+([A-Za-z_]\w*)\s*=\s*(A?\d+)\s*;/g;
  let m: RegExpExecArray | null;
  while ((m = constRe.exec(source))) aliases[m[1]] = m[2];
  const defRe = /#define\s+([A-Za-z_]\w*)\s+(A?\d+)/g;
  while ((m = defRe.exec(source))) aliases[m[1]] = m[2];
  const resolvePin = (tok: string) => normalizePin(aliases[tok.trim()] ?? tok.trim());

  // Extract loop() body
  const loopIdx = source.indexOf('void loop');
  const loopBody = loopIdx >= 0 ? source.slice(loopIdx) : source;

  // Pattern 1: Button-controlled digitalRead -> digitalWrite
  const hasDigitalRead = facts.pinsRead.length > 0;
  if (hasDigitalRead && /if\s*\(/.test(loopBody)) {
    const readPin = facts.pinsRead[0];
    const isInputPullup = facts.pinModes[readPin] === 'INPUT_PULLUP';
    const rawHigh = Boolean(inputs.digitalInputs[readPin]);
    const active = isInputPullup ? !rawHigh : rawHigh;

    for (const outPin of facts.pinsWritten) {
      digitalOutputs[outPin] = active ? 'HIGH' : 'LOW';
    }
    const bucket = Math.floor(tSimSec * 2);
    if (facts.usesSerial && bucket !== lastSerialTickRef.lastBucket) {
      lastSerialTickRef.lastBucket = bucket;
      serialLines.push(`Button (${readPin}): ${active ? 'PRESSED' : 'RELEASED'}`);
    }
    return { digitalOutputs, pwmOutputs, servoAngles, serialLines };
  }

  // Pattern 2: Analog read (Potentiometer / LDR) -> analogWrite (PWM) or servo
  if (facts.analogReads.length > 0) {
    const aPin = facts.analogReads[0];
    const adc = Math.max(0, Math.min(1023, Math.round(inputs.analogInputs[aPin] ?? 512)));
    const pwmVal = Math.round((adc / 1023) * 255);
    const angle = Math.round((adc / 1023) * 180);

    for (const p of facts.pinsAnalogWritten) {
      pwmOutputs[p] = pwmVal;
    }
    for (const p of facts.servoPins) {
      servoAngles[p] = angle;
    }
    for (const p of facts.pinsWritten) {
      if (!facts.pinsAnalogWritten.includes(p)) {
        digitalOutputs[p] = adc > 512 ? 'HIGH' : 'LOW';
      }
    }
    const bucket = Math.floor(tSimSec * 2);
    if (facts.usesSerial && bucket !== lastSerialTickRef.lastBucket) {
      lastSerialTickRef.lastBucket = bucket;
      serialLines.push(`${aPin} ADC=${adc} -> PWM=${pwmVal}/255 (${Math.round((pwmVal / 255) * 100)}%)`);
    }
    return { digitalOutputs, pwmOutputs, servoAngles, serialLines };
  }

  // Pattern 3: Ultrasonic pulseIn / distance threshold
  if (/pulseIn|distance/i.test(loopBody) && inputs.ultrasonicCm !== undefined) {
    const dist = inputs.ultrasonicCm;
    const thresholdMatch = loopBody.match(/distance\s*<\s*(\d+)/);
    const threshold = thresholdMatch ? Number(thresholdMatch[1]) : 30;
    const isClose = dist < threshold;

    for (const p of facts.pinsWritten) {
      // Skip trigger pin
      if (/trig/i.test(source) && aliases['trigPin'] && normalizePin(aliases['trigPin']) === p) continue;
      digitalOutputs[p] = isClose ? 'HIGH' : 'LOW';
    }
    for (const p of facts.servoPins) {
      servoAngles[p] = isClose ? 90 : 0;
    }
    const bucket = Math.floor(tSimSec * 2);
    if (facts.usesSerial && bucket !== lastSerialTickRef.lastBucket) {
      lastSerialTickRef.lastBucket = bucket;
      const echoUs = Math.round(dist * 58.3);
      serialLines.push(`Distance: ${dist} cm (echo ${echoUs} µs) ${isClose ? '— ALERT' : '— clear'}`);
    }
    return { digitalOutputs, pwmOutputs, servoAngles, serialLines };
  }

  // Pattern 4: Sequential timeline (Blink, Traffic Light, Servo Sweep)
  const ops: ParsedWriteOp[] = [];
  const stmtRe =
    /(digitalWrite\s*\(\s*([^,]+?)\s*,\s*(HIGH|LOW|1|0)\s*\)|analogWrite\s*\(\s*([^,]+?)\s*,\s*(\d+)\s*\)|delay\s*\(\s*(\d+)\s*\)|\.write\s*\(\s*(\d+)\s*\)|Serial\.println\s*\(\s*"([^"]*)"\s*\))/g;

  while ((m = stmtRe.exec(loopBody))) {
    if (m[2] && m[3]) {
      ops.push({ kind: 'digitalWrite', pin: resolvePin(m[2]), value: m[3] === '1' ? 'HIGH' : m[3] === '0' ? 'LOW' : m[3] });
    } else if (m[4] && m[5]) {
      ops.push({ kind: 'analogWrite', pin: resolvePin(m[4]), value: m[5] });
    } else if (m[6]) {
      ops.push({ kind: 'delay', ms: Math.max(50, Number(m[6])) });
    } else if (m[7]) {
      ops.push({ kind: 'servo', pin: facts.servoPins[0] ?? 'D9', value: m[7] });
    } else if (m[8] !== undefined) {
      ops.push({ kind: 'serial', text: m[8] });
    }
  }

  const totalMs = ops.reduce((acc, op) => acc + (op.kind === 'delay' ? op.ms ?? 0 : 0), 0);
  if (totalMs > 0) {
    const cycleMs = (tSimSec * 1000) % totalMs;
    let cursorMs = 0;
    let activeStepIdx = 0;

    for (let i = 0; i < ops.length; i++) {
      const op = ops[i];
      if (op.kind === 'digitalWrite' && op.pin) {
        digitalOutputs[op.pin] = op.value === 'HIGH' ? 'HIGH' : 'LOW';
      } else if (op.kind === 'analogWrite' && op.pin) {
        pwmOutputs[op.pin] = Number(op.value ?? 0);
      } else if (op.kind === 'servo' && op.pin) {
        servoAngles[op.pin] = Number(op.value ?? 90);
      } else if (op.kind === 'delay') {
        cursorMs += op.ms ?? 0;
        if (cycleMs < cursorMs) {
          activeStepIdx = i;
          break;
        }
      }
    }

    const cycleNum = Math.floor((tSimSec * 1000) / totalMs);
    const serialBucket = cycleNum * 100 + activeStepIdx;
    if (facts.usesSerial && serialBucket !== lastSerialTickRef.lastBucket) {
      lastSerialTickRef.lastBucket = serialBucket;
      const prevSerial = ops.slice(0, activeStepIdx + 1).reverse().find((o) => o.kind === 'serial');
      if (prevSerial?.text) {
        serialLines.push(prevSerial.text);
      }
    }
  } else {
    // Static outputs without delay
    for (const op of ops) {
      if (op.kind === 'digitalWrite' && op.pin) {
        digitalOutputs[op.pin] = op.value === 'HIGH' ? 'HIGH' : 'LOW';
      } else if (op.kind === 'analogWrite' && op.pin) {
        pwmOutputs[op.pin] = Number(op.value ?? 0);
      } else if (op.kind === 'servo' && op.pin) {
        servoAngles[op.pin] = Number(op.value ?? 90);
      }
    }
  }

  return { digitalOutputs, pwmOutputs, servoAngles, serialLines };
}
