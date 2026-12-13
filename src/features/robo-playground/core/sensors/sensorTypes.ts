import type { NamedMountPoint } from '../../config/defaults';
import type { CollisionShape } from '../collision/shapes';
import type { PRNG } from '../math/prng';
import type { Pose, SensorReading } from '../types';

export type MountPresetId = NamedMountPoint['id'] | 'custom';

export interface SensorMountConfig {
  preset: MountPresetId;
  x: number;   // local sim +x forward (m)
  y: number;   // local sim +y left (m)
  z: number;   // height from ground (m)
  yaw: number; // radians, CCW relative to chassis forward
}

export interface UltrasonicSensorConfig {
  id: string;
  type: 'ultrasonic';
  enabled: boolean;
  showBeam: boolean;
  maxRange: number;        // m
  minRange: number;        // m
  beamHalfAngleDeg: number; // degrees
  rayCount: number;        // odd integer (default 9)
  sampleHz: number;        // Hz
  noiseSigmaMm: number;    // 0 = noise off
  mount: SensorMountConfig;
}

export interface UltrasonicConfigPatch {
  enabled?: boolean;
  showBeam?: boolean;
  maxRange?: number;
  minRange?: number;
  beamHalfAngleDeg?: number;
  sampleHz?: number;
  noiseSigmaMm?: number;
  mount?: Partial<SensorMountConfig>;
}

export interface SensorContext {
  robotPose: Pose;
  simTime: number;
  tick: number;
  dt: number;
  shapes: readonly CollisionShape[];
  rng: PRNG;
}

export interface Sensor {
  readonly id: string;
  readonly type: string;
  getConfig(): UltrasonicSensorConfig;
  updateConfig(patch: UltrasonicConfigPatch): void;
  update(ctx: SensorContext): SensorReading;
  sampleImmediate(ctx: SensorContext): SensorReading;
  getLastReading(): SensorReading | null;
  reset(): void;
}
