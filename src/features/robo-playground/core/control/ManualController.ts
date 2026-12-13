import { MANUAL_CONTROL_DEFAULTS } from '../../config/defaults';
import { clamp } from '../math/vec2';
import {
  clampWheelSpeedsPreservingRatio,
  inverseKinematics,
} from '../robot/kinematics';
import type { DriveInput, WheelTargets } from '../types';
import type { ControllerInput, RobotController } from './RobotControllerAPI';

export class ManualController implements RobotController {
  readonly id = 'manual';
  private input: DriveInput = { forward: 0, turn: 0 };
  private speedScale: number = MANUAL_CONTROL_DEFAULTS.defaultSpeedScale;

  setInput(input: DriveInput): void {
    this.input = {
      forward: input.forward,
      turn: input.turn,
    };
  }

  getInput(): DriveInput {
    return { ...this.input };
  }

  setSpeedScale(scale: number): void {
    if (!Number.isFinite(scale)) return;
    this.speedScale = clamp(
      scale,
      MANUAL_CONTROL_DEFAULTS.minSpeedScale,
      MANUAL_CONTROL_DEFAULTS.maxSpeedScale
    );
  }

  getSpeedScale(): number {
    return this.speedScale;
  }

  clearInput(): void {
    this.input = { forward: 0, turn: 0 };
  }

  update(ctx: ControllerInput): WheelTargets {
    if (ctx.estop) {
      return { omegaL: 0, omegaR: 0 };
    }
    if (this.input.forward === 0 && this.input.turn === 0) {
      return { omegaL: 0, omegaR: 0 };
    }

    const { wheelRadius, trackWidth, maxWheelOmega } = ctx.robotConfig;
    const vmax = this.speedScale * wheelRadius * maxWheelOmega;
    const wmax = vmax / trackWidth;

    const vTarget = this.input.forward * vmax;
    const wTarget = this.input.turn * wmax;

    const rawTargets = inverseKinematics(vTarget, wTarget, wheelRadius, trackWidth);
    return clampWheelSpeedsPreservingRatio(rawTargets, maxWheelOmega);
  }

  reset(): void {
    this.input = { forward: 0, turn: 0 };
  }
}
