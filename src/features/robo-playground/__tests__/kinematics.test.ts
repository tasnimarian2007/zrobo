import { describe, expect, it } from 'vitest';
import { DEFAULT_ROBOT_CONFIG, SIM_DT } from '../config/defaults';
import { wrapPi } from '../core/math/angles';
import {
  clampWheelSpeedsPreservingRatio,
  forwardKinematics,
  integratePose,
  inverseKinematics,
} from '../core/robot/kinematics';
import { slewWheelSpeed } from '../core/robot/motorModel';
import { DifferentialDriveRobot } from '../core/robot/DifferentialDriveRobot';

describe('Differential-drive kinematics (Section 9.6 & 16.2)', () => {
  const r = DEFAULT_ROBOT_CONFIG.wheelRadius; // 0.033
  const L = DEFAULT_ROBOT_CONFIG.trackWidth; // 0.16

  it('oracle 1: straight line motion', () => {
    const { v, w } = forwardKinematics(10, 10, r, L);
    expect(v).toBeCloseTo(0.33, 12);
    expect(w).toBeCloseTo(0, 12);

    const end = integratePose({ x: 0, y: 0, theta: 0 }, v, w, 2.0);
    expect(end.x).toBeCloseTo(0.66, 9);
    expect(end.y).toBeCloseTo(0, 9);
    expect(end.theta).toBeCloseTo(0, 9);
  });

  it('oracle 2: spin in place', () => {
    const omegaR = 0.2 / r;
    const omegaL = -0.2 / r;
    const { v, w } = forwardKinematics(omegaL, omegaR, r, L);
    expect(v).toBeCloseTo(0, 12);
    expect(w).toBeCloseTo(2.5, 12);

    const t = Math.PI / 5;
    const end = integratePose({ x: 0, y: 0, theta: 0 }, v, w, t);
    expect(end.x).toBeCloseTo(0, 9);
    expect(end.y).toBeCloseTo(0, 9);
    expect(end.theta).toBeCloseTo(Math.PI / 2, 9);
  });

  it('oracle 3: quarter-circle arc', () => {
    const end = integratePose({ x: 0, y: 0, theta: 0 }, 0.3, 1.0, Math.PI / 2);
    expect(end.x).toBeCloseTo(0.3, 9);
    expect(end.y).toBeCloseTo(0.3, 9);
    expect(end.theta).toBeCloseTo(Math.PI / 2, 9);
  });

  it('oracle 4: one wheel only', () => {
    const { v, w } = forwardKinematics(0, 0.2 / r, r, L);
    expect(v).toBeCloseTo(0.1, 12);
    expect(w).toBeCloseTo(1.25, 12);
  });

  it('round-trips forward(inverse(v, w)) within 1e-12 across a grid', () => {
    for (const v of [-0.5, -0.2, 0, 0.15, 0.49]) {
      for (const w of [-3.0, -1.2, 0, 0.8, 2.5]) {
        const wheels = inverseKinematics(v, w, r, L);
        const back = forwardKinematics(wheels.omegaL, wheels.omegaR, r, L);
        expect(back.v).toBeCloseTo(v, 12);
        expect(back.w).toBeCloseTo(w, 12);
      }
    }
  });

  it('wrapPi stays strictly within (-π, π]', () => {
    expect(wrapPi(Math.PI)).toBeCloseTo(Math.PI, 12);
    expect(wrapPi(-Math.PI)).toBeCloseTo(Math.PI, 12);
    expect(wrapPi(3 * Math.PI)).toBeCloseTo(Math.PI, 12);
    expect(wrapPi(-3 * Math.PI / 2)).toBeCloseTo(Math.PI / 2, 12);
    for (let deg = -720; deg <= 720; deg += 17) {
      const wrapped = wrapPi((deg * Math.PI) / 180);
      expect(wrapped).toBeGreaterThan(-Math.PI);
      expect(wrapped).toBeLessThanOrEqual(Math.PI);
    }
  });

  it('arc and straight formulas agree continuously near |w| = 1e-6', () => {
    const p0 = { x: 0.2, y: -0.3, theta: 0.5 };
    const below = integratePose(p0, 0.4, 0.99e-6, 0.1);
    const above = integratePose(p0, 0.4, 1.01e-6, 0.1);
    expect(Math.abs(below.x - above.x)).toBeLessThan(1e-9);
    expect(Math.abs(below.y - above.y)).toBeLessThan(1e-9);
    expect(Math.abs(below.theta - above.theta)).toBeLessThan(1e-7);
  });

  it('wheel clamping preserves turning ratio', () => {
    const clamped = clampWheelSpeedsPreservingRatio({ omegaL: 10, omegaR: 20 }, 15);
    expect(clamped.omegaR).toBeCloseTo(15, 12);
    expect(clamped.omegaL).toBeCloseTo(7.5, 12);
    expect(clamped.omegaL / clamped.omegaR).toBeCloseTo(0.5, 12);
  });

  it('motor slew decelerates monotonically to 0 without reversing and syncs wheel angle φ', () => {
    const robot = new DifferentialDriveRobot({ x: 0, y: 0, theta: 0 });
    // Spin up for 60 ticks
    for (let i = 0; i < 60; i++) {
      robot.step({ omegaL: 10, omegaR: 10 }, SIM_DT, false);
    }
    expect(robot.getWheels().omegaL).toBeCloseTo(10, 6);

    // Command stop and verify monotonic deceleration without sign reversal
    let prevOmega = robot.getWheels().omegaL;
    for (let i = 0; i < 60; i++) {
      robot.step({ omegaL: 0, omegaR: 0 }, SIM_DT, false);
      const cur = robot.getWheels().omegaL;
      expect(cur).toBeLessThanOrEqual(prevOmega + 1e-12);
      expect(cur).toBeGreaterThanOrEqual(0);
      prevOmega = cur;
    }
    expect(robot.getWheels().omegaL).toBe(0);
    expect(robot.getWheels().phiL).toBeGreaterThan(0);
    // Displacement equals r * phi for straight driving
    expect(robot.getPose().x).toBeCloseTo(r * robot.getWheels().phiL, 9);
  });

  it('slewWheelSpeed respects maxAlpha * dt', () => {
    expect(slewWheelSpeed(0, 10, 40, 0.1)).toBeCloseTo(4, 12);
    expect(slewWheelSpeed(10, 0, 40, 0.1)).toBeCloseTo(6, 12);
  });
});
