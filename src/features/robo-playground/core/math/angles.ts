const TWO_PI = Math.PI * 2;

/**
 * Wraps an angle in radians to the half-open interval (-π, π].
 */
export function wrapPi(rad: number): number {
  if (!Number.isFinite(rad)) return 0;
  let a = ((rad + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI;
  if (a <= -Math.PI) a += TWO_PI;
  return a;
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Shortest angular interpolation from a to b by alpha in [0, 1].
 */
export function lerpAngle(a: number, b: number, alpha: number): number {
  const diff = wrapPi(b - a);
  return wrapPi(a + diff * alpha);
}
