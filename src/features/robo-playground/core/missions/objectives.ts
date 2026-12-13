import type { GoalMarkerSpec, SceneJSON } from '../scene/sceneSchema';
import type { CollisionMode, SimSnapshot } from '../types';

export type ObjectiveSpec =
  | { kind: 'reachGoal'; radius: number; dwellSec: number }
  | { kind: 'noCollisions'; max: number }
  | { kind: 'timeLimit'; sec: number }
  | { kind: 'readDistances'; targets: { objectId: string; toleranceM: number }[] };

export interface MissionDefinition {
  id: string;
  order: number;
  title: string;
  briefMarkdown: string;
  status: 'playable' | 'defined' | 'locked';
  scene: SceneJSON;
  constraints: {
    editable: boolean;
    collisionMode: CollisionMode;
    timeLimitSec?: number;
  };
  objectives: ObjectiveSpec[];
  hints: string[];
}

export interface ObjectiveMemory {
  dwellAccumSec: number;
  verifiedTargets: Set<string>;
}

export interface ObjectiveEvalOutput {
  done: boolean;
  failed: boolean;
  progress: number; // 0..1
  label: string;
  message?: string;
}

export function createObjectiveMemory(): ObjectiveMemory {
  return {
    dwellAccumSec: 0,
    verifiedTargets: new Set<string>(),
  };
}

/**
 * Pure objective evaluator computed strictly from simulation snapshot + memory (Section 14.1).
 */
export function evaluateObjective(
  spec: ObjectiveSpec,
  snap: SimSnapshot,
  goal: GoalMarkerSpec,
  dt: number,
  mem: ObjectiveMemory
): ObjectiveEvalOutput {
  switch (spec.kind) {
    case 'reachGoal': {
      const dist = Math.hypot(snap.pose.x - goal.x, snap.pose.y - goal.y);
      const effectiveRadius = spec.radius > 0 ? spec.radius : goal.radius;
      const inside = dist <= effectiveRadius;
      if (inside) {
        mem.dwellAccumSec += dt;
      } else {
        mem.dwellAccumSec = 0;
      }
      const done = mem.dwellAccumSec >= spec.dwellSec;
      const progress =
        spec.dwellSec > 0
          ? Math.min(1, mem.dwellAccumSec / spec.dwellSec)
          : inside
            ? 1
            : 0;
      return {
        done,
        failed: false,
        progress,
        label: `Reach goal & hold ${spec.dwellSec.toFixed(1)} s`,
        message: done
          ? 'Goal reached!'
          : inside
            ? `Holding in goal: ${mem.dwellAccumSec.toFixed(2)} / ${spec.dwellSec.toFixed(1)} s`
            : `${dist.toFixed(2)} m from goal`,
      };
    }

    case 'noCollisions': {
      const exceeded = snap.collisionCount > spec.max;
      return {
        done: !exceeded,
        failed: exceeded,
        progress: exceeded ? 0 : 1,
        label: spec.max === 0 ? 'Zero collisions' : `Max ${spec.max} collisions`,
        message: exceeded
          ? `Collision limit exceeded (${snap.collisionCount}/${spec.max})`
          : `Collisions: ${snap.collisionCount} / ${spec.max}`,
      };
    }

    case 'timeLimit': {
      const exceeded = snap.simTime > spec.sec;
      return {
        done: !exceeded,
        failed: exceeded,
        progress: Math.max(0, 1 - snap.simTime / spec.sec),
        label: `Finish within ${spec.sec} s`,
        message: exceeded
          ? `Time limit of ${spec.sec} s exceeded`
          : `${Math.max(0, spec.sec - snap.simTime).toFixed(1)} s remaining`,
      };
    }

    case 'readDistances': {
      const total = Math.max(1, spec.targets.length);
      const count = mem.verifiedTargets.size;
      const done = count >= spec.targets.length;
      return {
        done,
        failed: false,
        progress: Math.min(1, count / total),
        label: `Verify ${spec.targets.length} sensor readings`,
        message: `${count} / ${spec.targets.length} verified`,
      };
    }
  }
}
