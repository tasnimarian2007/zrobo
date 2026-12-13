import {
  DEFAULT_ROBOT_CONFIG,
  ROBOT_CONFIG_BOUNDS,
  type DifferentialDriveConfig,
} from '../../config/defaults';
import { clamp } from '../math/vec2';
import { wrapPi } from '../math/angles';
import type { BodyVelocity, Pose, WheelState, WheelTargets } from '../types';
import {
  clampWheelSpeedsPreservingRatio,
  forwardKinematics,
  integratePose,
} from './kinematics';
import { slewWheelSpeed } from './motorModel';
import type { RobotModel } from './RobotModel';

export class DifferentialDriveRobot implements RobotModel {
  readonly type = 'differential-drive';
  private config: DifferentialDriveConfig;
  private pose: Pose;
  private wheels: WheelState;
  private velocity: BodyVelocity;

  constructor(startPose: Pose, config?: Partial<DifferentialDriveConfig>) {
    this.config = { ...DEFAULT_ROBOT_CONFIG, ...config };
    this.pose = { x: startPose.x, y: startPose.y, theta: wrapPi(startPose.theta) };
    this.wheels = { omegaL: 0, omegaR: 0, phiL: 0, phiR: 0 };
    this.velocity = { v: 0, w: 0 };
  }

  getPose(): Pose {
    return { ...this.pose };
  }

  setPose(pose: Pose): void {
    this.pose = { x: pose.x, y: pose.y, theta: wrapPi(pose.theta) };
  }

  getWheels(): WheelState {
    return { ...this.wheels };
  }

  getVelocity(): BodyVelocity {
    return { ...this.velocity };
  }

  getConfig(): DifferentialDriveConfig {
    return { ...this.config };
  }

  updateConfig(patch: Partial<DifferentialDriveConfig>): void {
    if (patch.wheelRadius !== undefined && Number.isFinite(patch.wheelRadius)) {
      this.config.wheelRadius = clamp(
        patch.wheelRadius,
        ROBOT_CONFIG_BOUNDS.wheelRadius.min,
        ROBOT_CONFIG_BOUNDS.wheelRadius.max
      );
    }
    if (patch.trackWidth !== undefined && Number.isFinite(patch.trackWidth)) {
      this.config.trackWidth = clamp(
        patch.trackWidth,
        ROBOT_CONFIG_BOUNDS.trackWidth.min,
        ROBOT_CONFIG_BOUNDS.trackWidth.max
      );
      // Keep collision width covering track width + wheel width (~0.02m)
      this.config.collisionWidth = Math.max(this.config.chassisWidth, this.config.trackWidth + 0.02);
    }
    if (patch.maxWheelOmega !== undefined && Number.isFinite(patch.maxWheelOmega)) {
      this.config.maxWheelOmega = clamp(
        patch.maxWheelOmega,
        ROBOT_CONFIG_BOUNDS.maxWheelOmega.min,
        ROBOT_CONFIG_BOUNDS.maxWheelOmega.max
      );
    }
    if (patch.maxWheelAlpha !== undefined && Number.isFinite(patch.maxWheelAlpha)) {
      this.config.maxWheelAlpha = clamp(
        patch.maxWheelAlpha,
        ROBOT_CONFIG_BOUNDS.maxWheelAlpha.min,
        ROBOT_CONFIG_BOUNDS.maxWheelAlpha.max
      );
    }
    // Recompute instantaneous body velocity from current wheel speeds and updated geometry
    this.velocity = forwardKinematics(
      this.wheels.omegaL,
      this.wheels.omegaR,
      this.config.wheelRadius,
      this.config.trackWidth
    );
  }

  step(targets: WheelTargets, dt: number, estop: boolean): Pose {
    if (estop) {
      this.wheels.omegaL = 0;
      this.wheels.omegaR = 0;
      this.velocity = { v: 0, w: 0 };
      return this.getPose();
    }

    const clamped = clampWheelSpeedsPreservingRatio(targets, this.config.maxWheelOmega);
    this.wheels.omegaL = slewWheelSpeed(
      this.wheels.omegaL,
      clamped.omegaL,
      this.config.maxWheelAlpha,
      dt
    );
    this.wheels.omegaR = slewWheelSpeed(
      this.wheels.omegaR,
      clamped.omegaR,
      this.config.maxWheelAlpha,
      dt
    );

    this.wheels.phiL += this.wheels.omegaL * dt;
    this.wheels.phiR += this.wheels.omegaR * dt;

    this.velocity = forwardKinematics(
      this.wheels.omegaL,
      this.wheels.omegaR,
      this.config.wheelRadius,
      this.config.trackWidth
    );

    const nextPose = integratePose(this.pose, this.velocity.v, this.velocity.w, dt);
    this.pose = nextPose;
    return this.getPose();
  }

  haltImmediate(): void {
    this.wheels.omegaL = 0;
    this.wheels.omegaR = 0;
    this.velocity = { v: 0, w: 0 };
  }

  reset(startPose: Pose): void {
    this.pose = { x: startPose.x, y: startPose.y, theta: wrapPi(startPose.theta) };
    this.wheels = { omegaL: 0, omegaR: 0, phiL: 0, phiR: 0 };
    this.velocity = { v: 0, w: 0 };
  }
}
