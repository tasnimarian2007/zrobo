import * as THREE from 'three';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { ARENA_DEFAULTS } from '../config/defaults';

export type GizmoMode = 'translate' | 'rotate';

export interface ProposedObjectTransform {
  id: string;
  x: number;     // sim x
  y: number;     // sim y (-three.z)
  theta: number; // sim theta (three.rotation.y)
}

export interface EditorGizmosCallbacks {
  getPickableMeshes: () => THREE.Object3D[];
  onSelect: (id: string | null) => void;
  onProposeTransform: (proposal: ProposedObjectTransform) => void;
  onDraggingChanged: (dragging: boolean) => void;
  onRequestRender: () => void;
  canEdit: () => boolean;
  onEditBlocked: () => void;
}

const _ndc = new THREE.Vector2();

/**
 * Handles object picking (raycast against render meshes only) and Three.js TransformControls.
 * Compatible with Three.js r170+ where TransformControls exposes getHelper().
 */
export class EditorGizmos {
  private transformControls: TransformControls;
  private helperObject: THREE.Object3D;
  private raycaster = new THREE.Raycaster();
  private camera: THREE.Camera;
  private domElement: HTMLElement;
  private scene: THREE.Scene;
  private callbacks: EditorGizmosCallbacks;

  private selectedId: string | null = null;
  private gizmoMode: GizmoMode = 'translate';
  private snapEnabled = false;
  private isDraggingGizmo = false;
  private pointerDownPos = { x: 0, y: 0 };

  constructor(
    camera: THREE.Camera,
    domElement: HTMLElement,
    scene: THREE.Scene,
    callbacks: EditorGizmosCallbacks
  ) {
    this.camera = camera;
    this.domElement = domElement;
    this.scene = scene;
    this.callbacks = callbacks;

    this.transformControls = new TransformControls(camera, domElement);
    this.transformControls.setSize(0.72);
    this.applyModeAxes('translate');

    // Three.js r170+: TransformControls extends Controls; add its helper Object3D to scene
    this.helperObject = this.transformControls.getHelper();
    this.scene.add(this.helperObject);

    this.transformControls.addEventListener('dragging-changed', this.handleDraggingChanged);
    this.transformControls.addEventListener('objectChange', this.handleObjectChange);
    this.transformControls.addEventListener('change', this.handleControlVisualChange);

    this.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.domElement.addEventListener('pointerup', this.handlePointerUp);
  }

  private applyModeAxes(mode: GizmoMode): void {
    this.transformControls.setMode(mode);
    if (mode === 'translate') {
      this.transformControls.showX = true;
      this.transformControls.showY = false;
      this.transformControls.showZ = true;
    } else {
      // Rotate only about vertical axis
      this.transformControls.showX = false;
      this.transformControls.showY = true;
      this.transformControls.showZ = false;
    }
  }

  setMode(mode: GizmoMode): void {
    this.gizmoMode = mode;
    this.applyModeAxes(mode);
    this.callbacks.onRequestRender();
  }

  getMode(): GizmoMode {
    return this.gizmoMode;
  }

  setSnapEnabled(enabled: boolean): void {
    this.snapEnabled = enabled;
    this.transformControls.setTranslationSnap(enabled ? ARENA_DEFAULTS.snapStep : null);
    this.transformControls.setRotationSnap(enabled ? Math.PI / 12 : null);
  }

  attach(id: string | null, objectRoot: THREE.Object3D | null): void {
    this.selectedId = id;
    if (!id || !objectRoot || !this.callbacks.canEdit()) {
      this.transformControls.detach();
    } else {
      this.transformControls.attach(objectRoot);
      // Cylinders, spheres, and goal marker don't need rotation gizmo; default cleanly
      this.applyModeAxes(this.gizmoMode);
    }
    this.callbacks.onRequestRender();
  }

  detach(): void {
    this.transformControls.detach();
    this.callbacks.onRequestRender();
  }

  private handleDraggingChanged = (event: { value: unknown }): void => {
    const dragging = Boolean(event.value);
    this.isDraggingGizmo = dragging;
    this.callbacks.onDraggingChanged(dragging);
    if (!dragging && this.selectedId && this.transformControls.object) {
      this.emitProposal();
    }
  };

  private handleObjectChange = (): void => {
    if (!this.isDraggingGizmo || !this.selectedId || !this.transformControls.object) return;
    // Keep grounded at y = 0 during planar drag
    this.transformControls.object.position.y = 0;
    this.emitProposal();
  };

  private emitProposal(): void {
    const obj = this.transformControls.object;
    if (!obj || !this.selectedId) return;
    let simX = obj.position.x;
    let simY = -obj.position.z;
    let theta = obj.rotation.y;

    if (this.snapEnabled) {
      const step = ARENA_DEFAULTS.snapStep;
      simX = Math.round(simX / step) * step;
      simY = Math.round(simY / step) * step;
    }

    this.callbacks.onProposeTransform({
      id: this.selectedId,
      x: simX,
      y: simY,
      theta,
    });
  }

  private handleControlVisualChange = (): void => {
    this.callbacks.onRequestRender();
  };

  private handlePointerDown = (event: PointerEvent): void => {
    this.pointerDownPos = { x: event.clientX, y: event.clientY };
  };

  private handlePointerUp = (event: PointerEvent): void => {
    if (event.button !== 0 || this.isDraggingGizmo) return;
    const dist = Math.hypot(
      event.clientX - this.pointerDownPos.x,
      event.clientY - this.pointerDownPos.y
    );
    if (dist > 5) return; // User was orbiting/panning

    const rect = this.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    _ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(_ndc, this.camera);
    const pickables = this.callbacks.getPickableMeshes();
    const hits = this.raycaster.intersectObjects(pickables, true);

    if (hits.length > 0) {
      let cur: THREE.Object3D | null = hits[0].object;
      let pickId: string | null = null;
      while (cur) {
        if (typeof cur.userData?.pickId === 'string') {
          pickId = cur.userData.pickId;
          break;
        }
        cur = cur.parent;
      }
      if (pickId) {
        if (!this.callbacks.canEdit()) {
          this.callbacks.onEditBlocked();
        }
        this.callbacks.onSelect(pickId);
        return;
      }
    }

    this.callbacks.onSelect(null);
  };

  dispose(): void {
    this.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.transformControls.removeEventListener('dragging-changed', this.handleDraggingChanged);
    this.transformControls.removeEventListener('objectChange', this.handleObjectChange);
    this.transformControls.removeEventListener('change', this.handleControlVisualChange);
    this.transformControls.detach();
    this.scene.remove(this.helperObject);
    this.transformControls.dispose();
  }
}
