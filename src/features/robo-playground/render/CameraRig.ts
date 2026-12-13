import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { ArenaSpec } from '../core/scene/sceneSchema';
import type { Pose } from '../core/types';

export type CameraMode = 'orbit' | 'top' | 'follow';

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

/**
 * Manages the PerspectiveCamera and OrbitControls with bounded pan/zoom,
 * smooth preset transitions, and follow-robot tracking.
 */
export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;

  private mode: CameraMode = 'orbit';
  private arena: ArenaSpec = { width: 4, depth: 4 };
  private isSoftwareGl: boolean;

  private transitionActive = false;
  private goalCamPos = new THREE.Vector3();
  private goalTarget = new THREE.Vector3();
  private onInteractionChange: () => void;

  constructor(
    domElement: HTMLElement,
    aspect: number,
    isSoftwareGl: boolean,
    onInteractionChange: () => void
  ) {
    this.isSoftwareGl = isSoftwareGl;
    this.onInteractionChange = onInteractionChange;

    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.05, 80);
    this.controls = new OrbitControls(this.camera, domElement);
    this.controls.enableDamping = !isSoftwareGl;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.minPolarAngle = 0.05;
    this.controls.screenSpacePanning = false;
    this.controls.rotateSpeed = 0.75;
    this.controls.zoomSpeed = 0.9;
    this.controls.panSpeed = 0.75;

    // Cancel any scripted camera transition immediately when the user grabs the camera
    this.controls.addEventListener('start', this.handleControlStart);
    this.controls.addEventListener('change', this.handleControlChange);

    this.applyArenaBounds(this.arena, true);
  }

  private handleControlStart = (): void => {
    this.transitionActive = false;
    if (this.mode === 'follow') {
      // Allow user to orbit freely around the robot without snapping back
    }
  };

  private handleControlChange = (): void => {
    this.clampPanTarget();
    this.onInteractionChange();
  };

  private clampPanTarget(): void {
    const margin = 0.5;
    const maxX = this.arena.width * 0.5 + margin;
    const maxZ = this.arena.depth * 0.5 + margin;
    this.controls.target.x = THREE.MathUtils.clamp(this.controls.target.x, -maxX, maxX);
    this.controls.target.z = THREE.MathUtils.clamp(this.controls.target.z, -maxZ, maxZ);
    this.controls.target.y = THREE.MathUtils.clamp(this.controls.target.y, 0, 1.5);
  }

  applyArenaBounds(arena: ArenaSpec, snapCamera = false): void {
    this.arena = { ...arena };
    const diag = Math.hypot(arena.width, arena.depth);
    this.controls.minDistance = 0.5;
    this.controls.maxDistance = Math.max(4, diag * 3);

    if (snapCamera) {
      // ~45° elevation looking from +Z toward origin:
      // Three.js +X (Sim +x) points right; Three.js -Z (Sim +y) points away from camera.
      this.camera.position.set(0, diag * 0.62, diag * 0.68);
      this.controls.target.set(0, 0, 0);
      this.controls.update();
    } else {
      this.clampPanTarget();
    }
  }

  getMode(): CameraMode {
    return this.mode;
  }

  setMode(mode: CameraMode, robotPose?: Pose): void {
    this.mode = mode;
    const diag = Math.hypot(this.arena.width, this.arena.depth);

    if (mode === 'orbit') {
      this.goalCamPos.set(0, diag * 0.62, diag * 0.68);
      this.goalTarget.set(0, 0, 0);
      this.transitionActive = true;
    } else if (mode === 'top') {
      // Near-vertical top-down view (slight +Z offset avoids gimbal lock at polar=0)
      this.goalCamPos.set(0, diag * 1.12, 0.08);
      this.goalTarget.set(0, 0, 0);
      this.transitionActive = true;
    } else if (mode === 'follow' && robotPose) {
      this.transitionActive = false;
      this.updateFollow(robotPose, 0.16);
    }
    this.onInteractionChange();
  }

  setAspect(aspect: number): void {
    if (!Number.isFinite(aspect) || aspect <= 0) return;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  setEnabled(enabled: boolean): void {
    this.controls.enabled = enabled;
  }

  isAnimating(): boolean {
    return this.transitionActive || this.mode === 'follow';
  }

  private updateFollow(robotPose: Pose, dt: number): void {
    // Follow behind and above the robot along its heading
    const distBack = 0.95;
    const height = 0.68;
    const rx = robotPose.x;
    const rz = -robotPose.y;
    const fx = Math.cos(robotPose.theta);
    const fz = -Math.sin(robotPose.theta);

    _targetLook.set(rx + fx * 0.15, 0.05, rz + fz * 0.15);
    _targetPos.set(rx - fx * distBack, height, rz - fz * distBack);

    const lambda = this.isSoftwareGl ? 18 : 6.5;
    this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, _targetLook.x, lambda, dt);
    this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, _targetLook.y, lambda, dt);
    this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, _targetLook.z, lambda, dt);

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _targetPos.x, lambda, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _targetPos.y, lambda, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _targetPos.z, lambda, dt);
  }

  update(dt: number, robotPose?: Pose): boolean {
    let moved = false;

    if (this.mode === 'follow' && robotPose) {
      this.updateFollow(robotPose, dt);
      moved = true;
    } else if (this.transitionActive) {
      const lambda = this.isSoftwareGl ? 24 : 8.5;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.goalCamPos.x, lambda, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.goalCamPos.y, lambda, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.goalCamPos.z, lambda, dt);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.goalTarget.x, lambda, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.goalTarget.y, lambda, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.goalTarget.z, lambda, dt);

      if (
        this.camera.position.distanceTo(this.goalCamPos) < 0.01 &&
        this.controls.target.distanceTo(this.goalTarget) < 0.01
      ) {
        this.camera.position.copy(this.goalCamPos);
        this.controls.target.copy(this.goalTarget);
        this.transitionActive = false;
      }
      moved = true;
    }

    this.controls.update();
    this.clampPanTarget();
    return moved;
  }

  dispose(): void {
    this.controls.removeEventListener('start', this.handleControlStart);
    this.controls.removeEventListener('change', this.handleControlChange);
    this.controls.dispose();
  }
}
