import type { GoalMarkerSpec } from '../scene/sceneSchema';
import type { MissionStateSnapshot, ObjectiveStatus, SimSnapshot } from '../types';
import {
  createObjectiveMemory,
  evaluateObjective,
  type MissionDefinition,
  type ObjectiveMemory,
} from './objectives';
import { MISSION_01_FIRST_MOVEMENT } from './definitions/mission01_firstMovement';
import { MISSION_02_OBSTACLE_NAVIGATION } from './definitions/mission02_obstacleNavigation';
import { MISSION_03_SENSOR_EXPLORATION } from './definitions/mission03_sensorExploration';
import { MISSION_04_AUTONOMOUS_NAVIGATION } from './definitions/mission04_autonomousNavigation';

export const ALL_MISSIONS: readonly MissionDefinition[] = [
  MISSION_01_FIRST_MOVEMENT,
  MISSION_02_OBSTACLE_NAVIGATION,
  MISSION_03_SENSOR_EXPLORATION,
  MISSION_04_AUTONOMOUS_NAVIGATION,
] as const;

export interface MissionTickOutcome {
  snapshot: MissionStateSnapshot;
  justCompleted: boolean;
  justFailed: boolean;
  failReason: string | null;
}

/**
 * Pure simulation-state mission runner (Section 14.2).
 * Deliberately exposes NO external method to mark a mission complete.
 * Completion is decided solely inside onTick() from simulation state.
 */
export class MissionRunner {
  private mission: MissionDefinition | null = null;
  private memories: ObjectiveMemory[] = [];
  private status: MissionStateSnapshot['status'] = 'none';
  private failReason: string | null = null;
  private lastObjectives: ObjectiveStatus[] = [];
  private lastMetrics = { simTime: 0, collisionCount: 0, pathLengthM: 0 };

  loadMission(mission: MissionDefinition | null): void {
    this.mission = mission;
    this.reset();
  }

  getMission(): MissionDefinition | null {
    return this.mission;
  }

  reset(): void {
    if (!this.mission) {
      this.memories = [];
      this.status = 'none';
      this.failReason = null;
      this.lastObjectives = [];
      this.lastMetrics = { simTime: 0, collisionCount: 0, pathLengthM: 0 };
      return;
    }

    this.memories = this.mission.objectives.map(() => createObjectiveMemory());
    this.status = 'active';
    this.failReason = null;
    this.lastMetrics = { simTime: 0, collisionCount: 0, pathLengthM: 0 };
    this.lastObjectives = this.mission.objectives.map((spec) => ({
      kind: spec.kind,
      label:
        spec.kind === 'reachGoal'
          ? `Reach goal & hold ${spec.dwellSec.toFixed(1)} s`
          : spec.kind === 'noCollisions'
            ? spec.max === 0
              ? 'Zero collisions'
              : `Max ${spec.max} collisions`
            : spec.kind === 'timeLimit'
              ? `Finish within ${spec.sec} s`
              : `Verify ${spec.targets.length} sensor readings`,
      done: false,
      failed: false,
      progress: 0,
    }));
  }

  getSnapshot(): MissionStateSnapshot {
    return {
      missionId: this.mission?.id ?? null,
      status: this.status,
      objectives: this.lastObjectives.map((o) => ({ ...o })),
      failReason: this.failReason,
      metrics: { ...this.lastMetrics },
    };
  }

  onTick(snap: SimSnapshot, goal: GoalMarkerSpec, dt: number): MissionTickOutcome {
    if (!this.mission || this.status !== 'active') {
      return {
        snapshot: this.getSnapshot(),
        justCompleted: false,
        justFailed: false,
        failReason: this.failReason,
      };
    }

    this.lastMetrics = {
      simTime: snap.simTime,
      collisionCount: snap.collisionCount,
      pathLengthM: snap.pathLengthM,
    };

    const statuses: ObjectiveStatus[] = [];
    let allDone = true;
    let anyFailed = false;
    let failureMsg: string | null = null;

    for (let i = 0; i < this.mission.objectives.length; i++) {
      const spec = this.mission.objectives[i];
      const mem = this.memories[i];
      const res = evaluateObjective(spec, snap, goal, dt, mem);
      statuses.push({
        kind: spec.kind,
        label: res.label,
        done: res.done,
        failed: res.failed,
        progress: res.progress,
        message: res.message,
      });
      if (res.failed) {
        anyFailed = true;
        failureMsg = failureMsg ?? res.message ?? 'Mission constraint violated.';
      }
      if (!res.done) {
        allDone = false;
      }
    }

    this.lastObjectives = statuses;

    if (anyFailed) {
      this.status = 'failed';
      this.failReason = failureMsg;
      return {
        snapshot: this.getSnapshot(),
        justCompleted: false,
        justFailed: true,
        failReason: failureMsg,
      };
    }

    if (allDone && this.mission.objectives.length > 0) {
      this.status = 'completed';
      return {
        snapshot: this.getSnapshot(),
        justCompleted: true,
        justFailed: false,
        failReason: null,
      };
    }

    return {
      snapshot: this.getSnapshot(),
      justCompleted: false,
      justFailed: false,
      failReason: null,
    };
  }
}
