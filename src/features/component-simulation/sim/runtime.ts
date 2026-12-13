import { PinMap, SimInteractionState, StepperVisualState } from '../data/types';
import {
  forceNormToFsrAnalog,
  moistureToAnalog,
  tmp36ToAnalog,
  ultrasonicEchoUs,
} from './physics';
import { clonePins, createInitialPins, resolvePinName } from './pins';
import { transpileArduinoSketch } from './transpile';

export interface SerialEntry {
  id: number;
  text: string;
  kind: 'system' | 'output' | 'error';
}

export interface RuntimeCallbacks {
  onPinsChange: (pins: PinMap) => void;
  onStepperChange?: (stepper: StepperVisualState) => void;
  onActiveLine: (line: number | null) => void;
  onSerial: (entry: SerialEntry) => void;
  onTxPulse: () => void;
  onPhaseChange: (phase: 'idle' | 'compiling' | 'running') => void;
}

/** Single-voice Web Audio synthesizer for tone() / noTone() */
class BuzzerAudioEngine {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private currentFreq = 0;

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  play(freqHz: number, muted: boolean, waveform: OscillatorType = 'square') {
    if (muted || freqHz <= 0) {
      this.stop();
      return;
    }
    this.unlock();
    if (!this.ctx) return;

    const clamped = Math.max(40, Math.min(4000, freqHz));
    if (this.osc && this.gain) {
      this.osc.type = waveform;
      if (Math.abs(this.currentFreq - clamped) > 0.5) {
        this.osc.frequency.setTargetAtTime(clamped, this.ctx.currentTime, 0.012);
        this.currentFreq = clamped;
      }
      return;
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = waveform;
    osc.frequency.setValueAtTime(clamped, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, this.ctx.currentTime + 0.018);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();

    this.osc = osc;
    this.gain = gain;
    this.currentFreq = clamped;
  }

  stop() {
    if (this.osc && this.gain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.gain.gain.cancelScheduledValues(now);
        this.gain.gain.setValueAtTime(Math.max(0.0001, this.gain.gain.value), now);
        this.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
        const oldOsc = this.osc;
        setTimeout(() => {
          try {
            oldOsc.stop();
            oldOsc.disconnect();
          } catch {
            // ignore
          }
        }, 35);
      } catch {
        // ignore
      }
    }
    this.osc = null;
    this.gain = null;
    this.currentFreq = 0;
  }
}

export class ArduinoRuntime {
  private stopped = true;
  private runToken = 0;
  private pins: PinMap = createInitialPins();
  private serialSeq = 1;
  private serialBuffer = '';
  private audio = new BuzzerAudioEngine();
  private lastYieldTime = 0;
  private startTime = 0;
  private timers = new Set<number>();

  private getChips: () => Record<string, number>;
  private getInteraction: () => SimInteractionState;
  private lessonId = 1;

  constructor(
    getChips: () => Record<string, number>,
    getInteraction: () => SimInteractionState
  ) {
    this.getChips = getChips;
    this.getInteraction = getInteraction;
  }

  unlockAudio() {
    this.audio.unlock();
  }

  /** Play a quick interactive note outside of loop (e.g. clicking a piano key while idle) */
  previewTone(freqHz: number, muted: boolean) {
    this.audio.play(freqHz, muted, 'triangle');
  }

  stopPreviewTone() {
    this.audio.stop();
  }

  syncMute(muted: boolean) {
    if (muted) this.audio.stop();
  }

  stop(cb?: RuntimeCallbacks) {
    this.stopped = true;
    this.runToken++;
    this.serialBuffer = '';
    for (const t of this.timers) {
      window.clearTimeout(t);
    }
    this.timers.clear();
    this.audio.stop();
    this.pins = createInitialPins();
    cb?.onPinsChange(clonePins(this.pins));
    cb?.onStepperChange?.({ steps: 0, activeCoil: -1, moving: false });
    cb?.onActiveLine(null);
    cb?.onPhaseChange('idle');
  }

  private sleep(ms: number, token: number): Promise<void> {
    return new Promise((resolve) => {
      const id = window.setTimeout(() => {
        this.timers.delete(id);
        resolve();
      }, Math.max(0, ms));
      this.timers.add(id);
      if (this.stopped || token !== this.runToken) {
        window.clearTimeout(id);
        this.timers.delete(id);
        resolve();
      }
    });
  }

  async start(lessonId: number, code: string, cb: RuntimeCallbacks) {
    this.stop();
    this.lessonId = lessonId;
    const token = ++this.runToken;
    this.stopped = false;
    this.serialBuffer = '';
    this.pins = createInitialPins();
    this.audio.unlock();

    const emitSerial = (text: string, kind: SerialEntry['kind'] = 'output') => {
      if (this.stopped || token !== this.runToken) return;
      cb.onSerial({ id: this.serialSeq++, text, kind });
      if (kind === 'output') cb.onTxPulse();
    };

    const emitPins = () => {
      if (this.stopped || token !== this.runToken) return;
      cb.onPinsChange(clonePins(this.pins));
    };

    cb.onPhaseChange('compiling');
    emitSerial('Compiling sketch...', 'system');

    const transpiled = transpileArduinoSketch(code);
    await this.sleep(360, token);
    if (this.stopped || token !== this.runToken) return;

    if (transpiled.warnings?.length) {
      for (const w of transpiled.warnings) emitSerial(w, 'system');
    }

    if (!transpiled.ok || !transpiled.jsCode) {
      emitSerial(transpiled.error ?? 'Compilation failed.', 'error');
      this.stop(cb);
      return;
    }

    emitSerial('Uploading to Uno board...', 'system');
    await this.sleep(420, token);
    if (this.stopped || token !== this.runToken) return;

    emitSerial('Done uploading.', 'system');
    await this.sleep(240, token);
    if (this.stopped || token !== this.runToken) return;

    cb.onPhaseChange('running');
    this.startTime = performance.now();
    this.lastYieldTime = this.startTime;

    const checkAlive = () => {
      if (this.stopped || token !== this.runToken) {
        throw new Error('__STOPPED__');
      }
    };

    // Track whether loop is actively stepping a stepper/responsive loop without explicit delay
    let sawResponsiveCall = false;

    const __line = async (lineNo: number) => {
      checkAlive();
      cb.onActiveLine(lineNo);
      if (performance.now() - this.lastYieldTime > 10000 && !sawResponsiveCall) {
        emitSerial('Safety stop: loop ran for 10 seconds without a delay().', 'error');
        throw new Error('__STOPPED__');
      }
      await this.sleep(6, token);
      checkAlive();
    };

    const __chip = (id: string, defaultVal: number): number => {
      const chips = this.getChips();
      const val = chips[id];
      return typeof val === 'number' && !Number.isNaN(val) ? val : defaultVal;
    };

    const __isStopped = () => this.stopped || token !== this.runToken;

    const __tickLoop = async () => {
      await this.sleep(16, token);
      checkAlive();
    };

    const pinMode = (pin: number | string, mode: string) => {
      checkAlive();
      const name = resolvePinName(pin);
      if (this.pins[name]) {
        this.pins[name].mode = mode as 'INPUT' | 'OUTPUT' | 'INPUT_PULLUP';
        if (mode === 'INPUT_PULLUP') {
          this.pins[name].digital = 1;
        }
        emitPins();
      }
    };

    const digitalWrite = (pin: number | string, value: number | boolean) => {
      checkAlive();
      const name = resolvePinName(pin);
      if (this.pins[name]) {
        this.pins[name].digital = value ? 1 : 0;
        this.pins[name].pwm = null;
        emitPins();
      }
    };

    const digitalRead = (pin: number | string): 0 | 1 => {
      checkAlive();
      const name = resolvePinName(pin);
      const inter = this.getInteraction();

      // Lesson 9: 5 piano keys on D2..D6 (wired active-LOW with INPUT_PULLUP)
      if (this.lessonId === 9) {
        const keyPins = ['D2', 'D3', 'D4', 'D5', 'D6'];
        const idx = keyPins.indexOf(name);
        if (idx >= 0) {
          const isDown = Boolean(inter.pianoKeysDown[idx]);
          const level: 0 | 1 = isDown ? 0 : 1;
          this.pins[name].digital = level;
          emitPins();
          return level;
        }
      }

      // Lesson 13: Spin button on D2
      if (this.lessonId === 13 && name === 'D2') {
        const level: 0 | 1 = inter.wheelSpinPressed ? 1 : 0;
        this.pins.D2.digital = level;
        emitPins();
        return level;
      }

      if (name === 'D2') {
        let high = false;
        if (this.lessonId === 3) {
          high = inter.buttonToggleMode ? inter.buttonLatched : inter.buttonPressed;
        } else if (this.lessonId === 8) {
          high = inter.buzzerButtonPressed;
        }
        const level: 0 | 1 = high ? 1 : 0;
        this.pins.D2.digital = level;
        emitPins();
        return level;
      }

      return this.pins[name]?.digital ?? 0;
    };

    const analogWrite = (pin: number | string, duty: number) => {
      checkAlive();
      const name = resolvePinName(pin);
      if (this.pins[name]) {
        const clamped = Math.max(0, Math.min(255, Math.round(duty)));
        this.pins[name].pwm = clamped;
        this.pins[name].digital = clamped > 0 ? 1 : 0;
        emitPins();
      }
    };

    const analogRead = (pin: number | string): number => {
      checkAlive();
      const name = resolvePinName(pin);
      const inter = this.getInteraction();
      if (name === 'A0') {
        let val = 0;
        if (this.lessonId === 4) {
          val = Math.max(0, Math.min(1023, Math.round(inter.potAngle * 1023)));
        } else if (this.lessonId === 11) {
          val = tmp36ToAnalog(inter.tempC);
        } else if (this.lessonId === 14) {
          val = moistureToAnalog(inter.soilMoisturePct);
        } else if (this.lessonId === 15) {
          // Combine manual drag force + active calibration weights (100g, 200g, 500g)
          const weightForce =
            (inter.activeWeights[0] ? 0.16 : 0) +
            (inter.activeWeights[1] ? 0.30 : 0) +
            (inter.activeWeights[2] ? 0.56 : 0);
          const totalForce = Math.min(1, inter.fsrDragForce + weightForce);
          val = forceNormToFsrAnalog(totalForce, 10000);
        }
        this.pins.A0.analog = val;
        emitPins();
        return val;
      }
      return this.pins[name]?.analog ?? 0;
    };

    const tone = (pin: number | string, frequency: number, duration?: number) => {
      checkAlive();
      const name = resolvePinName(pin);
      const inter = this.getInteraction();
      const hz = Math.max(31, Math.min(4000, Math.round(frequency)));
      if (this.pins[name]) {
        this.pins[name].toneHz = hz;
        this.pins[name].digital = 1;
        emitPins();
      }
      const wave: OscillatorType = this.lessonId === 15 ? 'sine' : 'square';
      this.audio.play(hz, inter.soundMuted, wave);
      if (duration && duration > 0) {
        const id = window.setTimeout(() => {
          this.timers.delete(id);
          noTone(pin);
        }, duration);
        this.timers.add(id);
      }
    };

    const noTone = (pin?: number | string) => {
      if (pin !== undefined) {
        const name = resolvePinName(pin);
        if (this.pins[name]) {
          this.pins[name].toneHz = 0;
          this.pins[name].digital = 0;
          emitPins();
        }
      }
      this.audio.stop();
    };

    const delay = async (ms: number) => {
      checkAlive();
      this.lastYieldTime = performance.now();
      const total = Math.max(0, Math.min(15000, Number(ms) || 0));
      const step = 35;
      let elapsed = 0;
      while (elapsed < total) {
        const chunk = Math.min(step, total - elapsed);
        await this.sleep(chunk, token);
        checkAlive();
        elapsed += chunk;
      }
    };

    const delayMicroseconds = async (_us: number) => {
      checkAlive();
      await this.sleep(1, token);
      checkAlive();
    };

    const pulseIn = async (pin: number | string, _state: number): Promise<number> => {
      checkAlive();
      const name = resolvePinName(pin);
      const inter = this.getInteraction();
      const echoUs = ultrasonicEchoUs(inter.obstacleDistanceCm);
      if (this.pins[name]) {
        this.pins[name].analog = echoUs;
        this.pins[name].digital = 1;
        emitPins();
      }
      await this.sleep(14, token);
      checkAlive();
      return echoUs;
    };

    const map = (
      x: number,
      inMin: number,
      inMax: number,
      outMin: number,
      outMax: number
    ) => Math.round(((x - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin);

    const constrain = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
    const millis = () => Math.round(performance.now() - this.startTime);
    const random = (a: number, b?: number) =>
      b === undefined ? Math.floor(Math.random() * a) : Math.floor(Math.random() * (b - a)) + a;
    const randomSeed = (_s: number) => {};

    const Serial = {
      begin: (_baud: number) => {
        checkAlive();
      },
      print: (val: unknown) => {
        checkAlive();
        this.serialBuffer += String(val);
      },
      println: (val: unknown = '') => {
        checkAlive();
        const line = this.serialBuffer + String(val);
        this.serialBuffer = '';
        emitSerial(line, 'output');
      },
    };

    // Servo library shim (#include <Servo.h>)
    const pinsRef = this.pins;
    class ServoShim {
      private pinName = 'D9';
      private angle = 90;

      attach(pin: number | string) {
        this.pinName = resolvePinName(pin);
        if (pinsRef[this.pinName]) {
          pinsRef[this.pinName].mode = 'OUTPUT';
          pinsRef[this.pinName].servoAngle = this.angle;
          emitPins();
        }
      }

      write(deg: number) {
        checkAlive();
        this.angle = Math.max(0, Math.min(180, Math.round(deg)));
        if (pinsRef[this.pinName]) {
          pinsRef[this.pinName].servoAngle = this.angle;
          pinsRef[this.pinName].pwm = Math.round((this.angle / 180) * 255);
          pinsRef[this.pinName].digital = 1;
          emitPins();
        }
      }

      read() {
        return this.angle;
      }
    }

    // AccelStepper library shim (#include <AccelStepper.h>)
    const self = this;
    class AccelStepperShim {
      static FULL4WIRE = 4;
      static HALF4WIRE = 8;

      private coilPins: string[];
      private currentPos = 0;
      private targetPos = 0;
      private maxSpeed = 800; // steps/sec
      private accel = 1200; // steps/sec^2
      private speed = 0;
      private lastTickMs = performance.now();

      constructor(_iface: number, p1 = 8, p2 = 10, p3 = 9, p4 = 11) {
        this.coilPins = [p1, p2, p3, p4].map((p) => resolvePinName(p));
        for (const cp of this.coilPins) {
          if (pinsRef[cp]) pinsRef[cp].mode = 'OUTPUT';
        }
      }

      setMaxSpeed(s: number) {
        this.maxSpeed = Math.max(40, Math.abs(s));
      }

      setAcceleration(a: number) {
        this.accel = Math.max(60, Math.abs(a));
      }

      move(relative: number) {
        const inter = self.getInteraction();
        this.targetPos = this.currentPos + Math.round(relative) * inter.wheelDirection;
        this.lastTickMs = performance.now();
      }

      moveTo(abs: number) {
        this.targetPos = Math.round(abs);
        this.lastTickMs = performance.now();
      }

      distanceToGo() {
        return Math.round(this.targetPos - this.currentPos);
      }

      currentPosition() {
        return Math.round(this.currentPos);
      }

      run(): boolean {
        sawResponsiveCall = true;
        self.lastYieldTime = performance.now();
        const now = performance.now();
        const dt = Math.min(0.06, Math.max(0.004, (now - this.lastTickMs) / 1000));
        this.lastTickMs = now;

        const rem = this.targetPos - this.currentPos;
        if (Math.abs(rem) < 0.8) {
          this.currentPos = this.targetPos;
          this.speed = 0;
          for (const cp of this.coilPins) {
            if (pinsRef[cp]) pinsRef[cp].digital = 0;
          }
          emitPins();
          cb.onStepperChange?.({
            steps: Math.round(this.currentPos),
            activeCoil: -1,
            moving: false,
          });
          return false;
        }

        const dir = Math.sign(rem);
        // Smooth trapezoidal speed profile (accelerate -> cruise -> decelerate)
        const stopDist = (this.speed * this.speed) / (2 * this.accel);
        if (Math.abs(rem) <= stopDist + 8) {
          this.speed = Math.max(65, this.speed - this.accel * dt);
        } else {
          this.speed = Math.min(this.maxSpeed, this.speed + this.accel * dt);
        }

        const delta = dir * Math.min(Math.abs(rem), this.speed * dt);
        this.currentPos += delta;

        // Energize one of the 4 coils in sequence for visible LEDs A-D
        const coilIdx = ((Math.floor(Math.abs(this.currentPos) / 6) % 4) + 4) % 4;
        this.coilPins.forEach((cp, idx) => {
          if (pinsRef[cp]) pinsRef[cp].digital = idx === coilIdx ? 1 : 0;
        });
        emitPins();
        cb.onStepperChange?.({
          steps: Math.round(this.currentPos),
          activeCoil: coilIdx,
          moving: true,
        });
        return true;
      }
    }

    try {
      // eslint-disable-next-line no-new-func
      const runner = new Function(
        '__line',
        '__chip',
        '__isStopped',
        '__tickLoop',
        'HIGH',
        'LOW',
        'INPUT',
        'OUTPUT',
        'INPUT_PULLUP',
        'LED_BUILTIN',
        'A0',
        'A1',
        'A2',
        'A3',
        'A4',
        'A5',
        'pinMode',
        'digitalWrite',
        'digitalRead',
        'analogWrite',
        'analogRead',
        'tone',
        'noTone',
        'delay',
        'delayMicroseconds',
        'pulseIn',
        'map',
        'constrain',
        'millis',
        'random',
        'randomSeed',
        'abs',
        'min',
        'max',
        'round',
        'Serial',
        'Servo',
        'AccelStepper',
        `return (async () => { ${transpiled.jsCode} })();`
      );

      await runner(
        __line,
        __chip,
        __isStopped,
        __tickLoop,
        1,
        0,
        'INPUT',
        'OUTPUT',
        'INPUT_PULLUP',
        13,
        14,
        15,
        16,
        17,
        18,
        19,
        pinMode,
        digitalWrite,
        digitalRead,
        analogWrite,
        analogRead,
        tone,
        noTone,
        delay,
        delayMicroseconds,
        pulseIn,
        map,
        constrain,
        millis,
        random,
        randomSeed,
        Math.abs,
        Math.min,
        Math.max,
        Math.round,
        Serial,
        ServoShim,
        AccelStepperShim
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg !== '__STOPPED__') {
        emitSerial(`Runtime error: ${msg}`, 'error');
      }
    } finally {
      if (token === this.runToken) {
        this.audio.stop();
        cb.onActiveLine(null);
        cb.onPhaseChange('idle');
      }
    }
  }
}
