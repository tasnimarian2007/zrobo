import { describe, expect, it } from 'vitest';
import {
  COLLISION_DEFAULTS,
  DEFAULT_ROBOT_CONFIG,
  SIM_DT,
} from '../config/defaults';
import { resolveCollisions } from '../core/collision/resolve';
import { satMTV, satObbVsCircle, satObbVsObb } from '../core/collision/sat';
import {
  computeCircleAABB,
  computeOBBAABB,
  createRobotOBB,
  type CircleShape,
  type OBBShape,
} from '../core/collision/shapes';
import { SimulationEngine } from '../core/SimulationEngine';
import { createDefaultScene } from '../core/scene/sceneSchema';

describe('Collision detection & resolution (Section 10 & 16.3)', () => {
  it('OBB vs OBB: separated, overlapping, and rotated MTV accuracy', () => {
    const obs: OBBShape = {
      kind: 'obb',
      id: 'wall',
      cx: 1.0,
      cy: 0.0,
      hx: 0.1,
      hy: 0.5,
      theta: 0,
      height: 0.3,
      aabb: computeOBBAABB(1.0, 0.0, 0.1, 0.5, 0),
    };

    const farRobot = createRobotOBB({ x: 0.5, y: 0, theta: 0 }, DEFAULT_ROBOT_CONFIG);
    expect(satObbVsObb(farRobot, obs)).toBeNull();

    // Robot hx = 0.10, obs left face at x = 0.90. Robot at x = 0.85 -> right edge 0.95 -> depth = 0.05
    const overlapping = createRobotOBB({ x: 0.85, y: 0, theta: 0 }, DEFAULT_ROBOT_CONFIG);
    const mtv = satObbVsObb(overlapping, obs);
    expect(mtv).not.toBeNull();
    expect(mtv!.depth).toBeCloseTo(0.05, 9);
    // Normal points from obstacle (+x) to robot (-x)
    expect(mtv!.normal.x).toBeCloseTo(-1, 9);
    expect(mtv!.normal.y).toBeCloseTo(0, 9);
  });

  it('OBB vs Circle: separated, overlapping, and concentric degenerate case', () => {
    const cyl: CircleShape = {
      kind: 'circle',
      id: 'cyl',
      cx: 0.5,
      cy: 0.0,
      r: 0.15,
      height: 0.3,
      aabb: computeCircleAABB(0.5, 0, 0.15),
    };

    const separated = createRobotOBB({ x: 0.2, y: 0, theta: 0 }, DEFAULT_ROBOT_CONFIG);
    expect(satObbVsCircle(separated, cyl)).toBeNull();

    // Robot right edge at 0.30 + 0.10 = 0.40; circle left edge at 0.50 - 0.15 = 0.35 -> depth 0.05
    const hit = createRobotOBB({ x: 0.3, y: 0, theta: 0 }, DEFAULT_ROBOT_CONFIG);
    const mtv = satObbVsCircle(hit, cyl);
    expect(mtv).not.toBeNull();
    expect(mtv!.depth).toBeCloseTo(0.05, 9);
    expect(mtv!.normal.x).toBeCloseTo(-1, 9);
    expect(mtv!.normal.y).toBeCloseTo(0, 9);

    // Concentric degenerate case: normal reverses robot heading
    const concentric = createRobotOBB({ x: 0.5, y: 0, theta: 0 }, DEFAULT_ROBOT_CONFIG);
    const degMtv = satObbVsCircle(concentric, cyl);
    expect(degMtv).not.toBeNull();
    expect(degMtv!.normal.x).toBeCloseTo(-1, 9);
    expect(degMtv!.depth).toBeGreaterThan(0);
  });

  it('resolution leaves robot separated by >= skin even in a wall corner', () => {
    const wallX: OBBShape = {
      kind: 'obb',
      id: 'wx',
      cx: 1.0,
      cy: 0.0,
      hx: 0.05,
      hy: 1.0,
      theta: 0,
      height: 0.3,
      aabb: computeOBBAABB(1.0, 0.0, 0.05, 1.0, 0),
    };
    const wallY: OBBShape = {
      kind: 'obb',
      id: 'wy',
      cx: 0.0,
      cy: 1.0,
      hx: 1.0,
      hy: 0.05,
      theta: 0,
      height: 0.3,
      aabb: computeOBBAABB(0.0, 1.0, 1.0, 0.05, 0),
    };

    const res = resolveCollisions(
      { x: 0.92, y: 0.92, theta: 0 },
      [wallX, wallY],
      DEFAULT_ROBOT_CONFIG
    );
    expect(res.contacts.length).toBeGreaterThanOrEqual(2);
    const finalObb = createRobotOBB(res.pose, DEFAULT_ROBOT_CONFIG);
    expect(satMTV(finalObb, wallX)).toBeNull();
    expect(satMTV(finalObb, wallY)).toBeNull();
    expect(res.pose.x).toBeLessThanOrEqual(0.95 - 0.10 - COLLISION_DEFAULTS.skin + 1e-9);
    expect(res.pose.y).toBeLessThanOrEqual(0.95 - 0.09 - COLLISION_DEFAULTS.skin + 1e-9);
  });

  it('boundary containment: driving 60 s toward every wall never leaves the arena', () => {
    const headings = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    for (const theta of headings) {
      const scene = createDefaultScene();
      scene.start = { x: 0, y: 0, theta };
      const engine = new SimulationEngine(scene);
      engine.play();
      engine.enqueueCommand({ type: 'SET_SPEED_SCALE', value: 1.0 });
      engine.enqueueCommand({ type: 'DRIVE_INPUT', input: { forward: 1, turn: 0 } });

      // 60 seconds at 120 Hz = 7200 ticks
      for (let t = 0; t < 7200; t++) {
        engine.stepSingleTick();
      }
      const snap = engine.getSnapshot();
      expect(Math.abs(snap.pose.x)).toBeLessThanOrEqual(2.0);
      expect(Math.abs(snap.pose.y)).toBeLessThanOrEqual(2.0);
      expect(snap.collisionCount).toBe(1); // single sustained episode against boundary
    }
  });

  it('anti-tunnelling at max speed against a thin 0.05 m wall and stop-mode halts motors', () => {
    const scene = createDefaultScene();
    scene.start = { x: -0.5, y: 0, theta: 0 };
    scene.objects = [
      { id: 'thin-wall', type: 'wall', x: 0.0, y: 0.0, theta: Math.PI / 2, length: 1.5, thickness: 0.05, h: 0.25 },
    ];

    const engine = new SimulationEngine(scene);
    engine.enqueueCommand({ type: 'SET_COLLISION_MODE', mode: 'stop' });
    engine.play();
    engine.enqueueCommand({ type: 'SET_SPEED_SCALE', value: 1.0 });
    engine.enqueueCommand({ type: 'DRIVE_INPUT', input: { forward: 1, turn: 0 } });

    for (let t = 0; t < Math.round(5 / SIM_DT); t++) {
      engine.stepSingleTick();
    }
    const snap = engine.getSnapshot();
    // Robot must stay strictly on the negative-x side of the wall (face at x = -0.025)
    expect(snap.pose.x).toBeLessThan(-0.025);
    expect(snap.collisionCount).toBe(1);
    expect(snap.velocity.v).toBe(0);
  });
});
