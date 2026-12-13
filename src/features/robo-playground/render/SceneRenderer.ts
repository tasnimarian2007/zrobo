import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { SceneJSON } from '../core/scene/sceneSchema';
import type { UltrasonicSensorConfig } from '../core/sensors/sensorTypes';
import type { SimSnapshot } from '../core/types';
import { CameraRig, type CameraMode } from './CameraRig';
import { DisposableRegistry } from './disposables';
import { EditorGizmos, type GizmoMode, type ProposedObjectTransform } from './EditorGizmos';
import { MaterialLibrary, type QualityLevel } from './materials';
import { GridAndAxes } from './views/GridAndAxes';
import { ObjectViews } from './views/ObjectViews';
import { RobotView } from './views/RobotView';
import { SensorBeamView } from './views/SensorBeamView';

export interface SceneRendererCallbacks {
  stepSimulation: (frameDt: number) => {
    snapshot: SimSnapshot;
    alpha: number;
    sensorConfig?: UltrasonicSensorConfig;
    isRunning: boolean;
  };
  onSelectObject: (id: string | null) => void;
  onProposeTransform: (proposal: ProposedObjectTransform) => void;
  canEdit: () => boolean;
  onEditBlocked: () => void;
  onWebGLContextLost: () => void;
  onWebGLContextRestored: () => void;
  onSuggestLowQuality: () => void;
}

/**
 * Detects software WebGL renderers (SwiftShader, llvmpipe, WARP) from the GPU string.
 * Used strictly to scale rendering cost (pixel ratio, shadows, pacing), never scene logic.
 */
function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Imperative Three.js renderer owning WebGLRenderer, studio lighting, RoomEnvironment,
 * views, camera rig, gizmos, ResizeObserver, IntersectionObserver, and complete disposal.
 */
export class SceneRenderer {
  private container: HTMLElement;
  private callbacks: SceneRendererCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private keyLight: THREE.DirectionalLight;
  private materials: MaterialLibrary;
  private registry = new DisposableRegistry();

  private gridAndAxes: GridAndAxes;
  private robotView: RobotView;
  private objectViews: ObjectViews;
  private sensorBeamView: SensorBeamView;
  private cameraRig: CameraRig;
  private gizmos: EditorGizmos;

  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;

  private quality: QualityLevel = 'high';
  private isDisposed = false;
  private isVisibleInViewport = true;
  private isTabHidden = false;
  private isRunning = false;
  private selectedId: string | null = null;

  private frameHandle = 0;
  private isTimerHandle = false;
  private renderBusy = false;
  private renderDirty = false;
  private lastFrameTimeMs = 0;

  // Performance monitor for Low-quality auto-suggestion (>24 ms for 3 seconds)
  private slowFrameAccumSec = 0;
  private lowQualitySuggested = false;

  private lastScene: SceneJSON | null = null;

  constructor(container: HTMLElement, callbacks: SceneRendererCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );

    const canvas = this.renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    this.container.appendChild(canvas);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0d1118);
    this.scene.fog = new THREE.FogExp2(0x0d1118, 0.042);

    // Procedural studio environment map (RoomEnvironment) for realistic metallic reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Balanced 3-point studio lighting rig (warm key + cool hemisphere fill + crisp rim)
    const hemi = new THREE.HemisphereLight(0xc7d8ff, 0x161b26, 0.72);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight(0xfff5e4, 1.45);
    this.keyLight.position.set(4.5, 7.5, 4.0);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 22;
    this.keyLight.shadow.camera.left = -6;
    this.keyLight.shadow.camera.right = 6;
    this.keyLight.shadow.camera.top = 6;
    this.keyLight.shadow.camera.bottom = -6;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    rimLight.position.set(-5.0, 4.0, -4.5);
    this.scene.add(rimLight);

    // Materials & Views
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.materials = new MaterialLibrary(maxAniso);

    this.gridAndAxes = new GridAndAxes(this.materials);
    this.robotView = new RobotView(this.materials);
    this.objectViews = new ObjectViews(this.materials);
    this.sensorBeamView = new SensorBeamView(this.materials);

    this.scene.add(this.gridAndAxes.group);
    this.scene.add(this.objectViews.group);
    this.scene.add(this.robotView.group);
    this.scene.add(this.sensorBeamView.group);

    this.cameraRig = new CameraRig(
      canvas,
      width / height,
      this.isSoftwareGl,
      () => this.requestRender()
    );

    this.gizmos = new EditorGizmos(this.cameraRig.camera, canvas, this.scene, {
      getPickableMeshes: () => this.objectViews.getPickableMeshes(),
      onSelect: (id) => this.callbacks.onSelectObject(id),
      onProposeTransform: (p) => this.callbacks.onProposeTransform(p),
      onDraggingChanged: (dragging) => {
        this.cameraRig.setEnabled(!dragging);
      },
      onRequestRender: () => this.requestRender(),
      canEdit: () => this.callbacks.canEdit(),
      onEditBlocked: () => this.callbacks.onEditBlocked(),
    });

    // Context loss & restore handlers
    canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored, false);

    // ResizeObserver on container (Section 12.7)
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.container);
    }

    // IntersectionObserver pauses rendering when scrolled off-screen (Section 12.4)
    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          this.isVisibleInViewport = entry ? entry.isIntersecting : true;
          if (this.isVisibleInViewport && !this.isTabHidden) {
            this.requestRender();
          }
        },
        { threshold: 0.01 }
      );
      this.intersectionObserver.observe(this.container);
    }

    // Pre-warm shaders on GPU devices (skip on software GL)
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.cameraRig.camera);
    }
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.cancelScheduledFrame();
    this.callbacks.onWebGLContextLost();
  };

  private handleContextRestored = (): void => {
    if (this.lastScene) {
      this.syncScene(this.lastScene, false);
    }
    this.callbacks.onWebGLContextRestored();
    this.requestRender();
  };

  private handleResize(): void {
    if (this.isDisposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.cameraRig.setAspect(width / height);
    this.renderer.setSize(width, height, false);
    this.requestRender();
  }

  syncScene(scene: SceneJSON, resetCamera = false): void {
    this.lastScene = scene;
    this.gridAndAxes.rebuild(scene.arena);
    this.objectViews.syncScene(scene);
    this.cameraRig.applyArenaBounds(scene.arena, resetCamera);

    // Re-attach gizmo to newly rebuilt root if an object is selected
    if (this.selectedId) {
      const root = this.objectViews.getObjectRoot(this.selectedId);
      this.gizmos.attach(this.selectedId, root);
    }
    this.requestRender();
  }

  setSelectedObject(id: string | null): void {
    this.selectedId = id;
    this.objectViews.setSelectedId(id);
    if (id) {
      const root = this.objectViews.getObjectRoot(id);
      this.gizmos.attach(id, root);
    } else {
      this.gizmos.detach();
    }
    this.requestRender();
  }

  setGizmoMode(mode: GizmoMode): void {
    this.gizmos.setMode(mode);
  }

  setSnapEnabled(enabled: boolean): void {
    this.gizmos.setSnapEnabled(enabled);
  }

  setGridVisible(visible: boolean): void {
    this.gridAndAxes.setGridVisible(visible);
    this.requestRender();
  }

  setAxesVisible(visible: boolean): void {
    this.gridAndAxes.setAxesVisible(visible);
    this.requestRender();
  }

  setCameraMode(mode: CameraMode, robotPose?: { x: number; y: number; theta: number }): void {
    this.cameraRig.setMode(mode, robotPose);
    this.requestRender();
  }

  setQuality(quality: QualityLevel): void {
    this.quality = quality;
    const dpr = window.devicePixelRatio || 1;
    if (this.isSoftwareGl || quality === 'low') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.keyLight.castShadow = false;
    } else if (quality === 'medium') {
      this.renderer.setPixelRatio(Math.min(dpr, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.keyLight.castShadow = true;
    } else {
      this.renderer.setPixelRatio(Math.min(dpr, 2));
      this.renderer.shadowMap.enabled = true;
      this.keyLight.castShadow = true;
    }
    this.renderer.shadowMap.needsUpdate = true;
    this.requestRender();
  }

  setRunning(running: boolean): void {
    this.isRunning = running;
    if (running) {
      this.gizmos.detach();
      this.lastFrameTimeMs = performance.now();
      this.requestRender();
    } else {
      if (this.selectedId) {
        const root = this.objectViews.getObjectRoot(this.selectedId);
        this.gizmos.attach(this.selectedId, root);
      }
      this.requestRender();
    }
  }

  setTabHidden(hidden: boolean): void {
    this.isTabHidden = hidden;
    if (hidden) {
      this.cancelScheduledFrame();
    } else {
      this.lastFrameTimeMs = performance.now();
      this.requestRender();
    }
  }

  getMemoryInfo(): { geometries: number; textures: number } {
    return {
      geometries: this.renderer.info.memory.geometries,
      textures: this.renderer.info.memory.textures,
    };
  }

  private cancelScheduledFrame(): void {
    if (this.frameHandle) {
      if (this.isTimerHandle) {
        window.clearTimeout(this.frameHandle);
      } else {
        cancelAnimationFrame(this.frameHandle);
      }
      this.frameHandle = 0;
      this.isTimerHandle = false;
    }
    this.renderBusy = false;
  }

  /**
   * Software-WebGL fence pacing so CPU drawing never starves the browser main thread.
   */
  private afterSoftwareDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.isTimerHandle = true;
      this.frameHandle = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.isDisposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.isTimerHandle = true;
        this.frameHandle = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.isTimerHandle = true;
        this.frameHandle = window.setTimeout(cb, 80);
      }
    };
    this.isTimerHandle = true;
    this.frameHandle = window.setTimeout(poll, 5);
  }

  /**
   * Coalesced render-on-demand scheduler; loops continuously only when simulation is RUNNING
   * or a camera preset transition is active.
   */
  requestRender(): void {
    if (this.isDisposed || this.isTabHidden || !this.isVisibleInViewport) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.isTimerHandle = false;
    this.frameHandle = requestAnimationFrame(this.executeFrame);
  }

  private executeFrame = (nowMs: number): void => {
    if (this.isDisposed || this.isTabHidden || !this.isVisibleInViewport) {
      this.renderBusy = false;
      return;
    }

    this.renderDirty = false;
    const rawDt = this.lastFrameTimeMs > 0 ? (nowMs - this.lastFrameTimeMs) / 1000 : 1 / 60;
    this.lastFrameTimeMs = nowMs;
    const clampedDt = Math.min(Math.max(rawDt, 0.001), 0.1);

    const frameStart = performance.now();

    // Advance simulation & fetch interpolated pose snapshot
    const stepOut = this.callbacks.stepSimulation(clampedDt);
    this.isRunning = stepOut.isRunning;

    const interpPose = this.robotView.syncFromSnapshot(
      stepOut.snapshot,
      stepOut.alpha,
      clampedDt
    );

    if (stepOut.sensorConfig) {
      this.robotView.updateSensorMount(
        stepOut.sensorConfig.mount,
        stepOut.sensorConfig.enabled
      );
      const reading = stepOut.snapshot.sensors[stepOut.sensorConfig.id];
      this.sensorBeamView.sync(stepOut.sensorConfig, reading, this.quality);
    }

    const camMoved = this.cameraRig.update(clampedDt, interpPose);

    this.renderer.render(this.scene, this.cameraRig.camera);

    const drawMs = performance.now() - frameStart;
    if (!this.isSoftwareGl && this.quality !== 'low' && !this.lowQualitySuggested && this.isRunning) {
      if (drawMs > 24) {
        this.slowFrameAccumSec += clampedDt;
        if (this.slowFrameAccumSec >= 3.0) {
          this.lowQualitySuggested = true;
          this.callbacks.onSuggestLowQuality();
        }
      } else {
        this.slowFrameAccumSec = Math.max(0, this.slowFrameAccumSec - clampedDt);
      }
    }

    const needsNextFrame =
      this.isRunning ||
      camMoved ||
      this.cameraRig.isAnimating() ||
      stepOut.snapshot.contacts.length > 0 ||
      this.renderDirty;

    const finish = () => {
      this.renderBusy = false;
      if (needsNextFrame && !this.isDisposed && !this.isTabHidden && this.isVisibleInViewport) {
        this.requestRender();
      }
    };

    if (this.isSoftwareGl) {
      this.afterSoftwareDraw(finish);
    } else {
      finish();
    }
  };

  dispose(): void {
    if (this.isDisposed) return;
    this.isDisposed = true;
    this.cancelScheduledFrame();

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.intersectionObserver?.disconnect();
    this.intersectionObserver = null;

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('webglcontextlost', this.handleContextLost, false);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored, false);

    this.gizmos.dispose();
    this.cameraRig.dispose();
    this.sensorBeamView.dispose();
    this.objectViews.dispose();
    this.robotView.dispose();
    this.gridAndAxes.dispose();
    this.materials.dispose();
    this.registry.disposeAll();

    if (this.envRenderTarget) {
      this.envRenderTarget.dispose();
      this.envRenderTarget = null;
    }
    this.scene.environment = null;
    this.scene.clear();

    this.renderer.dispose();
    try {
      this.renderer.forceContextLoss();
    } catch {
      // ignore if context already lost
    }
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
