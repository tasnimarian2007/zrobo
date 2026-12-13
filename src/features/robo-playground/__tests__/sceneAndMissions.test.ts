import { describe, expect, it } from 'vitest';
import { SIM_DT } from '../config/defaults';
import { MISSION_01_FIRST_MOVEMENT } from '../core/missions/definitions/mission01_firstMovement';
import { MISSION_02_OBSTACLE_NAVIGATION } from '../core/missions/definitions/mission02_obstacleNavigation';
import { MissionRunner } from '../core/missions/MissionRunner';
import { validatePlacement } from '../core/scene/placement';
import { checkGoalReachability } from '../core/scene/reachability';
import { createDefaultScene, validateScene } from '../core/scene/sceneSchema';
import { SimulationEngine } from '../core/SimulationEngine';

describe('Scene validation, placement, reachability, lifecycle & missions (Sections 16.5, 16.6, 16.8, 16.9)', () => {
  it('validateScene rejects bad schemaVersion, NaN, duplicate IDs, and ramp (unsupported-in-v1)', () => {
    const base = createDefaultScene();
    expect(validateScene(base).ok).toBe(true);

    expect(validateScene({ ...base, schemaVersion: 2 }).ok).toBe(false);
    expect(
      validateScene({ ...base, start: { x: Number.NaN, y: 0, theta: 0 } }).ok
    ).toBe(false);
    expect(
      validateScene({
        ...base,
        objects: [
          { id: 'dup', type: 'sphere', x: 0, y: 0, r: 0.15 },
          { id: 'dup', type: 'sphere', x: 0.5, y: 0, r: 0.15 },
        ],
      }).ok
    ).toBe(false);
    expect(
      validateScene({
        ...base,
        objects: [{ id: 'r1', type: 'ramp', x: 0, y: 0 }],
      }).ok
    ).toBe(false);
  });

  it('validatePlacement clamps out-of-bounds to arena inset and rejects start overlap', () => {
    const arena = { width: 4.0, depth: 4.0 };
    const start = { x: -1.5, y: 0.0, theta: 0.0 };

    // Out-of-bounds cuboid gets clamped cleanly inside [-1.95, 1.95] - halfExtent(0.15) = 1.80
    const clamped = validatePlacement(
      { id: 'o1', type: 'cuboid', x: 5.0, y: -5.0, theta: 0, w: 0.3, d: 0.3, h: 0.3 },
      arena,
      start
    );
    expect(clamped.ok).toBe(true);
    if (clamped.ok) {
      expect(clamped.value.x).toBeCloseTo(1.8, 9);
      expect(clamped.value.y).toBeCloseTo(-1.8, 9);
    }

    // Too small rejected
    const tiny = validatePlacement(
      { id: 'o2', type: 'cuboid', x: 0, y: 0, theta: 0, w: 0.02, d: 0.3, h: 0.3 },
      arena,
      start
    );
    expect(tiny.ok).toBe(false);

    // Overlapping start zone rejected
    const onStart = validatePlacement(
      { id: 'o3', type: 'cylinder', x: -1.45, y: 0.0, r: 0.15, h: 0.3 },
      arena,
      start
    );
    expect(onStart.ok).toBe(false);
  });

  it('reachability warns when goal is walled off and clears on open arena', () => {
    const openScene = createDefaultScene();
    expect(checkGoalReachability(openScene).reachable).toBe(true);

    const blockedScene = createDefaultScene();
    // Full-depth vertical wall at x = 0 dividing arena completely
    blockedScene.objects = [
      { id: 'divider', type: 'wall', x: 0, y: 0, theta: Math.PI / 2, length: 3.9, thickness: 0.1, h: 0.3 },
    ];
    const res = checkGoalReachability(blockedScene);
    expect(res.reachable).toBe(false);
    expect(res.warning).toContain('unreachable');
  });

  it('pause freezes state, speed multiplier preserves determinism, and reset restores initial snapshot', () => {
    const engine1x = new SimulationEngine(MISSION_01_FIRST_MOVEMENT.scene);
    const engine4x = new SimulationEngine(MISSION_01_FIRST_MOVEMENT.scene);

    engine1x.setSpeedMultiplier(1);
    engine4x.setSpeedMultiplier(4);
    engine1x.play();
    engine4x.play();
    engine1x.enqueueCommand({ type: 'DRIVE_INPUT', input: { forward: 1, turn: 0 } });
    engine4x.enqueueCommand({ type: 'DRIVE_INPUT', input: { forward: 1, turn: 0 } });

    // Advance engine1x by 4 frames of 1/60 s (8 ticks), engine4x by 1 frame of 1/60 s at 4x (8 ticks)
    for (let i = 0; i < 4; i++) engine1x.advance(1 / 60);
    engine4x.advance(1 / 60);

    expect(engine1x.getSnapshot().tick).toBe(engine4x.getSnapshot().tick);
    expect(engine1x.getSnapshot().pose.x).toBeCloseTo(engine4x.getSnapshot().pose.x, 12);

    // Pause freezes simulation completely
    engine1x.pause();
    const pausedSnap = engine1x.getSnapshot();
    for (let i = 0; i < 300; i++) engine1x.advance(1 / 60); // 5 seconds wall time
    expect(engine1x.getSnapshot().tick).toBe(pausedSnap.tick);
    expect(engine1x.getSnapshot().simTime).toBe(pausedSnap.simTime);
    expect(engine1x.getSnapshot().pose).toEqual(pausedSnap.pose);

    // Reset during E-stop restores clean initial state & is idempotent
    engine1x.setEstop(true);
    engine1x.reset();
    const fresh = new SimulationEngine(MISSION_01_FIRST_MOVEMENT.scene);
    expect(engine1x.getSnapshot().pose).toEqual(fresh.getSnapshot().pose);
    expect(engine1x.getSnapshot().tick).toBe(0);
    expect(engine1x.isEstopEngaged()).toBe(false);
    engine1x.reset();
    expect(engine1x.getSnapshot().pose).toEqual(fresh.getSnapshot().pose);
  });

  it('Mission 01 requires >= 0.5 s dwell inside goal, ignores drive-through, and exposes no manual complete setter', () => {
    // API surface check: MissionRunner has no markComplete / setCompleted method
    const runner = new MissionRunner();
    expect('markComplete' in runner).toBe(false);
    expect('setCompleted' in runner).toBe(false);

    // 1. High-speed drive-through along y = 0.12 chord (chord length 0.18 m => ~0.36 s < 0.5 s)
    const chordScene = {
      ...MISSION_01_FIRST_MOVEMENT.scene,
      start: { x: 0.5, y: 0.12, theta: 0 },
    };
    const driveThroughEngine = new SimulationEngine(chordScene);
    driveThroughEngine.loadMission({
      ...MISSION_01_FIRST_MOVEMENT,
      scene: chordScene,
    });
    let chordCompleted = false;
    driveThroughEngine.events.on('missionCompleted', () => {
      chordCompleted = true;
    });
    driveThroughEngine.play();
    driveThroughEngine.enqueueCommand({ type: 'SET_SPEED_SCALE', value: 1.0 });
    driveThroughEngine.enqueueCommand({ type: 'DRIVE_INPUT', input: { forward: 1, turn: 0 } });
    // Drive straight past the goal (from x=0.5 to x=1.85)
    while (driveThroughEngine.getSnapshot().pose.x < 1.85 && driveThroughEngine.getSnapshot().tick < 1000) {
      driveThroughEngine.stepSingleTick();
    }
    expect(chordCompleted).toBe(false);
    expect(driveThroughEngine.getMissionSnapshot().status).toBe('active');

    // 2. Drive into Mission 01 goal center and hold >= 0.5 s => completes
    const engine = new SimulationEngine(MISSION_01_FIRST_MOVEMENT.scene);
    engine.loadMission(MISSION_01_FIRST_MOVEMENT);
    let completed = false;
    engine.events.on('missionCompleted', () => {
      completed = true;
    });

    engine.play();
    engine.enqueueCommand({ type: 'SET_SPEED_SCALE', value: 1.0 });
    engine.enqueueCommand({ type: 'DRIVE_INPUT', input: { forward: 1, turn: 0 } });

    let safety = 0;
    while (engine.getSnapshot().pose.x < 1.44 && safety < 2000) {
      engine.stepSingleTick();
      safety++;
    }
    expect(completed).toBe(false);
    engine.enqueueCommand({ type: 'STOP' });
    for (let i = 0; i < Math.round(1.0 / SIM_DT); i++) {
      engine.stepSingleTick();
    }
    expect(completed).toBe(true);
    expect(engine.getMissionSnapshot().status).toBe('completed');
  });

  it('Mission 02 fails immediately on collision when noCollisions(max 0) is active', () => {
    const engine = new SimulationEngine(MISSION_02_OBSTACLE_NAVIGATION.scene);
    engine.loadMission(MISSION_02_OBSTACLE_NAVIGATION);
    let failedReason = '';
    engine.events.on('missionFailed', ({ reason }) => {
      failedReason = reason;
    });

    engine.play();
    engine.enqueueCommand({ type: 'SET_SPEED_SCALE', value: 1.0 });
    // Drive backward into the west boundary wall
    engine.enqueueCommand({ type: 'DRIVE_INPUT', input: { forward: -1, turn: 0 } });
    for (let i = 0; i < 400; i++) {
      engine.stepSingleTick();
      if (failedReason) break;
    }
    expect(failedReason).toContain('Collision limit');
    expect(engine.getMissionSnapshot().status).toBe('failed');
  });
});
