import type { DifferentialDriveConfig } from '../config/defaults';
import type { CollisionMode, DriveInput } from './types';
import type { SceneEditOp } from './scene/SceneModel';
import type { UltrasonicConfigPatch } from './sensors/sensorTypes';

export type EngineCommand =
  | { type: 'DRIVE_INPUT'; input: DriveInput }
  | { type: 'SET_SPEED_SCALE'; value: number }
  | { type: 'STOP' }
  | { type: 'ESTOP'; engage: boolean }
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'SET_COLLISION_MODE'; mode: CollisionMode }
  | { type: 'SET_ROBOT_CONFIG'; patch: Partial<DifferentialDriveConfig> }
  | { type: 'SET_SENSOR_CONFIG'; id: string; patch: UltrasonicConfigPatch }
  | { type: 'SCENE_EDIT'; op: SceneEditOp };

export interface QueuedCommand {
  command: EngineCommand;
  targetTick?: number;
}

/**
 * Deterministic FIFO command queue drained at the beginning of each simulation tick.
 */
export class CommandQueue {
  private queue: QueuedCommand[] = [];

  enqueue(command: EngineCommand, targetTick?: number): void {
    this.queue.push({ command, targetTick });
  }

  drain(currentTick: number): EngineCommand[] {
    if (this.queue.length === 0) return [];
    const ready: EngineCommand[] = [];
    const deferred: QueuedCommand[] = [];

    for (const item of this.queue) {
      if (item.targetTick === undefined || item.targetTick <= currentTick) {
        ready.push(item.command);
      } else {
        deferred.push(item);
      }
    }

    this.queue = deferred;
    return ready;
  }

  clear(): void {
    this.queue = [];
  }

  get size(): number {
    return this.queue.length;
  }
}
