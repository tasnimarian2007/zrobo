import {
  ARENA_DEFAULTS,
  COLLISION_DEFAULTS,
  type DifferentialDriveConfig,
} from '../../config/defaults';
import type { ArenaSpec, SceneObject } from '../scene/sceneSchema';
import type { Pose } from '../types';

export interface AABB {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface OBBShape {
  kind: 'obb';
  id: string;
  cx: number;
  cy: number;
  hx: number; // half-extent along local +x
  hy: number; // half-extent along local +y
  theta: number;
  height: number;
  aabb: AABB;
}

export interface CircleShape {
  kind: 'circle';
  id: string;
  cx: number;
  cy: number;
  r: number;
  height: number;
  isSphere?: boolean;
  sphereRadius?: number;
  aabb: AABB;
}

export type CollisionShape = OBBShape | CircleShape;

export function computeOBBAABB(
  cx: number,
  cy: number,
  hx: number,
  hy: number,
  theta: number
): AABB {
  const c = Math.abs(Math.cos(theta));
  const s = Math.abs(Math.sin(theta));
  const ex = hx * c + hy * s;
  const ey = hx * s + hy * c;
  return {
    minX: cx - ex,
    maxX: cx + ex,
    minY: cy - ey,
    maxY: cy + ey,
  };
}

export function computeCircleAABB(cx: number, cy: number, r: number): AABB {
  return {
    minX: cx - r,
    maxX: cx + r,
    minY: cy - r,
    maxY: cy + r,
  };
}

/**
 * Sphere cross-section radius at height z above the ground (sphere rests on ground, center at height R).
 */
export function sphereSliceRadiusAtHeight(sphereRadius: number, z: number): number {
  if (z < 0 || z > 2 * sphereRadius) return 0;
  const dz = sphereRadius - z;
  const rSq = sphereRadius * sphereRadius - dz * dz;
  return rSq > 0 ? Math.sqrt(rSq) : 0;
}

export function createRobotOBB(
  pose: Pose,
  config: Pick<DifferentialDriveConfig, 'collisionLength' | 'collisionWidth' | 'robotHeight'>,
  inflateMargin = 0
): OBBShape {
  const hx = config.collisionLength * 0.5 + inflateMargin;
  const hy = config.collisionWidth * 0.5 + inflateMargin;
  return {
    kind: 'obb',
    id: '__robot__',
    cx: pose.x,
    cy: pose.y,
    hx,
    hy,
    theta: pose.theta,
    height: config.robotHeight,
    aabb: computeOBBAABB(pose.x, pose.y, hx, hy, pose.theta),
  };
}

export function shapeFromSceneObject(
  obj: SceneObject,
  robotHeight: number
): CollisionShape | null {
  if (obj.type === 'cuboid') {
    if (obj.h < COLLISION_DEFAULTS.minBlockingHeight) return null;
    const hx = obj.w * 0.5;
    const hy = obj.d * 0.5;
    return {
      kind: 'obb',
      id: obj.id,
      cx: obj.x,
      cy: obj.y,
      hx,
      hy,
      theta: obj.theta,
      height: obj.h,
      aabb: computeOBBAABB(obj.x, obj.y, hx, hy, obj.theta),
    };
  }
  if (obj.type === 'wall') {
    if (obj.h < COLLISION_DEFAULTS.minBlockingHeight) return null;
    const hx = obj.length * 0.5;
    const hy = obj.thickness * 0.5;
    return {
      kind: 'obb',
      id: obj.id,
      cx: obj.x,
      cy: obj.y,
      hx,
      hy,
      theta: obj.theta,
      height: obj.h,
      aabb: computeOBBAABB(obj.x, obj.y, hx, hy, obj.theta),
    };
  }
  if (obj.type === 'cylinder') {
    if (obj.h < COLLISION_DEFAULTS.minBlockingHeight) return null;
    return {
      kind: 'circle',
      id: obj.id,
      cx: obj.x,
      cy: obj.y,
      r: obj.r,
      height: obj.h,
      aabb: computeCircleAABB(obj.x, obj.y, obj.r),
    };
  }
  // Sphere resting on ground: collision slice at z* = min(robotHeight, R)
  const zStar = Math.min(robotHeight, obj.r);
  const rSlice = sphereSliceRadiusAtHeight(obj.r, zStar);
  if (rSlice <= 0) return null;
  return {
    kind: 'circle',
    id: obj.id,
    cx: obj.x,
    cy: obj.y,
    r: rSlice,
    height: obj.r * 2,
    isSphere: true,
    sphereRadius: obj.r,
    aabb: computeCircleAABB(obj.x, obj.y, rSlice),
  };
}

/**
 * Generates the four perimeter boundary wall OBBs placed outside [-W/2, W/2] x [-D/2, D/2].
 */
export function buildBoundaryShapes(arena: ArenaSpec): OBBShape[] {
  const halfW = arena.width * 0.5;
  const halfD = arena.depth * 0.5;
  const t = ARENA_DEFAULTS.wallThickness;
  const h = ARENA_DEFAULTS.wallHeight;
  const halfT = t * 0.5;

  const walls: Array<{ id: string; cx: number; cy: number; hx: number; hy: number }> = [
    { id: 'boundary-north', cx: 0, cy: halfD + halfT, hx: halfW + t, hy: halfT },
    { id: 'boundary-south', cx: 0, cy: -(halfD + halfT), hx: halfW + t, hy: halfT },
    { id: 'boundary-east', cx: halfW + halfT, cy: 0, hx: halfT, hy: halfD + t },
    { id: 'boundary-west', cx: -(halfW + halfT), cy: 0, hx: halfT, hy: halfD + t },
  ];

  return walls.map((w) => ({
    kind: 'obb',
    id: w.id,
    cx: w.cx,
    cy: w.cy,
    hx: w.hx,
    hy: w.hy,
    theta: 0,
    height: h,
    aabb: computeOBBAABB(w.cx, w.cy, w.hx, w.hy, 0),
  }));
}

export function buildAllSceneShapes(
  arena: ArenaSpec,
  objects: readonly SceneObject[],
  robotHeight: number
): CollisionShape[] {
  const shapes: CollisionShape[] = [...buildBoundaryShapes(arena)];
  for (const obj of objects) {
    const s = shapeFromSceneObject(obj, robotHeight);
    if (s) shapes.push(s);
  }
  return shapes;
}

export function broadphaseCircumcircleAABB(
  cx: number,
  cy: number,
  radius: number,
  aabb: AABB
): boolean {
  const closestX = Math.max(aabb.minX, Math.min(cx, aabb.maxX));
  const closestY = Math.max(aabb.minY, Math.min(cy, aabb.maxY));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= radius * radius;
}
