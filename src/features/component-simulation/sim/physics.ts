/**
 * Centralized physics & sensor conversion helpers for CircuitLab lessons.
 */

/** HC-SR04 ultrasonic sensor: round-trip echo duration in microseconds */
export function ultrasonicEchoUs(cm: number): number {
  const clamped = Math.max(2, Math.min(400, cm));
  return Math.round(clamped * 58);
}

/** TMP36 temperature sensor: volts = 0.5 + 0.01 * C -> 10-bit ADC 0..1023 */
export function tmp36ToAnalog(tempC: number): number {
  const volts = Math.max(0, Math.min(5, 0.5 + 0.01 * tempC));
  return Math.max(0, Math.min(1023, Math.round((volts / 5) * 1023)));
}

/** Inverse TMP36 conversion: 10-bit ADC -> Celsius */
export function analogToTmp36C(analog: number): number {
  const volts = (analog / 1023) * 5;
  return (volts - 0.5) * 100;
}

/**
 * FSR (Force-Sensing Resistor) voltage divider with PULLDOWN ohms to GND:
 * analog = 1023 * PULLDOWN / (PULLDOWN + Rfsr)
 */
export function fsrToAnalog(rFsrOhms: number, pulldownOhms = 10000): number {
  if (!Number.isFinite(rFsrOhms) || rFsrOhms <= 0) return 1023;
  const raw = (1023 * pulldownOhms) / (pulldownOhms + rFsrOhms);
  return Math.max(0, Math.min(1023, Math.round(raw)));
}

/**
 * Recover FSR resistance in ohms from 10-bit ADC reading:
 * Rfsr = PULLDOWN * (1023 / a - 1)
 * Example: a = 874, PULLDOWN = 10000 -> ~1705 ohms (matches reference video)
 */
export function analogToFsrOhms(analog: number, pulldownOhms = 10000): number {
  if (analog <= 0) return 1_000_000;
  if (analog >= 1023) return 0;
  return Math.round(pulldownOhms * (1023 / analog - 1));
}

/** Convert total applied force (0..1 normalized from drag + weights) to realistic FSR resistance */
export function forceNormToFsrAnalog(forceNorm: number, pulldownOhms = 10000): number {
  const f = Math.max(0, Math.min(1, forceNorm));
  if (f <= 0.005) return 0;
  // Map force 0.01..1.0 smoothly to Rfsr 180k -> 800 ohms
  const rFsr = Math.max(700, 140000 * Math.pow(1 - f * 0.94, 3.2) + 700);
  return fsrToAnalog(rFsr, pulldownOhms);
}

/** DC Motor speed in RPM from 8-bit PWM duty (0..255) */
export function motorRpm(duty: number, maxRpm = 3600): number {
  const clamped = Math.max(0, Math.min(255, duty));
  return Math.round((clamped / 255) * maxRpm);
}

/** 28BYJ-48 stepper motor: 2048 steps per full 360° revolution */
export const STEPPER_STEPS_PER_REV = 2048;

export function stepperStepsToDeg(steps: number): number {
  return (steps / STEPPER_STEPS_PER_REV) * 360;
}

/** Soil moisture sensor: percentage 0..100% -> 10-bit ADC 0..1023 */
export function moistureToAnalog(pct: number): number {
  const clamped = Math.max(0, Math.min(100, pct));
  return Math.round((clamped / 100) * 1023);
}
