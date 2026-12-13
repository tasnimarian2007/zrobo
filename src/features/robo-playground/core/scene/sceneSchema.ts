import {
  ARENA_DEFAULTS,
  NAMED_SENSOR_MOUNTS,
  OBJECT_DEFAULTS,
  ULTRASONIC_DEFAULTS,
} from '../../config/defaults';

export interface ArenaSpec {
  width: number;
  depth: number;
}

export interface StartMarkerSpec {
  x: number;
  y: number;
  theta: number;
}

export interface GoalMarkerSpec {
  x: number;
  y: number;
  radius: number;
}

export interface CuboidObject {
  id: string;
  type: 'cuboid';
  x: number;
  y: number;
  theta: number;
  w: number; // along local x
  d: number; // along local y
  h: number;
}

export interface WallObject {
  id: string;
  type: 'wall';
  x: number;
  y: number;
  theta: number;
  length: number;    // along local x
  thickness: number; // along local y
  h: number;
}

export interface CylinderObject {
  id: string;
  type: 'cylinder';
  x: number;
  y: number;
  r: number;
  h: number;
}

export interface SphereObject {
  id: string;
  type: 'sphere';
  x: number;
  y: number;
  r: number;
}

export type SceneObject =
  | CuboidObject
  | WallObject
  | CylinderObject
  | SphereObject;

export type SceneObjectType = SceneObject['type'];

export interface SceneSensorSpec {
  id: string;
  type: 'ultrasonic';
  mount?: 'front-center' | 'front-left' | 'front-right' | 'rear' | 'top' | 'custom';
  x?: number;
  y?: number;
  z?: number;
  yaw?: number; // radians
  maxRange?: number;
  minRange?: number;
  beamHalfAngleDeg?: number;
  sampleHz?: number;
  noiseSigmaMm?: number;
  enabled?: boolean;
  showBeam?: boolean;
}

export interface SceneJSON {
  schemaVersion: 1;
  seed?: number;
  arena: ArenaSpec;
  start: StartMarkerSpec;
  goal: GoalMarkerSpec;
  objects: SceneObject[];
  robot: {
    type: 'differential-drive';
    config: 'default';
  };
  sensors: SceneSensorSpec[];
}

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; reason: string };

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function createDefaultScene(): SceneJSON {
  return {
    schemaVersion: 1,
    seed: 1,
    arena: { width: ARENA_DEFAULTS.width, depth: ARENA_DEFAULTS.depth },
    start: { x: -1.5, y: 0.0, theta: 0.0 },
    goal: { x: 1.5, y: 0.0, radius: OBJECT_DEFAULTS.goalMarker.radius },
    objects: [],
    robot: { type: 'differential-drive', config: 'default' },
    sensors: [
      {
        id: 'us1',
        type: 'ultrasonic',
        mount: 'front-center',
        maxRange: ULTRASONIC_DEFAULTS.maxRange,
        minRange: ULTRASONIC_DEFAULTS.minRange,
        beamHalfAngleDeg: ULTRASONIC_DEFAULTS.beamHalfAngleDeg,
        sampleHz: ULTRASONIC_DEFAULTS.sampleHz,
        noiseSigmaMm: 0,
        enabled: true,
        showBeam: true,
      },
    ],
  };
}

export function cloneScene(scene: SceneJSON): SceneJSON {
  return JSON.parse(JSON.stringify(scene)) as SceneJSON;
}

export function validateScene(raw: unknown): ValidationResult<SceneJSON> {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, reason: 'Scene must be a JSON object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== 1) {
    return {
      ok: false,
      reason: `Unsupported schemaVersion "${String(obj.schemaVersion)}". Expected 1.`,
    };
  }

  if (obj.seed !== undefined && (!isFiniteNum(obj.seed) || obj.seed < 0)) {
    return { ok: false, reason: 'Invalid scene.seed: must be a non-negative finite number.' };
  }

  // Arena
  const arena = obj.arena as Record<string, unknown> | undefined;
  if (!arena || !isFiniteNum(arena.width) || !isFiniteNum(arena.depth)) {
    return { ok: false, reason: 'arena.width and arena.depth must be finite numbers.' };
  }
  if (
    arena.width < ARENA_DEFAULTS.minSize ||
    arena.width > ARENA_DEFAULTS.maxSize ||
    arena.depth < ARENA_DEFAULTS.minSize ||
    arena.depth > ARENA_DEFAULTS.maxSize
  ) {
    return {
      ok: false,
      reason: `Arena dimensions must be within [${ARENA_DEFAULTS.minSize}, ${ARENA_DEFAULTS.maxSize}] m.`,
    };
  }

  const halfW = arena.width * 0.5;
  const halfD = arena.depth * 0.5;

  // Start
  const start = obj.start as Record<string, unknown> | undefined;
  if (!start || !isFiniteNum(start.x) || !isFiniteNum(start.y) || !isFiniteNum(start.theta)) {
    return { ok: false, reason: 'start.x, start.y, and start.theta must be finite numbers.' };
  }
  if (Math.abs(start.x) > halfW || Math.abs(start.y) > halfD) {
    return { ok: false, reason: 'Start marker must be inside the arena.' };
  }

  // Goal
  const goal = obj.goal as Record<string, unknown> | undefined;
  if (!goal || !isFiniteNum(goal.x) || !isFiniteNum(goal.y) || !isFiniteNum(goal.radius)) {
    return { ok: false, reason: 'goal.x, goal.y, and goal.radius must be finite numbers.' };
  }
  if (
    goal.radius < OBJECT_DEFAULTS.goalMarker.minRadius ||
    goal.radius > OBJECT_DEFAULTS.goalMarker.maxRadius
  ) {
    return {
      ok: false,
      reason: `goal.radius must be within [${OBJECT_DEFAULTS.goalMarker.minRadius}, ${OBJECT_DEFAULTS.goalMarker.maxRadius}] m.`,
    };
  }
  if (Math.abs(goal.x) > halfW || Math.abs(goal.y) > halfD) {
    return { ok: false, reason: 'Goal marker must be inside the arena.' };
  }

  // Objects
  if (!Array.isArray(obj.objects)) {
    return { ok: false, reason: 'objects must be an array.' };
  }
  if (obj.objects.length > ARENA_DEFAULTS.maxObjects) {
    return {
      ok: false,
      reason: `Object count exceeds maximum of ${ARENA_DEFAULTS.maxObjects}.`,
    };
  }

  const seenIds = new Set<string>();
  const validatedObjects: SceneObject[] = [];

  for (let i = 0; i < obj.objects.length; i++) {
    const item = obj.objects[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') {
      return { ok: false, reason: `objects[${i}] must be an object.` };
    }
    if (typeof item.id !== 'string' || item.id.trim().length === 0) {
      return { ok: false, reason: `objects[${i}].id must be a non-empty string.` };
    }
    if (seenIds.has(item.id)) {
      return { ok: false, reason: `Duplicate object id "${item.id}".` };
    }
    seenIds.add(item.id);

    if (item.type === 'ramp') {
      return { ok: false, reason: `objects[${i}]: type "ramp" is unsupported-in-v1.` };
    }

    if (!isFiniteNum(item.x) || !isFiniteNum(item.y)) {
      return { ok: false, reason: `objects[${i}] (${item.id}): x and y must be finite numbers.` };
    }

    if (item.type === 'cuboid') {
      if (
        !isFiniteNum(item.theta) ||
        !isFiniteNum(item.w) ||
        !isFiniteNum(item.d) ||
        !isFiniteNum(item.h)
      ) {
        return { ok: false, reason: `objects[${i}] (${item.id}): invalid cuboid parameters.` };
      }
      if (
        item.w < OBJECT_DEFAULTS.minDim ||
        item.d < OBJECT_DEFAULTS.minDim ||
        item.h < OBJECT_DEFAULTS.minDim ||
        item.w > arena.width ||
        item.d > arena.depth
      ) {
        return { ok: false, reason: `objects[${i}] (${item.id}): cuboid dimensions out of range.` };
      }
      validatedObjects.push({
        id: item.id,
        type: 'cuboid',
        x: item.x,
        y: item.y,
        theta: item.theta,
        w: item.w,
        d: item.d,
        h: item.h,
      });
    } else if (item.type === 'wall') {
      if (
        !isFiniteNum(item.theta) ||
        !isFiniteNum(item.length) ||
        !isFiniteNum(item.thickness) ||
        !isFiniteNum(item.h)
      ) {
        return { ok: false, reason: `objects[${i}] (${item.id}): invalid wall parameters.` };
      }
      const maxSpan = Math.max(arena.width, arena.depth);
      if (
        item.length < OBJECT_DEFAULTS.minDim ||
        item.thickness < OBJECT_DEFAULTS.minDim ||
        item.h < OBJECT_DEFAULTS.minDim ||
        item.length > maxSpan ||
        item.thickness > maxSpan
      ) {
        return { ok: false, reason: `objects[${i}] (${item.id}): wall dimensions out of range.` };
      }
      validatedObjects.push({
        id: item.id,
        type: 'wall',
        x: item.x,
        y: item.y,
        theta: item.theta,
        length: item.length,
        thickness: item.thickness,
        h: item.h,
      });
    } else if (item.type === 'cylinder') {
      if (!isFiniteNum(item.r) || !isFiniteNum(item.h)) {
        return { ok: false, reason: `objects[${i}] (${item.id}): invalid cylinder parameters.` };
      }
      if (
        item.r * 2 < OBJECT_DEFAULTS.minDim ||
        item.h < OBJECT_DEFAULTS.minDim ||
        item.r * 2 > Math.min(arena.width, arena.depth)
      ) {
        return { ok: false, reason: `objects[${i}] (${item.id}): cylinder dimensions out of range.` };
      }
      validatedObjects.push({
        id: item.id,
        type: 'cylinder',
        x: item.x,
        y: item.y,
        r: item.r,
        h: item.h,
      });
    } else if (item.type === 'sphere') {
      if (!isFiniteNum(item.r)) {
        return { ok: false, reason: `objects[${i}] (${item.id}): invalid sphere radius.` };
      }
      if (
        item.r * 2 < OBJECT_DEFAULTS.minDim ||
        item.r * 2 > Math.min(arena.width, arena.depth)
      ) {
        return { ok: false, reason: `objects[${i}] (${item.id}): sphere radius out of range.` };
      }
      validatedObjects.push({
        id: item.id,
        type: 'sphere',
        x: item.x,
        y: item.y,
        r: item.r,
      });
    } else {
      return {
        ok: false,
        reason: `objects[${i}] (${item.id}): unknown object type "${String(item.type)}".`,
      };
    }
  }

  // Robot
  const robot = obj.robot as Record<string, unknown> | undefined;
  if (!robot || robot.type !== 'differential-drive') {
    return { ok: false, reason: 'robot.type must be "differential-drive" in v1.' };
  }

  // Sensors
  if (!Array.isArray(obj.sensors)) {
    return { ok: false, reason: 'sensors must be an array.' };
  }
  const seenSensorIds = new Set<string>();
  const validatedSensors: SceneSensorSpec[] = [];
  const validMountIds = new Set<string>([...NAMED_SENSOR_MOUNTS.map((m) => m.id), 'custom']);

  for (let i = 0; i < obj.sensors.length; i++) {
    const s = obj.sensors[i] as Record<string, unknown>;
    if (!s || typeof s !== 'object' || typeof s.id !== 'string' || !s.id.trim()) {
      return { ok: false, reason: `sensors[${i}].id must be a non-empty string.` };
    }
    if (seenSensorIds.has(s.id)) {
      return { ok: false, reason: `Duplicate sensor id "${s.id}".` };
    }
    seenSensorIds.add(s.id);
    if (s.type !== 'ultrasonic') {
      return { ok: false, reason: `sensors[${i}]: unsupported sensor type "${String(s.type)}".` };
    }
    if (s.mount !== undefined && (typeof s.mount !== 'string' || !validMountIds.has(s.mount))) {
      return { ok: false, reason: `sensors[${i}]: invalid mount "${String(s.mount)}".` };
    }
    validatedSensors.push({
      id: s.id,
      type: 'ultrasonic',
      mount: (s.mount as SceneSensorSpec['mount']) ?? 'front-center',
      x: isFiniteNum(s.x) ? s.x : undefined,
      y: isFiniteNum(s.y) ? s.y : undefined,
      z: isFiniteNum(s.z) ? s.z : undefined,
      yaw: isFiniteNum(s.yaw) ? s.yaw : undefined,
      maxRange: isFiniteNum(s.maxRange) ? s.maxRange : undefined,
      minRange: isFiniteNum(s.minRange) ? s.minRange : undefined,
      beamHalfAngleDeg: isFiniteNum(s.beamHalfAngleDeg) ? s.beamHalfAngleDeg : undefined,
      sampleHz: isFiniteNum(s.sampleHz) ? s.sampleHz : undefined,
      noiseSigmaMm: isFiniteNum(s.noiseSigmaMm) ? s.noiseSigmaMm : undefined,
      enabled: typeof s.enabled === 'boolean' ? s.enabled : undefined,
      showBeam: typeof s.showBeam === 'boolean' ? s.showBeam : undefined,
    });
  }

  return {
    ok: true,
    value: {
      schemaVersion: 1,
      seed: isFiniteNum(obj.seed) ? obj.seed : 1,
      arena: { width: arena.width, depth: arena.depth },
      start: { x: start.x, y: start.y, theta: start.theta },
      goal: { x: goal.x, y: goal.y, radius: goal.radius },
      objects: validatedObjects,
      robot: { type: 'differential-drive', config: 'default' },
      sensors: validatedSensors,
    },
  };
}
