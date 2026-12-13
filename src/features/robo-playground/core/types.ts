import type { Vec2 } from './math/vec2';
import type { DifferentialDriveConfig } from '../config/defaults';

export type SimStatus = 'IDLE' | 'RUNNING' | 'PAUSED';
export type CollisionMode = 'slide' | 'stop';

export interface Pose {
  x: number;
  y: number;
  theta: number;
}

export interface WheelState {
  omegaL: number; // rad/s
  omegaR: number; // rad/s
  phiL: number;   // accumulated rotation (rad)
  phiR: number;   // accumulated rotation (rad)
}

export interface BodyVelocity {
  v: number; // linear velocity (m/s)
  w: number; // angular velocity (rad/s, +CCW)
}

export interface WheelTargets {
  omegaL: number;
  omegaR: number;
}

export interface ContactInfo {
  objectId: string;
  normal: Vec2;
  depth: number;
}

export type SensorStatus = 'OK' | 'OUT_OF_RANGE' | 'TOO_CLOSE' | 'DISABLED';

export interface SensorReading {
  sensorId: string;
  simTime: number;
  status: SensorStatus;
  distanceM: number | null; // null unless status === 'OK'
  hitObjectId: string | null;
  hitPoint: Vec2 | null;
  origin: Vec2;
  heading: number;
  isSimulated: true;
}

export interface SimSnapshot {
  tick: number;
  simTime: number;
  status: SimStatus;
  estop: boolean;
  prevPose: Pose;
  pose: Pose;
  wheels: WheelState;
  velocity: BodyVelocity;
  sensors: Record<string, SensorReading>;
  contacts: ContactInfo[];
  collisionCount: number;
  pathLengthM: number;
  robotConfig: DifferentialDriveConfig;
}

export interface DriveInput {
  forward: -1 | 0 | 1;
  turn: -1 | 0 | 1;
}

export interface ObjectiveStatus {
  kind: string;
  label: string;
  done: boolean;
  failed: boolean;
  progress: number; // 0..1
  message?: string;
}

export interface MissionStateSnapshot {
  missionId: string | null;
  status: 'none' | 'active' | 'completed' | 'failed';
  objectives: ObjectiveStatus[];
  failReason: string | null;
  metrics: {
    simTime: number;
    collisionCount: number;
    pathLengthM: number;
  };
}
