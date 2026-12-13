import { wrapPi } from '../math/angles';
import type { BodyVelocity, Pose, WheelTargets } from '../types';

/**
 * Forward differential-drive kinematics: wheel angular speeds (rad/s) → body velocity (m/s, rad/s).
 * Positive angular velocity w is counter-clockwise (turn left).
 */
export function forwardKinematics(
  omegaL: number,
  omegaR: number,
  wheelRadius: number,
  trackWidth: number
): BodyVelocity {
  const vL = wheelRadius * omegaL;
  const vR = wheelRadius * omegaR;
  return {
    v: (vR + vL) * 0.5,
    w: (vR - vL) / trackWidth,
  };
}

/**
 * Inverse differential-drive kinematics: body velocity (m/s, rad/s) → wheel angular speeds (rad/s).
 */
export function inverseKinematics(
  v: number,
  w: number,
  wheelRadius: number,
  trackWidth: number
): WheelTargets {
  const halfTrack = trackWidth * 0.5;
  const vR = v + w * halfTrack;
  const vL = v - w * halfTrack;
  return {
    omegaL: vL / wheelRadius,
    omegaR: vR / wheelRadius,
  };
}

/**
 * Clamps wheel angular speeds to [-maxWheelOmega, +maxWheelOmega] while preserving
 * the ratio omegaL / omegaR so turning arc radius is preserved when both forward and turn are active.
 */
export function clampWheelSpeedsPreservingRatio(
  targets: WheelTargets,
  maxWheelOmega: number
): WheelTargets {
  const maxAbs = Math.max(Math.abs(targets.omegaL), Math.abs(targets.omegaR));
  if (maxAbs <= maxWheelOmega || maxAbs === 0) {
    return { omegaL: targets.omegaL, omegaR: targets.omegaR };
  }
  const factor = maxWheelOmega / maxAbs;
  return {
    omegaL: targets.omegaL * factor,
    omegaR: targets.omegaR * factor,
  };
}

/**
 * Exact pose integration over a fixed timestep dt for constant (v, w).
 * Uses exact circular-arc formula for |w| >= 1e-6 and straight-line limit for |w| < 1e-6.
 */
export function integratePose(pose: Pose, v: number, w: number, dt: number): Pose {
  if (Math.abs(w) < 1e-6) {
    const midTheta = pose.theta + 0.5 * w * dt;
    return {
      x: pose.x + v * Math.cos(midTheta) * dt,
      y: pose.y + v * Math.sin(midTheta) * dt,
      theta: wrapPi(pose.theta + w * dt),
    };
  }
  const thetaNext = pose.theta + w * dt;
  const rArc = v / w;
  return {
    x: pose.x + rArc * (Math.sin(thetaNext) - Math.sin(pose.theta)),
    y: pose.y - rArc * (Math.cos(thetaNext) - Math.cos(pose.theta)),
    theta: wrapPi(thetaNext),
  };
}
