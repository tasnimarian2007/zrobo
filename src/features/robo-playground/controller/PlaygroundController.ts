import {
  MANUAL_CONTROL_DEFAULTS,
  TELEMETRY_HZ,
  type DifferentialDriveConfig,
  type SpeedMultiplier,
} from '../config/defaults';
import { SimulationEngine } from '../core/SimulationEngine';
import {
  InMemoryMissionProgressPort,
  type MissionProgress,
  type MissionProgressPort,
} from '../core/missions/MissionProgressPort';
import { ALL_MISSIONS } from '../core/missions/MissionRunner';
import type { MissionDefinition } from '../core/missions/objectives';
import { checkGoalReachability } from '../core/scene/reachability';
import {
  createDefaultScene,
  validateScene,
  type SceneJSON,
  type SceneObject,
  type SceneObjectType,
} from '../core/scene/sceneSchema';
import type {
  UltrasonicConfigPatch,
  UltrasonicSensorConfig,
} from '../core/sensors/sensorTypes';
import type {
  CollisionMode,
  DriveInput,
  MissionStateSnapshot,
  SensorReading,
  SimSnapshot,
} from '../core/types';
import type { CameraMode } from '../render/CameraRig';
import type { GizmoMode, ProposedObjectTransform } from '../render/EditorGizmos';
import { isWebGLAvailable, SceneRenderer } from '../render/SceneRenderer';
import type { QualityLevel } from '../render/materials';

export interface ConsoleLogEntry {
  id: number;
  simTime: number;
  level: 'info' | 'warn' | 'error';
  message: string;
}

export interface CollisionEventEntry {
  id: number;
  simTime: number;
  tick: number;
  objectId: string;
  collisionCount: number;
}

export interface SensorHistoryPoint {
  simTime: number;
  distanceM: number | null;
  status: SensorReading['status'];
}

export interface PlaygroundUIState {
  snapshot: SimSnapshot;
  scene: SceneJSON;
  sensorConfig: UltrasonicSensorConfig | null;
  speedMultiplier: SpeedMultiplier;
  speedScale: number;
  collisionMode: CollisionMode;
  selectedObjectId: string | null;
  gizmoMode: GizmoMode;
  cameraMode: CameraMode;
  quality: QualityLevel;
  gridVisible: boolean;
  axesVisible: boolean;
  snapEnabled: boolean;
  reachabilityWarning: string | null;
  activeMission: MissionDefinition | null;
  missionState: MissionStateSnapshot;
  missionProgressMap: Record<string, MissionProgress>;
  logs: readonly ConsoleLogEntry[];
  collisionEvents: readonly CollisionEventEntry[];
  sensorHistory: readonly SensorHistoryPoint[];
  toastMessage: string | null;
  announcement: string;
  webglSupported: boolean;
  webglContextLost: boolean;
  lowQualitySuggested: boolean;
}

const MAX_LOGS = 180;
const MAX_COLLISIONS = 80;
const SENSOR_HISTORY_WINDOW_SEC = 10;

/**
 * Framework-agnostic PlaygroundController bridging UI intents, SimulationEngine,
 * SceneRenderer, and MissionProgressPort (Section 6 & 7.2).
 */
export class PlaygroundController {
  readonly engine: SimulationEngine;
  readonly progressPort: MissionProgressPort;

  private renderer: SceneRenderer | null = null;
  private uiListeners = new Set<() => void>();
  private telemetryListeners = new Set<() => void>();

  private uiState: PlaygroundUIState;
  private telemetrySnapshot: SimSnapshot;

  private nextLogId = 1;
  private nextCollisionId = 1;
  private logs: ConsoleLogEntry[] = [];
  private collisionEvents: CollisionEventEntry[] = [];
  private sensorHistory: SensorHistoryPoint[] = [];
  private missionProgressMap: Record<string, MissionProgress> = {};

  private selectedObjectId: string | null = null;
  private gizmoMode: GizmoMode = 'translate';
  private cameraMode: CameraMode = 'orbit';
  private quality: QualityLevel = 'high';
  private gridVisible = true;
  private axesVisible = true;
  private snapEnabled = false;
  private reachabilityWarning: string | null = null;
  private toastMessage: string | null = null;
  private announcement = 'ZRobo Robotics Playground ready.';
  private webglContextLost = false;
  private lowQualitySuggested = false;

  private lastTelemetryEmitMs = 0;
  private reachabilityTimer: number | null = null;
  private toastTimer: number | null = null;
  private unsubscribers: Array<() => void> = [];

  constructor(progressPort: MissionProgressPort = new InMemoryMissionProgressPort()) {
    this.progressPort = progressPort;
    const mission01 = ALL_MISSIONS[0];
    this.engine = new SimulationEngine(mission01.scene);
    this.engine.loadMission(mission01);

    this.telemetrySnapshot = this.engine.getSnapshot();
    this.uiState = this.buildUIState();

    this.bindEngineEvents();
    this.scheduleReachabilityCheck(true);
    this.appendLog('info', 0, `Loaded ${mission01.title}. Click the 3D viewport to drive.`);
  }

  private bindEngineEvents(): void {
    this.unsubscribers.push(
      this.engine.events.on('statusChanged', ({ status, estop }) => {
        this.renderer?.setRunning(status === 'RUNNING');
        const label = estop ? `${status} (Emergency stop engaged)` : status;
        this.announcement = `Simulation status: ${label}`;
        this.emitTelemetryNow();
        this.emitUI();
      }),

      this.engine.events.on('collision', (evt) => {
        this.collisionEvents = [
          {
            id: this.nextCollisionId++,
            simTime: evt.simTime,
            tick: evt.tick,
            objectId: evt.objectId,
            collisionCount: evt.collisionCount,
          },
          ...this.collisionEvents.slice(0, MAX_COLLISIONS - 1),
        ];
        this.announcement = `Collision with ${evt.objectId}`;
        this.emitUI();
      }),

      this.engine.events.on('sensorReading', ({ reading }) => {
        this.recordSensorHistory(reading);
      }),

      this.engine.events.on('missionProgress', () => {
        this.emitUI();
      }),

      this.engine.events.on('missionCompleted', ({ missionId, metrics }) => {
        this.announcement = `Mission completed in ${metrics.simTime.toFixed(1)} seconds.`;
        void this.progressPort
          .save(missionId, {
            missionId,
            completed: true,
            bestSimTimeSec: metrics.simTime,
            collisionCount: metrics.collisionCount,
            pathLengthM: metrics.pathLengthM,
            completedAtIso: new Date().toISOString(),
          })
          .then(() => this.progressPort.load(missionId))
          .then((prog) => {
            if (prog) {
              this.missionProgressMap = { ...this.missionProgressMap, [missionId]: prog };
              this.emitUI();
            }
          });
        this.emitUI();
      }),

      this.engine.events.on('missionFailed', ({ reason }) => {
        this.announcement = `Mission failed: ${reason}`;
        this.showToast(`Mission failed: ${reason}`);
        this.emitUI();
      }),

      this.engine.events.on('sceneChanged', ({ reason }) => {
        const scene = this.engine.sceneModel.getScene();
        const resetCam = reason.startsWith('mission:') || reason === 'loadScene';
        this.renderer?.syncScene(scene, resetCam);
        this.scheduleReachabilityCheck(false);
        this.emitTelemetryNow();
        this.emitUI();
      }),

      this.engine.events.on('log', ({ level, simTime, message }) => {
        this.appendLog(level, simTime, message);
      }),

      this.engine.events.on('slowdown', ({ simTime, message }) => {
        this.appendLog('warn', simTime, message);
      }),

      this.engine.events.on('error', ({ tick, simTime, message }) => {
        this.appendLog('error', simTime, `[tick ${tick}] ${message}`);
        this.showToast(message);
        this.emitUI();
      })
    );
  }

  private recordSensorHistory(reading: SensorReading): void {
    const cutoff = reading.simTime - SENSOR_HISTORY_WINDOW_SEC;
    // Reset history if sim time jumped backward (reset)
    if (
      this.sensorHistory.length > 0 &&
      reading.simTime < this.sensorHistory[this.sensorHistory.length - 1].simTime
    ) {
      this.sensorHistory = [];
    }
    this.sensorHistory.push({
      simTime: reading.simTime,
      distanceM: reading.distanceM,
      status: reading.status,
    });
    while (this.sensorHistory.length > 1 && this.sensorHistory[0].simTime < cutoff) {
      this.sensorHistory.shift();
    }
    if (this.sensorHistory.length > 220) {
      this.sensorHistory.splice(0, this.sensorHistory.length - 220);
    }
  }

  private appendLog(level: 'info' | 'warn' | 'error', simTime: number, message: string): void {
    this.logs = [
      { id: this.nextLogId++, simTime, level, message },
      ...this.logs.slice(0, MAX_LOGS - 1),
    ];
    this.emitUI();
  }

  private showToast(message: string): void {
    this.toastMessage = message;
    this.emitUI();
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastMessage = null;
      this.toastTimer = null;
      this.emitUI();
    }, 3200);
  }

  private scheduleReachabilityCheck(immediate: boolean): void {
    if (this.reachabilityTimer !== null) {
      window.clearTimeout(this.reachabilityTimer);
      this.reachabilityTimer = null;
    }
    const run = () => {
      const res = checkGoalReachability(
        this.engine.sceneModel.getScene(),
        this.engine.getSnapshot().robotConfig
      );
      if (this.reachabilityWarning !== res.warning) {
        this.reachabilityWarning = res.warning;
        this.emitUI();
      }
    };
    if (immediate) {
      run();
    } else {
      this.reachabilityTimer = window.setTimeout(() => {
        this.reachabilityTimer = null;
        run();
      }, 150);
    }
  }

  // --- Renderer mounting & lifecycle ---

  mountViewport(container: HTMLElement): boolean {
    if (!isWebGLAvailable()) {
      this.uiState = { ...this.uiState, webglSupported: false };
      this.emitUI();
      return false;
    }

    this.unmountViewport();

    this.renderer = new SceneRenderer(container, {
      stepSimulation: (frameDt) => {
        const { alpha } = this.engine.advance(frameDt);
        const snapshot = this.engine.getSnapshot();
        this.maybeEmitThrottledTelemetry(snapshot);
        return {
          snapshot,
          alpha,
          sensorConfig: this.engine.getSensorConfigs()[0],
          isRunning: this.engine.getStatus() === 'RUNNING',
        };
      },
      onSelectObject: (id) => this.selectObject(id),
      onProposeTransform: (proposal) => this.handleProposedTransform(proposal),
      canEdit: () => this.canEditScene(),
      onEditBlocked: () => {
        if (this.engine.getStatus() === 'RUNNING') {
          this.showToast('Pause to edit');
        } else {
          this.showToast('Arena editing is locked for this mission.');
        }
      },
      onWebGLContextLost: () => {
        this.webglContextLost = true;
        this.engine.pause('Paused: WebGL graphics context lost.');
        this.emitUI();
      },
      onWebGLContextRestored: () => {
        this.webglContextLost = false;
        this.appendLog('info', this.engine.getSnapshot().simTime, 'Graphics context restored.');
        this.emitUI();
      },
      onSuggestLowQuality: () => {
        this.lowQualitySuggested = true;
        this.showToast('High frame time detected. Consider switching Quality to Low.');
        this.emitUI();
      },
    });

    this.renderer.setQuality(this.quality);
    this.renderer.setGridVisible(this.gridVisible);
    this.renderer.setAxesVisible(this.axesVisible);
    this.renderer.setSnapEnabled(this.snapEnabled);
    this.renderer.setGizmoMode(this.gizmoMode);
    this.renderer.syncScene(this.engine.sceneModel.getScene(), true);
    this.renderer.setRunning(this.engine.getStatus() === 'RUNNING');
    this.renderer.requestRender();

    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    return true;
  }

  unmountViewport(): void {
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }

  private handleVisibilityChange = (): void => {
    const hidden = document.visibilityState === 'hidden';
    this.renderer?.setTabHidden(hidden);
    if (hidden) {
      this.setDriveInput({ forward: 0, turn: 0 });
      if (this.engine.getStatus() === 'RUNNING') {
        this.engine.pause('Auto-paused because browser tab was hidden.');
      }
    }
  };

  dispose(): void {
    this.unmountViewport();
    if (this.reachabilityTimer !== null) window.clearTimeout(this.reachabilityTimer);
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    for (const unsub of this.unsubscribers) unsub();
    this.unsubscribers = [];
    this.engine.events.clear();
    this.uiListeners.clear();
    this.telemetryListeners.clear();
  }

  // --- Subscriptions (useSyncExternalStore compatible) ---

  subscribeUI = (listener: () => void): (() => void) => {
    this.uiListeners.add(listener);
    return () => this.uiListeners.delete(listener);
  };

  getUIState = (): PlaygroundUIState => {
    return this.uiState;
  };

  subscribeTelemetry = (listener: () => void): (() => void) => {
    this.telemetryListeners.add(listener);
    return () => this.telemetryListeners.delete(listener);
  };

  getTelemetrySnapshot = (): SimSnapshot => {
    return this.telemetrySnapshot;
  };

  private maybeEmitThrottledTelemetry(snapshot: SimSnapshot): void {
    const now = performance.now();
    const minIntervalMs = 1000 / TELEMETRY_HZ;
    if (now - this.lastTelemetryEmitMs >= minIntervalMs) {
      this.lastTelemetryEmitMs = now;
      this.telemetrySnapshot = snapshot;
      for (const l of this.telemetryListeners) l();
    }
  }

  private emitTelemetryNow(): void {
    this.lastTelemetryEmitMs = performance.now();
    this.telemetrySnapshot = this.engine.getSnapshot();
    for (const l of this.telemetryListeners) l();
  }

  private buildUIState(): PlaygroundUIState {
    const snapshot = this.engine.getSnapshot();
    return {
      snapshot,
      scene: this.engine.sceneModel.getScene(),
      sensorConfig: this.engine.getSensorConfigs()[0] ?? null,
      speedMultiplier: this.engine.getSpeedMultiplier(),
      speedScale: this.engine.manualController.getSpeedScale(),
      collisionMode: this.engine.getCollisionMode(),
      selectedObjectId: this.selectedObjectId,
      gizmoMode: this.gizmoMode,
      cameraMode: this.cameraMode,
      quality: this.quality,
      gridVisible: this.gridVisible,
      axesVisible: this.axesVisible,
      snapEnabled: this.snapEnabled,
      reachabilityWarning: this.reachabilityWarning,
      activeMission: this.engine.missionRunner.getMission(),
      missionState: this.engine.getMissionSnapshot(),
      missionProgressMap: this.missionProgressMap,
      logs: this.logs,
      collisionEvents: this.collisionEvents,
      sensorHistory: [...this.sensorHistory],
      toastMessage: this.toastMessage,
      announcement: this.announcement,
      webglSupported: this.uiState ? this.uiState.webglSupported : true,
      webglContextLost: this.webglContextLost,
      lowQualitySuggested: this.lowQualitySuggested,
    };
  }

  private emitUI(): void {
    this.uiState = this.buildUIState();
    for (const l of this.uiListeners) l();
  }

  // --- UI Intents ---

  canEditScene(): boolean {
    if (this.engine.getStatus() === 'RUNNING') return false;
    const mission = this.engine.missionRunner.getMission();
    if (mission && !mission.constraints.editable) return false;
    return true;
  }

  togglePlayPause(): void {
    if (this.engine.getStatus() === 'RUNNING') {
      this.engine.enqueueCommand({ type: 'PAUSE' });
    } else {
      this.engine.enqueueCommand({ type: 'PLAY' });
    }
  }

  play(): void {
    this.engine.enqueueCommand({ type: 'PLAY' });
  }

  pause(): void {
    this.engine.enqueueCommand({ type: 'PAUSE' });
  }

  reset(): void {
    this.sensorHistory = [];
    this.collisionEvents = [];
    this.engine.enqueueCommand({ type: 'RESET' });
    this.renderer?.requestRender();
    this.emitUI();
  }

  restartMission(): void {
    this.sensorHistory = [];
    this.collisionEvents = [];
    this.engine.restartMission();
    this.renderer?.requestRender();
    this.emitUI();
  }

  setSpeedMultiplier(mult: SpeedMultiplier): void {
    this.engine.setSpeedMultiplier(mult);
    this.emitUI();
  }

  setDriveInput(input: DriveInput): void {
    this.engine.enqueueCommand({ type: 'DRIVE_INPUT', input });
    if (
      (input.forward !== 0 || input.turn !== 0) &&
      this.engine.getStatus() === 'IDLE' &&
      !this.engine.isEstopEngaged()
    ) {
      // Auto-start when the student actively drives from IDLE for smooth onboarding
      this.engine.play();
    }
  }

  setSpeedScale(scale: number): void {
    this.engine.enqueueCommand({ type: 'SET_SPEED_SCALE', value: scale });
    this.emitUI();
  }

  stopMotors(): void {
    this.engine.enqueueCommand({ type: 'STOP' });
  }

  toggleEstop(): void {
    this.engine.enqueueCommand({
      type: 'ESTOP',
      engage: !this.engine.isEstopEngaged(),
    });
  }

  setEstop(engage: boolean): void {
    this.engine.enqueueCommand({ type: 'ESTOP', engage });
  }

  setCollisionMode(mode: CollisionMode): void {
    this.engine.enqueueCommand({ type: 'SET_COLLISION_MODE', mode });
    this.emitUI();
  }

  updateRobotConfig(patch: Partial<DifferentialDriveConfig>): void {
    this.engine.enqueueCommand({ type: 'SET_ROBOT_CONFIG', patch });
    this.renderer?.requestRender();
    this.emitUI();
  }

  updateSensorConfig(patch: UltrasonicConfigPatch): void {
    const cfg = this.engine.getSensorConfigs()[0];
    if (!cfg) return;
    this.engine.enqueueCommand({ type: 'SET_SENSOR_CONFIG', id: cfg.id, patch });
    this.renderer?.requestRender();
    this.emitUI();
  }

  // --- Scene Editing Intents ---

  selectObject(id: string | null): void {
    this.selectedObjectId = id;
    this.renderer?.setSelectedObject(id);
    this.emitUI();
  }

  setGizmoMode(mode: GizmoMode): void {
    this.gizmoMode = mode;
    this.renderer?.setGizmoMode(mode);
    this.emitUI();
  }

  addObject(type: SceneObjectType): void {
    if (!this.canEditScene()) {
      this.showToast(
        this.engine.getStatus() === 'RUNNING'
          ? 'Pause to edit'
          : 'Switch to Free Sandbox to edit objects.'
      );
      return;
    }
    const obj = this.engine.sceneModel.createDefaultObject(type);
    const res = this.engine.applySceneEdit({ kind: 'addObject', object: obj });
    if (!res.ok) {
      this.showToast(res.reason);
      this.appendLog('warn', this.engine.getSnapshot().simTime, res.reason);
      return;
    }
    this.selectObject(obj.id);
    this.appendLog('info', this.engine.getSnapshot().simTime, `Added ${type} (${obj.id}).`);
  }

  updateObject(id: string, patch: Partial<SceneObject>): void {
    const res = this.engine.applySceneEdit({ kind: 'updateObject', id, patch });
    if (!res.ok) {
      this.showToast(res.reason);
      this.appendLog('warn', this.engine.getSnapshot().simTime, res.reason);
      // Resync visual position back to valid model coordinates
      this.renderer?.syncScene(this.engine.sceneModel.getScene(), false);
    }
  }

  deleteSelectedObject(): void {
    if (!this.selectedObjectId) return;
    if (this.selectedObjectId === '__start__' || this.selectedObjectId === '__goal__') {
      this.showToast('Start and Goal markers cannot be deleted.');
      return;
    }
    const id = this.selectedObjectId;
    const res = this.engine.applySceneEdit({ kind: 'deleteObject', id });
    if (!res.ok) {
      this.showToast(res.reason);
      return;
    }
    this.selectObject(null);
    this.appendLog('info', this.engine.getSnapshot().simTime, `Deleted object ${id}.`);
  }

  clearAllObjects(): void {
    if (!this.canEditScene()) {
      this.showToast(
        this.engine.getStatus() === 'RUNNING'
          ? 'Pause to edit'
          : 'Switch to Free Sandbox to clear objects.'
      );
      return;
    }
    const res = this.engine.applySceneEdit({ kind: 'clearObjects' });
    if (!res.ok) {
      this.showToast(res.reason);
      return;
    }
    this.selectObject(null);
    this.appendLog('info', this.engine.getSnapshot().simTime, 'Cleared all arena objects.');
  }

  setArenaSize(width: number, depth: number): void {
    const res = this.engine.applySceneEdit({ kind: 'setArenaSize', width, depth });
    if (!res.ok) {
      this.showToast(res.reason);
      return;
    }
    this.appendLog(
      'info',
      this.engine.getSnapshot().simTime,
      `Arena resized to ${width.toFixed(1)} m × ${depth.toFixed(1)} m.`
    );
  }

  updateStartMarker(x: number, y: number, theta: number): void {
    const res = this.engine.applySceneEdit({ kind: 'setStart', start: { x, y, theta } });
    if (!res.ok) {
      this.showToast(res.reason);
      this.renderer?.syncScene(this.engine.sceneModel.getScene(), false);
    }
  }

  updateGoalMarker(x: number, y: number, radius: number): void {
    const res = this.engine.applySceneEdit({ kind: 'setGoal', goal: { x, y, radius } });
    if (!res.ok) {
      this.showToast(res.reason);
      this.renderer?.syncScene(this.engine.sceneModel.getScene(), false);
    }
  }

  private handleProposedTransform(proposal: ProposedObjectTransform): void {
    if (!this.canEditScene()) return;
    if (proposal.id === '__start__') {
      this.updateStartMarker(proposal.x, proposal.y, proposal.theta);
      return;
    }
    if (proposal.id === '__goal__') {
      const current = this.engine.sceneModel.getGoal();
      this.updateGoalMarker(proposal.x, proposal.y, current.radius);
      return;
    }
    const existing = this.engine.sceneModel.getObjectById(proposal.id);
    if (!existing) return;
    if (existing.type === 'cuboid' || existing.type === 'wall') {
      this.updateObject(proposal.id, {
        x: proposal.x,
        y: proposal.y,
        theta: proposal.theta,
      });
    } else {
      this.updateObject(proposal.id, {
        x: proposal.x,
        y: proposal.y,
      });
    }
  }

  // --- Missions & Sandbox ---

  loadMission(mission: MissionDefinition): void {
    if (mission.status === 'locked') {
      this.showToast('This mission requires the upcoming programming sandbox.');
      return;
    }
    this.selectedObjectId = null;
    this.sensorHistory = [];
    this.collisionEvents = [];
    this.engine.loadMission(mission);
    this.renderer?.setSelectedObject(null);
    this.appendLog('info', 0, `Loaded ${mission.title}.`);
    this.emitUI();
  }

  enterFreeSandbox(): void {
    this.selectedObjectId = null;
    this.sensorHistory = [];
    this.collisionEvents = [];
    const current = this.engine.sceneModel.getScene();
    this.engine.loadScene(current, null);
    this.renderer?.setSelectedObject(null);
    this.appendLog('info', 0, 'Entered Free Sandbox mode (full arena editing enabled).');
    this.emitUI();
  }

  resetToEmptySandbox(): void {
    this.selectedObjectId = null;
    this.sensorHistory = [];
    this.collisionEvents = [];
    this.engine.loadScene(createDefaultScene(), null);
    this.renderer?.setSelectedObject(null);
    this.appendLog('info', 0, 'Loaded clean 4.0 m × 4.0 m sandbox arena.');
    this.emitUI();
  }

  // --- Import / Export JSON ---

  exportSceneJSON(): string {
    return JSON.stringify(this.engine.sceneModel.getScene(), null, 2);
  }

  importSceneJSON(rawText: string): boolean {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      const msg = `Invalid JSON: ${err instanceof Error ? err.message : 'parse error'}`;
      this.appendLog('error', this.engine.getSnapshot().simTime, msg);
      this.showToast(msg);
      return false;
    }

    const validated = validateScene(parsed);
    if (!validated.ok) {
      this.appendLog(
        'error',
        this.engine.getSnapshot().simTime,
        `Scene import rejected: ${validated.reason}`
      );
      this.showToast(validated.reason);
      return false;
    }

    this.selectedObjectId = null;
    this.sensorHistory = [];
    this.collisionEvents = [];
    this.engine.loadScene(validated.value, null);
    this.renderer?.setSelectedObject(null);
    this.appendLog('info', 0, 'Imported scene JSON into Free Sandbox.');
    this.emitUI();
    return true;
  }

  // --- View toggles ---

  setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    this.renderer?.setCameraMode(mode, this.engine.getSnapshot().pose);
    this.emitUI();
  }

  setGridVisible(visible: boolean): void {
    this.gridVisible = visible;
    this.renderer?.setGridVisible(visible);
    this.emitUI();
  }

  setAxesVisible(visible: boolean): void {
    this.axesVisible = visible;
    this.renderer?.setAxesVisible(visible);
    this.emitUI();
  }

  setSnapEnabled(enabled: boolean): void {
    this.snapEnabled = enabled;
    this.renderer?.setSnapEnabled(enabled);
    this.emitUI();
  }

  setQuality(quality: QualityLevel): void {
    this.quality = quality;
    if (quality === 'low') this.lowQualitySuggested = false;
    this.renderer?.setQuality(quality);
    this.emitUI();
  }

  clearLogs(): void {
    this.logs = [];
    this.emitUI();
  }

  dismissToast(): void {
    this.toastMessage = null;
    this.emitUI();
  }

  getDefaultSpeedScale(): number {
    return MANUAL_CONTROL_DEFAULTS.defaultSpeedScale;
  }
}
