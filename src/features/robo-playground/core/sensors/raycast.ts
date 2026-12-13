import { COLLISION_DEFAULTS } from '../../config/defaults';
import type { Vec2 } from '../math/vec2';
import {
  sphereSliceRadiusAtHeight,
  type CircleShape,
  type CollisionShape,
  type OBBShape,
} from '../collision/shapes';

export function isShapeVisibleAtHeight(shape: CollisionShape, sensorZ: number): boolean {
  if (shape.height < COLLISION_DEFAULTS.minBlockingHeight) return false;
  if (shape.kind === 'circle' && shape.isSphere && shape.sphereRadius !== undefined) {
    return sphereSliceRadiusAtHeight(shape.sphereRadius, sensorZ) > 0;
  }
  return sensorZ >= 0 && sensorZ <= shape.height;
}

/**
 * Ray vs OBB intersection in 2D.
 * dir must be a unit vector. Returns smallest t >= 0, or Infinity on miss.
 * If origin lies inside the OBB, returns 0.
 */
export function rayVsOBB(origin: Vec2, dir: Vec2, obb: OBBShape): number {
  const c = Math.cos(obb.theta);
  const s = Math.sin(obb.theta);

  // Transform ray origin & direction into OBB local frame
  const dx = origin.x - obb.cx;
  const dy = origin.y - obb.cy;
  const ox = dx * c + dy * s;
  const oy = -dx * s + dy * c;
  const rx = dir.x * c + dir.y * s;
  const ry = -dir.x * s + dir.y * c;

  // Origin embedded inside OBB
  if (Math.abs(ox) <= obb.hx && Math.abs(oy) <= obb.hy) {
    return 0;
  }

  let tmin = -Infinity;
  let tmax = Infinity;

  // X slab
  if (Math.abs(rx) < 1e-12) {
    if (ox < -obb.hx || ox > obb.hx) return Infinity;
  } else {
    let t1 = (-obb.hx - ox) / rx;
    let t2 = (obb.hx - ox) / rx;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return Infinity;
  }

  // Y slab
  if (Math.abs(ry) < 1e-12) {
    if (oy < -obb.hy || oy > obb.hy) return Infinity;
  } else {
    let t1 = (-obb.hy - oy) / ry;
    let t2 = (obb.hy - oy) / ry;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return Infinity;
  }

  if (tmax < 0) return Infinity;
  return tmin >= 0 ? tmin : 0;
}

/**
 * Ray vs Circle intersection in 2D.
 * dir must be a unit vector. Returns smallest t >= 0, or Infinity on miss.
 * If origin lies inside the circle, returns 0.
 */
export function rayVsCircle(
  origin: Vec2,
  dir: Vec2,
  cx: number,
  cy: number,
  radius: number
): number {
  if (radius <= 0) return Infinity;
  const ocx = origin.x - cx;
  const ocy = origin.y - cy;
  const cVal = ocx * ocx + ocy * ocy - radius * radius;
  if (cVal <= 0) return 0; // origin inside or on circle

  const b = ocx * dir.x + ocy * dir.y;
  if (b > 0) return Infinity; // pointing away

  const disc = b * b - cVal;
  if (disc < 0) return Infinity;

  const t = -b - Math.sqrt(disc);
  return t >= 0 ? t : Infinity;
}

export function rayVsShapeAtHeight(
  origin: Vec2,
  dir: Vec2,
  shape: CollisionShape,
  sensorZ: number
): number {
  if (!isShapeVisibleAtHeight(shape, sensorZ)) return Infinity;
  if (shape.kind === 'obb') {
    return rayVsOBB(origin, dir, shape);
  }
  const circle = shape as CircleShape;
  const effectiveRadius =
    circle.isSphere && circle.sphereRadius !== undefined
      ? sphereSliceRadiusAtHeight(circle.sphereRadius, sensorZ)
      : circle.r;
  return rayVsCircle(origin, dir, circle.cx, circle.cy, effectiveRadius);
}
