import {
  ARENA_DEFAULTS,
  DEFAULT_ROBOT_CONFIG,
  OBJECT_DEFAULTS,
  type DifferentialDriveConfig,
} from '../../config/defaults';
import { clamp } from '../math/vec2';
import { satMTV } from '../collision/sat';
import {
  computeCircleAABB,
  computeOBBAABB,
  createRobotOBB,
  shapeFromSceneObject,
  type AABB,
} from '../collision/shapes';
import type {
  ArenaSpec,
  GoalMarkerSpec,
  SceneObject,
  StartMarkerSpec,
  ValidationResult,
} from './sceneSchema';

export function getObjectAABB(obj: SceneObject): AABB {
  if (obj.type === 'cuboid') {
    return computeOBBAABB(obj.x, obj.y, obj.w * 0.5, obj.d * 0.5, obj.theta);
  }
  if (obj.type === 'wall') {
    return computeOBBAABB(obj.x, obj.y, obj.length * 0.5, obj.thickness * 0.5, obj.theta);
  }
  return computeCircleAABB(obj.x, obj.y, obj.r);
}

/**
 * Pure placement validator & arena clamper (Section 4.7).
 * - Enforces min dimension 0.05 m, max = arena size.
 * - Clamps object AABB inside arena inset by 0.05 m.
 * - Rejects overlap with robot start footprint inflated by 0.05 m.
 */
export function validatePlacement(
  candidate: SceneObject,
  arena: ArenaSpec,
  start: StartMarkerSpec,
  robotConfig: DifferentialDriveConfig = DEFAULT_ROBOT_CONFIG
): ValidationResult<SceneObject> {
  if (!Number.isFinite(candidate.x) || !Number.isFinite(candidate.y)) {
    return { ok: false, reason: 'Object position must be finite.' };
  }

  const minDim = OBJECT_DEFAULTS.minDim;
  const inset = ARENA_DEFAULTS.insetMargin;
  const maxUsableW = arena.width - inset * 2;
  const maxUsableD = arena.depth - inset * 2;

  let obj: SceneObject = { ...candidate };

  // Validate and bound dimensions
  if (obj.type === 'cuboid') {
    if (!Number.isFinite(obj.w) || !Number.isFinite(obj.d) || !Number.isFinite(obj.h) || !Number.isFinite(obj.theta)) {
      return { ok: false, reason: 'Cuboid dimensions must be finite.' };
    }
    if (obj.w < minDim || obj.d < minDim || obj.h < minDim) {
      return { ok: false, reason: `Minimum object dimension is ${minDim} m.` };
    }
    if (obj.w > arena.width || obj.d > arena.depth) {
      return { ok: false, reason: 'Cuboid exceeds arena size.' };
    }
  } else if (obj.type === 'wall') {
    if (
      !Number.isFinite(obj.length) ||
      !Number.isFinite(obj.thickness) ||
      !Number.isFinite(obj.h) ||
      !Number.isFinite(obj.theta)
    ) {
      return { ok: false, reason: 'Wall dimensions must be finite.' };
    }
    if (obj.length < minDim || obj.thickness < minDim || obj.h < minDim) {
      return { ok: false, reason: `Minimum wall dimension is ${minDim} m.` };
    }
    if (obj.length > Math.max(arena.width, arena.depth) || obj.thickness > Math.min(arena.width, arena.depth)) {
      return { ok: false, reason: 'Wall exceeds arena size.' };
    }
  } else if (obj.type === 'cylinder') {
    if (!Number.isFinite(obj.r) || !Number.isFinite(obj.h)) {
      return { ok: false, reason: 'Cylinder dimensions must be finite.' };
    }
    if (obj.r * 2 < minDim || obj.h < minDim) {
      return { ok: false, reason: `Minimum cylinder dimension is ${minDim} m.` };
    }
    if (obj.r * 2 > Math.min(maxUsableW, maxUsableD)) {
      return { ok: false, reason: 'Cylinder diameter exceeds usable arena.' };
    }
  } else if (obj.type === 'sphere') {
    if (!Number.isFinite(obj.r)) {
      return { ok: false, reason: 'Sphere radius must be finite.' };
    }
    if (obj.r * 2 < minDim) {
      return { ok: false, reason: `Minimum sphere diameter is ${minDim} m.` };
    }
    if (obj.r * 2 > Math.min(maxUsableW, maxUsableD)) {
      return { ok: false, reason: 'Sphere diameter exceeds usable arena.' };
    }
  }

  // Compute AABB half-extents at origin to clamp center cleanly inside arena inset
  const aabb = getObjectAABB(obj);
  const halfExtentX = (aabb.maxX - aabb.minX) * 0.5;
  const halfExtentY = (aabb.maxY - aabb.minY) * 0.5;

  const limitX = arena.width * 0.5 - inset - halfExtentX;
  const limitY = arena.depth * 0.5 - inset - halfExtentY;

  if (limitX < 0 || limitY < 0) {
    return {
      ok: false,
      reason: 'Object bounding box is too large to fit within the arena inset.',
    };
  }

  obj = {
    ...obj,
    x: clamp(obj.x, -limitX, limitX),
    y: clamp(obj.y, -limitY, limitY),
  };

  // Reject overlap with robot start footprint inflated by 0.05 m
  const startObb = createRobotOBB(
    { x: start.x, y: start.y, theta: start.theta },
    robotConfig,
    OBJECT_DEFAULTS.startClearanceMargin
  );
  const objShape = shapeFromSceneObject(obj, robotConfig.robotHeight);
  if (objShape && satMTV(startObb, objShape) !== null) {
    return {
      ok: false,
      reason: 'Object cannot overlap the robot start zone (including 0.05 m clearance).',
    };
  }

  return { ok: true, value: obj };
}

export function clampGoalMarker(
  goal: GoalMarkerSpec,
  arena: ArenaSpec
): ValidationResult<GoalMarkerSpec> {
  if (!Number.isFinite(goal.x) || !Number.isFinite(goal.y) || !Number.isFinite(goal.radius)) {
    return { ok: false, reason: 'Goal marker values must be finite.' };
  }
  const radius = clamp(
    goal.radius,
    OBJECT_DEFAULTS.goalMarker.minRadius,
    OBJECT_DEFAULTS.goalMarker.maxRadius
  );
  const limitX = Math.max(0, arena.width * 0.5 - ARENA_DEFAULTS.insetMargin - radius);
  const limitY = Math.max(0, arena.depth * 0.5 - ARENA_DEFAULTS.insetMargin - radius);
  return {
    ok: true,
    value: {
      x: clamp(goal.x, -limitX, limitX),
      y: clamp(goal.y, -limitY, limitY),
      radius,
    },
  };
}

export function validateStartMarker(
  start: StartMarkerSpec,
  arena: ArenaSpec,
  objects: readonly SceneObject[],
  robotConfig: DifferentialDriveConfig = DEFAULT_ROBOT_CONFIG
): ValidationResult<StartMarkerSpec> {
  if (!Number.isFinite(start.x) || !Number.isFinite(start.y) || !Number.isFinite(start.theta)) {
    return { ok: false, reason: 'Start marker values must be finite.' };
  }
  const robotRadius = Math.hypot(
    robotConfig.collisionLength * 0.5,
    robotConfig.collisionWidth * 0.5
  );
  const limitX = Math.max(0, arena.width * 0.5 - ARENA_DEFAULTS.insetMargin - robotRadius);
  const limitY = Math.max(0, arena.depth * 0.5 - ARENA_DEFAULTS.insetMargin - robotRadius);

  const clamped: StartMarkerSpec = {
    x: clamp(start.x, -limitX, limitX),
    y: clamp(start.y, -limitY, limitY),
    theta: start.theta,
  };

  const startObb = createRobotOBB(clamped, robotConfig, OBJECT_DEFAULTS.startClearanceMargin);
  for (const obj of objects) {
    const shape = shapeFromSceneObject(obj, robotConfig.robotHeight);
    if (shape && satMTV(startObb, shape) !== null) {
      return {
        ok: false,
        reason: `Start position overlaps object "${obj.id}".`,
      };
    }
  }
  return { ok: true, value: clamped };
}
