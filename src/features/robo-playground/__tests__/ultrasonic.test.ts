import { describe, expect, it } from 'vitest';
import { SIM_DT } from '../config/defaults';
import {
  computeCircleAABB,
  computeOBBAABB,
  sphereSliceRadiusAtHeight,
  type CircleShape,
  type OBBShape,
} from '../core/collision/shapes';
import { degToRad } from '../core/math/angles';
import { createPRNG } from '../core/math/prng';
import { UltrasonicSensor } from '../core/sensors/UltrasonicSensor';

describe('Ultrasonic sensor accuracy (Section 11 & 16.4)', () => {
  const makeWall = (id: string, cx: number, cy: number, hx: number, hy: number, h = 0.3): OBBShape => ({
    kind: 'obb',
    id,
    cx,
    cy,
    hx,
    hy,
    theta: 0,
    height: h,
    aabb: computeOBBAABB(cx, cy, hx, hy, 0),
  });

  it('perpendicular wall 1.000 m from origin reads 1.000 ± 1e-9 and does not touch PRNG', () => {
    const rng = createPRNG(42);
    const sensor = new UltrasonicSensor({
      id: 'us1',
      beamHalfAngleDeg: 7.5,
      mount: { preset: 'custom', x: 0, y: 0, z: 0.05, yaw: 0 },
    });
    // Wall left face at x = 1.0 (cx = 1.05, hx = 0.05)
    const wall = makeWall('w1', 1.05, 0, 0.05, 1.0);
    const reading = sensor.sampleImmediate({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 0,
      tick: 0,
      dt: SIM_DT,
      shapes: [wall],
      rng,
    });
    expect(reading.status).toBe('OK');
    expect(reading.distanceM).toBeCloseTo(1.0, 9);
    expect(reading.hitObjectId).toBe('w1');
    expect(rng.getCallCount()).toBe(0);
  });

  it('robot at (0,0,0) with front-center mount (0.10, 0) and wall face at x=1.0 reads 0.900 m', () => {
    const rng = createPRNG(1);
    const sensor = new UltrasonicSensor({ id: 'us1' });
    const wall = makeWall('w1', 1.05, 0, 0.05, 1.0);
    const reading = sensor.sampleImmediate({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 0,
      tick: 0,
      dt: SIM_DT,
      shapes: [wall],
      rng,
    });
    expect(reading.status).toBe('OK');
    expect(reading.distanceM).toBeCloseTo(0.9, 9);
  });

  it('cylinder r=0.15 at center 1.0 on axis reads 0.850 m', () => {
    const rng = createPRNG(1);
    const sensor = new UltrasonicSensor({
      id: 'us1',
      mount: { preset: 'custom', x: 0, y: 0, z: 0.05, yaw: 0 },
    });
    const cyl: CircleShape = {
      kind: 'circle',
      id: 'c1',
      cx: 1.0,
      cy: 0.0,
      r: 0.15,
      height: 0.3,
      aabb: computeCircleAABB(1.0, 0.0, 0.15),
    };
    const reading = sensor.sampleImmediate({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 0,
      tick: 0,
      dt: SIM_DT,
      shapes: [cyl],
      rng,
    });
    expect(reading.status).toBe('OK');
    expect(reading.distanceM).toBeCloseTo(0.85, 9);
  });

  it('sphere height gating: slices accurately below, at, and misses above 2R', () => {
    const rng = createPRNG(1);
    const R = 0.04; // 2R = 0.08 m
    const sphere: CircleShape = {
      kind: 'circle',
      id: 's1',
      cx: 1.0,
      cy: 0,
      r: R,
      height: 2 * R,
      isSphere: true,
      sphereRadius: R,
      aabb: computeCircleAABB(1.0, 0, R),
    };

    // At z = 0.04 (= R): full radius slice -> 1.0 - 0.04 = 0.96
    const sensorMid = new UltrasonicSensor({
      mount: { preset: 'custom', x: 0, y: 0, z: 0.04, yaw: 0 },
    });
    const rMid = sensorMid.sampleImmediate({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 0,
      tick: 0,
      dt: SIM_DT,
      shapes: [sphere],
      rng,
    });
    expect(rMid.status).toBe('OK');
    expect(rMid.distanceM).toBeCloseTo(1.0 - sphereSliceRadiusAtHeight(R, 0.04), 9);

    // At z = 0.02: smaller slice
    const sensorLow = new UltrasonicSensor({
      mount: { preset: 'custom', x: 0, y: 0, z: 0.02, yaw: 0 },
    });
    const rLow = sensorLow.sampleImmediate({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 0,
      tick: 0,
      dt: SIM_DT,
      shapes: [sphere],
      rng,
    });
    expect(rLow.status).toBe('OK');
    expect(rLow.distanceM).toBeCloseTo(1.0 - sphereSliceRadiusAtHeight(R, 0.02), 9);

    // Above 2R (z = 0.09 > 0.08): beam passes over sphere
    const sensorHigh = new UltrasonicSensor({
      mount: { preset: 'custom', x: 0, y: 0, z: 0.09, yaw: 0 },
    });
    const rHigh = sensorHigh.sampleImmediate({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 0,
      tick: 0,
      dt: SIM_DT,
      shapes: [sphere],
      rng,
    });
    expect(rHigh.status).toBe('OUT_OF_RANGE');
    expect(rHigh.distanceM).toBeNull();
  });

  it('height gating ignores objects lower than mount.z and handles range edges', () => {
    const rng = createPRNG(1);
    const sensor = new UltrasonicSensor({
      maxRange: 2.0,
      minRange: 0.02,
      mount: { preset: 'custom', x: 0, y: 0, z: 0.06, yaw: 0 },
    });

    // Low obstacle (h = 0.04 < 0.06)
    const lowBox = makeWall('low', 0.5, 0, 0.05, 0.2, 0.04);
    expect(
      sensor.sampleImmediate({
        robotPose: { x: 0, y: 0, theta: 0 },
        simTime: 0,
        tick: 0,
        dt: SIM_DT,
        shapes: [lowBox],
        rng,
      }).status
    ).toBe('OUT_OF_RANGE');

    // maxRange - eps => OK; maxRange + eps => OUT_OF_RANGE; < minRange => TOO_CLOSE
    const nearEdge = makeWall('w-ok', 2.0 - 0.001 + 0.05, 0, 0.05, 1.0, 0.2);
    expect(
      sensor.sampleImmediate({
        robotPose: { x: 0, y: 0, theta: 0 },
        simTime: 0,
        tick: 0,
        dt: SIM_DT,
        shapes: [nearEdge],
        rng,
      }).status
    ).toBe('OK');

    const farEdge = makeWall('w-far', 2.0 + 0.001 + 0.05, 0, 0.05, 1.0, 0.2);
    const rFar = sensor.sampleImmediate({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 0,
      tick: 0,
      dt: SIM_DT,
      shapes: [farEdge],
      rng,
    });
    expect(rFar.status).toBe('OUT_OF_RANGE');
    expect(rFar.distanceM).toBeNull();

    const tooClose = makeWall('w-close', 0.01 + 0.05, 0, 0.05, 1.0, 0.2);
    const rClose = sensor.sampleImmediate({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 0,
      tick: 0,
      dt: SIM_DT,
      shapes: [tooClose],
      rng,
    });
    expect(rClose.status).toBe('TOO_CLOSE');
    expect(rClose.distanceM).toBeNull();
  });

  it('beam half-angle and yaw + robot rotation accuracy', () => {
    const rng = createPRNG(1);
    // Cylinder (r = 0.05 m, spanning ~7.1°..12.9°) at 10 degrees off-axis, distance 1.0 m
    const ang = degToRad(10);
    const target: CircleShape = {
      kind: 'circle',
      id: 'offaxis',
      cx: Math.cos(ang) * 1.0,
      cy: Math.sin(ang) * 1.0,
      r: 0.05,
      height: 0.3,
      aabb: computeCircleAABB(Math.cos(ang), Math.sin(ang), 0.05),
    };

    const wide = new UltrasonicSensor({
      beamHalfAngleDeg: 15,
      mount: { preset: 'custom', x: 0, y: 0, z: 0.05, yaw: 0 },
    });
    const narrow = new UltrasonicSensor({
      beamHalfAngleDeg: 5,
      mount: { preset: 'custom', x: 0, y: 0, z: 0.05, yaw: 0 },
    });

    expect(
      wide.sampleImmediate({
        robotPose: { x: 0, y: 0, theta: 0 },
        simTime: 0,
        tick: 0,
        dt: SIM_DT,
        shapes: [target],
        rng,
      }).status
    ).toBe('OK');

    expect(
      narrow.sampleImmediate({
        robotPose: { x: 0, y: 0, theta: 0 },
        simTime: 0,
        tick: 0,
        dt: SIM_DT,
        shapes: [target],
        rng,
      }).status
    ).toBe('OUT_OF_RANGE');

    // Yaw +90 deg sees wall at y = +1.0
    const sideSensor = new UltrasonicSensor({
      beamHalfAngleDeg: 1,
      mount: { preset: 'custom', x: 0, y: 0, z: 0.05, yaw: Math.PI / 2 },
    });
    const northWall = makeWall('north', 0, 1.05, 2.0, 0.05, 0.3);
    const sideRes = sideSensor.sampleImmediate({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 0,
      tick: 0,
      dt: SIM_DT,
      shapes: [northWall],
      rng,
    });
    expect(sideRes.distanceM).toBeCloseTo(1.0, 6);
  });

  it('sample rate holds readings between sample ticks and seeded noise is deterministic', () => {
    const wallA = makeWall('wA', 1.05, 0, 0.05, 1.0);
    const wallB = makeWall('wB', 0.55, 0, 0.05, 1.0);

    // 20 Hz at 120 Hz dt => 6 ticks per sample
    const sensor = new UltrasonicSensor({
      sampleHz: 20,
      mount: { preset: 'custom', x: 0, y: 0, z: 0.05, yaw: 0 },
    });
    const rng = createPRNG(1);

    const first = sensor.update({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 0,
      tick: 0,
      dt: SIM_DT,
      shapes: [wallA],
      rng,
    });
    expect(first.distanceM).toBeCloseTo(1.0, 9);

    // Ticks 1..5 must hold wallA reading even if shapes changed to wallB
    for (let t = 1; t <= 5; t++) {
      const held = sensor.update({
        robotPose: { x: 0, y: 0, theta: 0 },
        simTime: t * SIM_DT,
        tick: t,
        dt: SIM_DT,
        shapes: [wallB],
        rng,
      });
      expect(held.distanceM).toBeCloseTo(1.0, 9);
    }

    // Tick 6 samples wallB
    const fresh = sensor.update({
      robotPose: { x: 0, y: 0, theta: 0 },
      simTime: 6 * SIM_DT,
      tick: 6,
      dt: SIM_DT,
      shapes: [wallB],
      rng,
    });
    expect(fresh.distanceM).toBeCloseTo(0.5, 9);

    // Seeded noise determinism
    const runWithSeed = (seed: number) => {
      const r = createPRNG(seed);
      const s = new UltrasonicSensor({
        noiseSigmaMm: 10,
        mount: { preset: 'custom', x: 0, y: 0, z: 0.05, yaw: 0 },
      });
      return [0, 1, 2].map(
        () =>
          s.sampleImmediate({
            robotPose: { x: 0, y: 0, theta: 0 },
            simTime: 0,
            tick: 0,
            dt: SIM_DT,
            shapes: [wallA],
            rng: r,
          }).distanceM
      );
    };
    expect(runWithSeed(99)).toEqual(runWithSeed(99));
  });
});
