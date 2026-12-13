import {
  CONTACT_EPISODE_CLEAR_TICKS,
  DEFAULT_ROBOT_CONFIG,
  MAX_FRAME_DT,
  MAX_STEPS_PER_FRAME,
  OBJECT_DEFAULTS,
  SIM_DT,
  type DifferentialDriveConfig,
  type SpeedMultiplier,
} from '../config/defaults';
import { clamp } from './math/vec2';
import { createPRNG, type PRNG } from './math/prng';
import { CommandQueue, type EngineCommand } from './CommandQueue';
import { EventBus } from './EventBus';
import { resolveCollisions } from './collision/resolve';
import { ManualController } from './control/ManualController';
import type { RobotController } from './control/RobotControllerAPI';
import { MissionRunner } from './missions/MissionRunner';
import type { MissionDefinition } from './missions/objectives';
import { DifferentialDriveRobot } from './robot/DifferentialDriveRobot';
import { SceneModel, type SceneEditOp } from './scene/SceneModel';
import {
  createDefaultScene,
  type SceneJSON,
  type ValidationResult,
} from './scene/sceneSchema';
import { SensorRegistry } from './sensors/Sensor';
import type { Sensor, UltrasonicConfigPatch, UltrasonicSensorConfig } from './sensors/sensorTypes';
import type {
  CollisionMode,
  ContactInfo,
  MissionStateSnapshot,
  Pose,
  SensorReading,
  SimSnapshot,
  SimStatus,
} from './types';

export interface AdvanceResult {
  alpha: number; // render interpolation factor in [0, 1]
  stepsRun: number;
}

/**
 * Pure, deterministic fixed-timestep SimulationEngine (Sections 6, 8, 10, 11, 12).
 * Imports ZERO DOM and ZERO Three.js modules.
 */
export class SimulationEngine {
  readonly events: EventBus;
  readonly commands: CommandQueue;
  readonly sceneModel: SceneModel;
  readonly manualController: ManualController;
  readonly missionRunner: MissionRunner;

  private activeController: RobotController;
  private robot: DifferentialDriveRobot;
  private sensorRegistry: SensorRegistry;
  private sensors: Sensor[] = [];
  private rng: PRNG;

  private status: SimStatus = 'IDLE';
  private estop = false;
  private collisionMode: CollisionMode = 'slide';
  private speedMultiplier: SpeedMultiplier = 1;

  private tickCount = 0;
  private simTime = 0;
  private accumulator = 0;

  private prevPose: Pose;
  private lastContacts: ContactInfo[] = [];
  private collisionCount = 0;
  private inContactEpisode = false;
  private contactFreeTicks = 0;
  private pathLengthM = 0;
  private slowdownWarned = false;
  private lastSensorReadings: Record<string, SensorReading> = {};

  constructor(initialScene?: SceneJSON, initialConfig?: Partial<DifferentialDriveConfig>) {
    this.events = new EventBus();
    this.commands = new CommandQueue();
    this.manualController = new ManualController();
    this.activeController = this.manualController;
    this.missionRunner = new MissionRunner();
    this.sensorRegistry = new SensorRegistry();

    const scene = initialScene ?? createDefaultScene();
    const robotCfg = { ...DEFAULT_ROBOT_CONFIG, ...initialConfig };
    this.sceneModel = new SceneModel(scene, robotCfg);
    this.robot = new DifferentialDriveRobot(this.sceneModel.getStart(), robotCfg);
    this.prevPose = this.robot.getPose();
    this.rng = createPRNG(scene.seed ?? 1);

    this.buildSensorsFromScene();
    this.sampleSensorsImmediate();
  }

  private buildSensorsFromScene(): void {
    const scene = this.sceneModel.getScene();
    this.sensors = scene.sensors.map((spec) => this.sensorRegistry.create(spec));
  }

  private sampleSensorsImmediate(): void {
    const pose = this.robot.getPose();
    const shapes = this.sceneModel.getShapes();
    const readings: Record<string, SensorReading> = {};
    for (const sensor of this.sensors) {
      const r = sensor.sampleImmediate({
        robotPose: pose,
        simTime: this.simTime,
        tick: this.tickCount,
        dt: SIM_DT,
        shapes,
        rng: this.rng,
      });
      readings[sensor.id] = r;
    }
    this.lastSensorReadings = readings;
  }

  // --- Public getters ---

  getStatus(): SimStatus {
    return this.status;
  }

  isEstopEngaged(): boolean {
    return this.estop;
  }

  getCollisionMode(): CollisionMode {
    return this.collisionMode;
  }

  getSpeedMultiplier(): SpeedMultiplier {
    return this.speedMultiplier;
  }

  setSpeedMultiplier(mult: SpeedMultiplier): void {
    this.speedMultiplier = mult;
  }

  setController(controller: RobotController): void {
    this.activeController = controller;
  }

  getSensorConfigs(): UltrasonicSensorConfig[] {
    return this.sensors.map((s) => s.getConfig());
  }

  getMissionSnapshot(): MissionStateSnapshot {
    return this.missionRunner.getSnapshot();
  }

  getSnapshot(): SimSnapshot {
    return {
      tick: this.tickCount,
      simTime: this.simTime,
      status: this.status,
      estop: this.estop,
      prevPose: { ...this.prevPose },
      pose: this.robot.getPose(),
      wheels: this.robot.getWheels(),
      velocity: this.robot.getVelocity(),
      sensors: { ...this.lastSensorReadings },
      contacts: this.lastContacts.map((c) => ({ ...c, normal: { ...c.normal } })),
      collisionCount: this.collisionCount,
      pathLengthM: this.pathLengthM,
      robotConfig: this.robot.getConfig(),
    };
  }

  // --- Lifecycle & Direct Controls (for paused/idle state or external commands) ---

  enqueueCommand(cmd: EngineCommand, targetTick?: number): void {
    // Lifecycle, E-stop, config, and scene edits when IDLE/PAUSED take effect immediately
    // while RUNNING commands are processed deterministically at the start of the next tick.
    if (cmd.type === 'PLAY') {
      this.play();
      return;
    }
    if (cmd.type === 'PAUSE') {
      this.pause();
      return;
    }
    if (cmd.type === 'RESET') {
      this.reset();
      return;
    }
    if (cmd.type === 'ESTOP') {
      this.setEstop(cmd.engage);
      return;
    }

    if (this.status !== 'RUNNING') {
      this.applyCommand(cmd);
      return;
    }
    this.commands.enqueue(cmd, targetTick);
  }

  play(): void {
    if (this.status === 'RUNNING') return;
    this.accumulator = 0;
    this.slowdownWarned = false;
    this.status = 'RUNNING';
    this.events.emit('statusChanged', { status: this.status, estop: this.estop });
    this.events.emit('log', {
      level: 'info',
      simTime: this.simTime,
      message: this.tickCount === 0 ? 'Simulation started.' : 'Simulation resumed.',
    });
  }

  pause(reason?: string): void {
    if (this.status !== 'RUNNING') return;
    this.accumulator = 0;
    this.status = 'PAUSED';
    this.events.emit('statusChanged', { status: this.status, estop: this.estop });
    this.events.emit('log', {
      level: 'info',
      simTime: this.simTime,
      message: reason ?? 'Simulation paused.',
    });
  }

  setEstop(engage: boolean): void {
    if (this.estop === engage) return;
    this.estop = engage;
    if (engage) {
      this.robot.haltImmediate();
      this.manualController.clearInput();
    }
    this.events.emit('statusChanged', { status: this.status, estop: this.estop });
    this.events.emit('log', {
      level: engage ? 'warn' : 'info',
      simTime: this.simTime,
      message: engage ? 'Emergency stop engaged.' : 'Emergency stop released.',
    });
  }

  loadScene(scene: SceneJSON, mission: MissionDefinition | null = null): ValidationResult<SceneJSON> {
    const res = this.sceneModel.load(scene, true);
    if (!res.ok) return res;

    this.missionRunner.loadMission(mission);
    this.collisionMode = mission ? mission.constraints.collisionMode : 'slide';
    this.resetInternal(false);
    this.events.emit('sceneChanged', { reason: mission ? `mission:${mission.id}` : 'loadScene' });
    this.events.emit('missionProgress', { mission: this.missionRunner.getSnapshot() });
    return res;
  }

  loadMission(mission: MissionDefinition): ValidationResult<SceneJSON> {
    return this.loadScene(mission.scene, mission);
  }

  restartMission(): void {
    const mission = this.missionRunner.getMission();
    if (mission) {
      this.loadMission(mission);
      this.play();
    } else {
      this.reset();
      this.play();
    }
  }

  /**
   * Restores the scene snapshot taken at load/mission start, robot at start pose,
   * velocities/angles/counters/timers zeroed, E-stop cleared, PRNG reseeded.
   */
  reset(): void {
    this.resetInternal(true);
    this.events.emit('log', {
      level: 'info',
      simTime: 0,
      message: 'Simulation reset.',
    });
  }

  private resetInternal(emitSceneChange: boolean): void {
    this.sceneModel.restoreInitialSnapshot();
    const scene = this.sceneModel.getScene();

    this.status = 'IDLE';
    this.estop = false;
    this.tickCount = 0;
    this.simTime = 0;
    this.accumulator = 0;
    this.slowdownWarned = false;
    this.lastContacts = [];
    this.collisionCount = 0;
    this.inContactEpisode = false;
    this.contactFreeTicks = 0;
    this.pathLengthM = 0;

    this.commands.clear();
    this.manualController.reset();
    this.activeController.reset();
    this.rng.reset(scene.seed ?? 1);

    this.robot.reset(scene.start);
    this.prevPose = this.robot.getPose();

    this.buildSensorsFromScene();
    for (const s of this.sensors) s.reset();
    this.sampleSensorsImmediate();

    this.missionRunner.reset();

    this.events.emit('statusChanged', { status: this.status, estop: this.estop });
    this.events.emit('missionProgress', { mission: this.missionRunner.getSnapshot() });
    if (emitSceneChange) {
      this.events.emit('sceneChanged', { reason: 'reset' });
    }
  }

  applySceneEdit(op: SceneEditOp): ValidationResult<SceneJSON> {
    if (this.status === 'RUNNING') {
      return { ok: false, reason: 'Pause simulation to edit objects.' };
    }
    const mission = this.missionRunner.getMission();
    if (mission && !mission.constraints.editable && op.kind !== 'loadScene') {
      return { ok: false, reason: 'Arena editing is locked for this mission.' };
    }

    const res = this.sceneModel.applyEdit(op);
    if (!res.ok) return res;

    // If IDLE and start moved, keep robot synchronized with start marker
    if (this.status === 'IDLE' && (op.kind === 'setStart' || op.kind === 'setArenaSize')) {
      this.robot.reset(this.sceneModel.getStart());
      this.prevPose = this.robot.getPose();
    }

    this.sampleSensorsImmediate();
    this.events.emit('sceneChanged', {
      reason: op.kind,
      objectId: 'id' in op ? op.id : undefined,
    });
    return res;
  }

  updateSensorConfig(id: string, patch: UltrasonicConfigPatch): boolean {
    const sensor = this.sensors.find((s) => s.id === id);
    if (!sensor) return false;
    sensor.updateConfig(patch);
    this.sampleSensorsImmediate();
    const updated = this.lastSensorReadings[id];
    if (updated) {
      this.events.emit('sensorReading', { reading: updated });
    }
    this.events.emit('sceneChanged', { reason: 'sensorConfig', objectId: id });
    return true;
  }

  private applyCommand(cmd: EngineCommand): void {
    switch (cmd.type) {
      case 'DRIVE_INPUT':
        this.manualController.setInput(cmd.input);
        break;
      case 'SET_SPEED_SCALE':
        this.manualController.setSpeedScale(cmd.value);
        break;
      case 'STOP':
        this.manualController.clearInput();
        break;
      case 'ESTOP':
        this.setEstop(cmd.engage);
        break;
      case 'SET_COLLISION_MODE':
        this.collisionMode = cmd.mode;
        break;
      case 'SET_ROBOT_CONFIG':
        this.robot.updateConfig(cmd.patch);
        this.sceneModel.setRobotConfig(this.robot.getConfig());
        this.events.emit('sceneChanged', { reason: 'robotConfig' });
        break;
      case 'SET_SENSOR_CONFIG':
        this.updateSensorConfig(cmd.id, cmd.patch);
        break;
      case 'SCENE_EDIT':
        this.applySceneEdit(cmd.op);
        break;
      case 'PLAY':
        this.play();
        break;
      case 'PAUSE':
        this.pause();
        break;
      case 'RESET':
        this.reset();
        break;
    }
  }

  /**
   * Fixed-timestep advance called once per render frame (Section 12.2).
   */
  advance(frameDtSeconds: number): AdvanceResult {
    if (this.status !== 'RUNNING') {
      return { alpha: 1, stepsRun: 0 };
    }

    const safeFrameDt = clamp(
      Number.isFinite(frameDtSeconds) ? frameDtSeconds : 0,
      0,
      MAX_FRAME_DT
    );
    this.accumulator += safeFrameDt * this.speedMultiplier;

    let steps = 0;
    while (this.accumulator >= SIM_DT && steps < MAX_STEPS_PER_FRAME) {
      try {
        this.stepSingleTick();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unexpected simulation error';
        this.pause('Simulation paused after engine error.');
        this.events.emit('error', {
          tick: this.tickCount,
          simTime: this.simTime,
          message,
        });
        return { alpha: 1, stepsRun: steps };
      }
      this.accumulator -= SIM_DT;
      steps++;
      if (this.status !== 'RUNNING') {
        this.accumulator = 0;
        return { alpha: 1, stepsRun: steps };
      }
    }

    if (steps === MAX_STEPS_PER_FRAME && this.accumulator >= SIM_DT) {
      this.accumulator = 0;
      if (!this.slowdownWarned) {
        this.slowdownWarned = true;
        this.events.emit('slowdown', {
          simTime: this.simTime,
          message: 'Simulation step cap reached; frame backlog dropped to maintain responsiveness.',
        });
      }
    }

    return { alpha: clamp(this.accumulator / SIM_DT, 0, 1), stepsRun: steps };
  }

  /**
   * Executes one deterministic fixed-step tick (Section 12.2 exact phase order).
   * Public so unit tests can step exact tick counts without wall-clock dependence.
   */
  stepSingleTick(): void {
    // 1. Drain commands tagged for this tick
    const ready = this.commands.drain(this.tickCount);
    for (const cmd of ready) {
      this.applyCommand(cmd);
    }

    const beforePose = this.robot.getPose();
    this.prevPose = beforePose;

    // 2. Controller → wheel targets
    const targets = this.activeController.update({
      simTime: this.simTime,
      dt: SIM_DT,
      sensors: this.lastSensorReadings,
      velocity: this.robot.getVelocity(),
      estop: this.estop,
      robotConfig: this.robot.getConfig(),
    });

    // 3 & 4. Motor model + Kinematics (with anti-tunnelling subdivision guard if speed ever exceeds 0.5*minDim/dt)
    const cfg = this.robot.getConfig();
    const maxLinearSpeed = cfg.wheelRadius * cfg.maxWheelOmega;
    const maxDisp = maxLinearSpeed * SIM_DT;
    const subSteps = Math.max(1, Math.ceil(maxDisp / (0.5 * OBJECT_DEFAULTS.minDim)));
    const subDt = SIM_DT / subSteps;

    const shapes = this.sceneModel.getShapes();
    let tickContacts: ContactInfo[] = [];

    for (let s = 0; s < subSteps; s++) {
      const proposedPose = this.robot.step(targets, subDt, this.estop);

      // 5. Collision resolution
      const resolved = resolveCollisions(proposedPose, shapes, cfg);

      // NaN / Infinity guard (Section 6.5 & 10.5)
      if (
        !Number.isFinite(resolved.pose.x) ||
        !Number.isFinite(resolved.pose.y) ||
        !Number.isFinite(resolved.pose.theta)
      ) {
        this.robot.setPose(beforePose);
        this.robot.haltImmediate();
        this.events.emit('error', {
          tick: this.tickCount,
          simTime: this.simTime,
          message: 'Non-finite robot pose detected; previous pose restored.',
        });
        break;
      }

      this.robot.setPose(resolved.pose);
      if (resolved.contacts.length > 0) {
        tickContacts = resolved.contacts;
        if (this.collisionMode === 'stop') {
          this.robot.haltImmediate();
          this.manualController.clearInput();
        }
      }
    }

    const finalPose = this.robot.getPose();
    this.pathLengthM += Math.hypot(finalPose.x - beforePose.x, finalPose.y - beforePose.y);
    this.lastContacts = tickContacts;

    // Collision episode tracking (once per contact episode; clears after 10 contact-free ticks)
    if (tickContacts.length > 0) {
      this.contactFreeTicks = 0;
      if (!this.inContactEpisode) {
        this.inContactEpisode = true;
        this.collisionCount += 1;
        const primaryObjectId = tickContacts[0].objectId;
        this.events.emit('collision', {
          simTime: this.simTime,
          tick: this.tickCount,
          objectId: primaryObjectId,
          contacts: tickContacts,
          collisionCount: this.collisionCount,
        });
        this.events.emit('log', {
          level: 'warn',
          simTime: this.simTime,
          message: `Collision detected with "${primaryObjectId}" (#${this.collisionCount}).`,
        });
      }
    } else if (this.inContactEpisode) {
      this.contactFreeTicks += 1;
      if (this.contactFreeTicks >= CONTACT_EPISODE_CLEAR_TICKS) {
        this.inContactEpisode = false;
        this.contactFreeTicks = 0;
      }
    }

    // 6. Sensors update (after collision resolution so sensor origin uses final pose)
    for (const sensor of this.sensors) {
      const prev = this.lastSensorReadings[sensor.id];
      const reading = sensor.update({
        robotPose: finalPose,
        simTime: this.simTime,
        tick: this.tickCount,
        dt: SIM_DT,
        shapes,
        rng: this.rng,
      });
      this.lastSensorReadings[sensor.id] = reading;
      if (reading !== prev) {
        this.events.emit('sensorReading', { reading });
      }
    }

    // 7 & 8. Advance tick & simTime, then evaluate MissionRunner
    this.tickCount += 1;
    this.simTime = this.tickCount * SIM_DT;

    const snap = this.getSnapshot();
    const outcome = this.missionRunner.onTick(snap, this.sceneModel.getGoal(), SIM_DT);

    if (this.tickCount % 6 === 0 || outcome.justCompleted || outcome.justFailed) {
      this.events.emit('missionProgress', { mission: outcome.snapshot });
    }

    if (outcome.justCompleted && outcome.snapshot.missionId) {
      this.events.emit('missionCompleted', {
        missionId: outcome.snapshot.missionId,
        metrics: outcome.snapshot.metrics,
      });
      this.events.emit('log', {
        level: 'info',
        simTime: this.simTime,
        message: `Mission completed in ${this.simTime.toFixed(2)} s (collisions: ${this.collisionCount}).`,
      });
    } else if (outcome.justFailed && outcome.snapshot.missionId) {
      this.events.emit('missionFailed', {
        missionId: outcome.snapshot.missionId,
        reason: outcome.failReason ?? 'Mission failed.',
      });
      this.events.emit('log', {
        level: 'warn',
        simTime: this.simTime,
        message: `Mission failed: ${outcome.failReason ?? 'Constraint violated.'}`,
      });
    }
  }
}
