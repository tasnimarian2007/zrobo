import { Vec3 } from '../data/types';

export const COS30 = Math.cos(Math.PI / 6); // ~0.8660254
export const SIN30 = 0.5;

export interface IsoCamera {
  /** 0, 1, 2, 3 = 0°, 90°, 180°, 270° isometric rotation steps (guessed rotate behavior) */
  rotStep: 0 | 1 | 2 | 3;
  scale: number;
  originX: number;
  originY: number;
  /** Pivot around which 90° rotation turns */
  pivotX: number;
  pivotY: number;
}

export interface ScreenPt {
  x: number;
  y: number;
}

/** Rotate a world point in 90° steps around the scene pivot */
export function rotateWorld(p: Vec3, cam: IsoCamera): Vec3 {
  const dx = p.x - cam.pivotX;
  const dy = p.y - cam.pivotY;
  let rx = dx;
  let ry = dy;
  switch (cam.rotStep) {
    case 1:
      rx = -dy;
      ry = dx;
      break;
    case 2:
      rx = -dx;
      ry = -dy;
      break;
    case 3:
      rx = dy;
      ry = -dx;
      break;
    default:
      break;
  }
  return { x: rx + cam.pivotX, y: ry + cam.pivotY, z: p.z };
}

/** Project 3D world coordinates to 2D SVG coordinates */
export function project(p: Vec3, cam: IsoCamera): ScreenPt {
  const rp = rotateWorld(p, cam);
  const k = cam.scale;
  return {
    x: cam.originX + (rp.x - rp.y) * COS30 * k,
    y: cam.originY + (rp.x + rp.y) * SIN30 * k - rp.z * k,
  };
}

/** Depth sorting key: higher value draws in front (painter's algorithm) */
export function depthKey(p: Vec3, cam: IsoCamera): number {
  const rp = rotateWorld(p, cam);
  return rp.x + rp.y + rp.z * 0.4;
}

/** Format an array of 2D screen points into an SVG polygon points string */
export function pts(points: ScreenPt[]): string {
  return points.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
}

/** Inverse project a 2D screen delta (dx, dy) onto a ground-plane (z=0) world delta */
export function screenDeltaToWorld(
  dsx: number,
  dsy: number,
  cam: IsoCamera
): { dx: number; dy: number } {
  const k = cam.scale;
  // dsx = (drx - dry) * COS30 * k
  // dsy = (drx + dry) * SIN30 * k
  const a = dsx / (COS30 * k);
  const b = dsy / (SIN30 * k);
  const drx = 0.5 * (a + b);
  const dry = 0.5 * (b - a);

  // Invert rotation step
  switch (cam.rotStep) {
    case 1:
      return { dx: dry, dy: -drx };
    case 2:
      return { dx: -drx, dy: -dry };
    case 3:
      return { dx: -dry, dy: drx };
    default:
      return { dx: drx, dy: dry };
  }
}
