import { clamp } from '../math/vec2';

/**
 * Acceleration-limited motor slew model (non-teleporting wheel speed changes).
 */
export function slewWheelSpeed(
  currentOmega: number,
  targetOmega: number,
  maxAlpha: number,
  dt: number
): number {
  const maxDelta = Math.max(0, maxAlpha * dt);
  const delta = clamp(targetOmega - currentOmega, -maxDelta, maxDelta);
  return currentOmega + delta;
}
