import {
  ARENA_DEFAULTS,
  DEFAULT_ROBOT_CONFIG,
  OBJECT_DEFAULTS,
  type DifferentialDriveConfig,
} from '../../config/defaults';
import { clamp } from '../math/vec2';
import { buildAllSceneShapes, type CollisionShape } from '../collision/shapes';
import {
  clampGoalMarker,
  validatePlacement,
  validateStartMarker,
} from './placement';
import {
  cloneScene,
  createDefaultScene,
  validateScene,
  type ArenaSpec,
  type GoalMarkerSpec,
  type SceneJSON,
  type SceneObject,
  type SceneObjectType,
  type StartMarkerSpec,
  type ValidationResult,
} from './sceneSchema';

export type SceneEditOp =
  | { kind: 'addObject'; object: SceneObject }
  | { kind: 'updateObject'; id: string; patch: Partial<SceneObject> }
  | { kind: 'deleteObject'; id: string }
  | { kind: 'clearObjects' }
  | { kind: 'setArenaSize'; width: number; depth: number }
  | { kind: 'setStart'; start: StartMarkerSpec }
  | { kind: 'setGoal'; goal: GoalMarkerSpec }
  | { kind: 'loadScene'; scene: SceneJSON };

export class SceneModel {
  private scene: SceneJSON;
  private initialSnapshot: SceneJSON;
  private cachedShapes: CollisionShape[] = [];
  private robotConfig: DifferentialDriveConfig;
  private nextIdCounter = 1;

  constructor(
    initialScene: SceneJSON = createDefaultScene(),
    robotConfig: DifferentialDriveConfig = DEFAULT_ROBOT_CONFIG
  ) {
    this.robotConfig = { ...robotConfig };
    this.scene = cloneScene(initialScene);
    this.initialSnapshot = cloneScene(initialScene);
    this.syncIdCounter();
    this.rebuildShapes();
  }

  private syncIdCounter(): void {
    let maxNum = 0;
    for (const o of this.scene.objects) {
      const m = /^obj-(\d+)$/.exec(o.id);
      if (m) maxNum = Math.max(maxNum, Number(m[1]));
    }
    this.nextIdCounter = Math.max(this.nextIdCounter, maxNum + 1);
  }

  private rebuildShapes(): void {
    this.cachedShapes = buildAllSceneShapes(
      this.scene.arena,
      this.scene.objects,
      this.robotConfig.robotHeight
    );
  }

  setRobotConfig(config: DifferentialDriveConfig): void {
    this.robotConfig = { ...config };
    this.rebuildShapes();
  }

  getScene(): SceneJSON {
    return cloneScene(this.scene);
  }

  getInitialSnapshot(): SceneJSON {
    return cloneScene(this.initialSnapshot);
  }

  getArena(): ArenaSpec {
    return { ...this.scene.arena };
  }

  getStart(): StartMarkerSpec {
    return { ...this.scene.start };
  }

  getGoal(): GoalMarkerSpec {
    return { ...this.scene.goal };
  }

  getObjects(): readonly SceneObject[] {
    return this.scene.objects;
  }

  getObjectById(id: string): SceneObject | undefined {
    return this.scene.objects.find((o) => o.id === id);
  }

  getShapes(): readonly CollisionShape[] {
    return this.cachedShapes;
  }

  generateObjectId(): string {
    let id = `obj-${this.nextIdCounter++}`;
    while (this.scene.objects.some((o) => o.id === id)) {
      id = `obj-${this.nextIdCounter++}`;
    }
    return id;
  }

  /**
   * Creates a default object of the requested type placed at a free spot near the arena center.
   */
  createDefaultObject(type: SceneObjectType): SceneObject {
    const id = this.generateObjectId();
    // Try candidate positions near center that don't overlap start
    const candidates: Array<[number, number]> = [
      [0, 0],
      [0, 0.55],
      [0, -0.55],
      [0.6, 0],
      [-0.6, 0.55],
      [0.6, -0.55],
      [0.8, 0.8],
      [-0.8, -0.8],
    ];

    const make = (x: number, y: number): SceneObject => {
      switch (type) {
        case 'cuboid':
          return {
            id,
            type: 'cuboid',
            x,
            y,
            theta: 0,
            ...OBJECT_DEFAULTS.cuboid,
          };
        case 'wall':
          return {
            id,
            type: 'wall',
            x,
            y,
            theta: 0,
            ...OBJECT_DEFAULTS.wall,
          };
        case 'cylinder':
          return {
            id,
            type: 'cylinder',
            x,
            y,
            ...OBJECT_DEFAULTS.cylinder,
          };
        case 'sphere':
          return {
            id,
            type: 'sphere',
            x,
            y,
            ...OBJECT_DEFAULTS.sphere,
          };
      }
    };

    for (const [cx, cy] of candidates) {
      const candidate = make(cx, cy);
      const res = validatePlacement(candidate, this.scene.arena, this.scene.start, this.robotConfig);
      if (res.ok) return res.value;
    }
    return make(0, 0);
  }

  load(scene: SceneJSON, setAsResetSnapshot = true): ValidationResult<SceneJSON> {
    const validated = validateScene(scene);
    if (!validated.ok) return validated;
    this.scene = cloneScene(validated.value);
    if (setAsResetSnapshot) {
      this.initialSnapshot = cloneScene(validated.value);
    }
    this.syncIdCounter();
    this.rebuildShapes();
    return { ok: true, value: this.getScene() };
  }

  restoreInitialSnapshot(): void {
    this.scene = cloneScene(this.initialSnapshot);
    this.rebuildShapes();
  }

  applyEdit(op: SceneEditOp): ValidationResult<SceneJSON> {
    switch (op.kind) {
      case 'loadScene': {
        return this.load(op.scene, true);
      }

      case 'addObject': {
        if (this.scene.objects.length >= ARENA_DEFAULTS.maxObjects) {
          return {
            ok: false,
            reason: `Object limit (${ARENA_DEFAULTS.maxObjects}) reached.`,
          };
        }
        if (this.scene.objects.some((o) => o.id === op.object.id)) {
          return { ok: false, reason: `Duplicate object id "${op.object.id}".` };
        }
        const check = validatePlacement(
          op.object,
          this.scene.arena,
          this.scene.start,
          this.robotConfig
        );
        if (!check.ok) return check;
        this.scene.objects.push(check.value);
        this.rebuildShapes();
        return { ok: true, value: this.getScene() };
      }

      case 'updateObject': {
        const idx = this.scene.objects.findIndex((o) => o.id === op.id);
        if (idx === -1) {
          return { ok: false, reason: `Object "${op.id}" not found.` };
        }
        const merged = { ...this.scene.objects[idx], ...op.patch, id: op.id } as SceneObject;
        const check = validatePlacement(
          merged,
          this.scene.arena,
          this.scene.start,
          this.robotConfig
        );
        if (!check.ok) return check;
        this.scene.objects[idx] = check.value;
        this.rebuildShapes();
        return { ok: true, value: this.getScene() };
      }

      case 'deleteObject': {
        const prevLen = this.scene.objects.length;
        this.scene.objects = this.scene.objects.filter((o) => o.id !== op.id);
        if (this.scene.objects.length === prevLen) {
          return { ok: false, reason: `Object "${op.id}" not found.` };
        }
        this.rebuildShapes();
        return { ok: true, value: this.getScene() };
      }

      case 'clearObjects': {
        this.scene.objects = [];
        this.rebuildShapes();
        return { ok: true, value: this.getScene() };
      }

      case 'setArenaSize': {
        if (!Number.isFinite(op.width) || !Number.isFinite(op.depth)) {
          return { ok: false, reason: 'Arena dimensions must be finite.' };
        }
        const width = clamp(op.width, ARENA_DEFAULTS.minSize, ARENA_DEFAULTS.maxSize);
        const depth = clamp(op.depth, ARENA_DEFAULTS.minSize, ARENA_DEFAULTS.maxSize);
        const newArena: ArenaSpec = { width, depth };

        // Clamp start & goal into the new arena first
        const clampedGoal = clampGoalMarker(this.scene.goal, newArena);
        if (!clampedGoal.ok) return clampedGoal;

        const robotRadius = Math.hypot(
          this.robotConfig.collisionLength * 0.5,
          this.robotConfig.collisionWidth * 0.5
        );
        const limitX = Math.max(0, width * 0.5 - ARENA_DEFAULTS.insetMargin - robotRadius);
        const limitY = Math.max(0, depth * 0.5 - ARENA_DEFAULTS.insetMargin - robotRadius);
        const clampedStart: StartMarkerSpec = {
          x: clamp(this.scene.start.x, -limitX, limitX),
          y: clamp(this.scene.start.y, -limitY, limitY),
          theta: this.scene.start.theta,
        };

        // Clamp existing objects inside the resized arena; drop any that no longer fit
        const keptObjects: SceneObject[] = [];
        for (const obj of this.scene.objects) {
          const check = validatePlacement(obj, newArena, clampedStart, this.robotConfig);
          if (check.ok) keptObjects.push(check.value);
        }

        this.scene.arena = newArena;
        this.scene.start = clampedStart;
        this.scene.goal = clampedGoal.value;
        this.scene.objects = keptObjects;
        this.rebuildShapes();
        return { ok: true, value: this.getScene() };
      }

      case 'setStart': {
        const res = validateStartMarker(
          op.start,
          this.scene.arena,
          this.scene.objects,
          this.robotConfig
        );
        if (!res.ok) return res;
        this.scene.start = res.value;
        return { ok: true, value: this.getScene() };
      }

      case 'setGoal': {
        const res = clampGoalMarker(op.goal, this.scene.arena);
        if (!res.ok) return res;
        this.scene.goal = res.value;
        return { ok: true, value: this.getScene() };
      }
    }
  }
}
