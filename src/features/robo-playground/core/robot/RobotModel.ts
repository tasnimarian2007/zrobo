import type { DifferentialDriveConfig } from '../../config/defaults';
import type { BodyVelocity, Pose, WheelState, WheelTargets } from '../types';

/**
 * Extension point for future robot morphologies (4-wheel, Ackermann, etc.).
 */
export interface RobotModel {
  readonly type: string;
  getPose(): Pose;
  setPose(pose: Pose): void;
  getWheels(): WheelState;
  getVelocity(): BodyVelocity;
  getConfig(): DifferentialDriveConfig;
  updateConfig(patch: Partial<DifferentialDriveConfig>): void;
  step(targets: WheelTargets, dt: number, estop: boolean): Pose;
  haltImmediate(): void;
  reset(startPose: Pose): void;
}
