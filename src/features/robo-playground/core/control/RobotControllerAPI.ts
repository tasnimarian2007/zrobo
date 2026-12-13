import type { DifferentialDriveConfig } from '../../config/defaults';
import type { BodyVelocity, SensorReading, WheelTargets } from '../types';

/**
 * Controller abstraction (Section 13.2).
 * The engine queries exactly one RobotController per tick for wheel targets.
 */
export interface ControllerInput {
  simTime: number;
  dt: number;
  sensors: Readonly<Record<string, SensorReading>>;
  velocity: BodyVelocity;
  estop: boolean;
  robotConfig: Readonly<DifferentialDriveConfig>;
}

export interface RobotController {
  readonly id: string;
  update(input: ControllerInput): WheelTargets;
  reset(): void;
}

/**
 * Future student-facing programming API (Section 13.3 — types only in v1).
 * Not executed in v1; reserved for sandboxed Worker/AST programming modes.
 */
export interface RobotAPI {
  moveForward(speed?: number): void;
  moveBackward(speed?: number): void;
  rotateLeft(speed?: number): void;
  rotateRight(speed?: number): void;
  stop(): void;
  readUltrasonicSensor(id?: string): SensorReading;
  getDistance(id?: string): number | null;
}
