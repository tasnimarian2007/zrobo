import * as THREE from 'three';
import { ARENA_DEFAULTS } from '../../config/defaults';
import type { ArenaSpec } from '../../core/scene/sceneSchema';
import { DisposableRegistry } from '../disposables';
import type { MaterialLibrary } from '../materials';

/**
 * Renders the arena ground plane, 0.5 m major / 0.1 m minor grid,
 * four visible perimeter boundary walls, and toggleable axes helper.
 */
export class GridAndAxes {
  readonly group = new THREE.Group();
  private materials: MaterialLibrary;
  private registry = new DisposableRegistry();
  private gridGroup = new THREE.Group();
  private axesGroup = new THREE.Group();
  private floorMesh: THREE.Mesh | null = null;
  private wallsGroup = new THREE.Group();

  private gridVisible = true;
  private axesVisible = true;

  constructor(materials: MaterialLibrary) {
    this.materials = materials;
    this.group.name = 'ArenaEnvironment';
    this.group.add(this.gridGroup);
    this.group.add(this.wallsGroup);
    this.group.add(this.axesGroup);
  }

  rebuild(arena: ArenaSpec): void {
    this.clearDynamic();

    const { width, depth } = arena;
    const halfW = width * 0.5;
    const halfD = depth * 0.5;

    // 1. Ground plane (slightly below y=0? No, keep floor at y=0, grid/markers offset slightly up with polygonOffset)
    this.materials.floorTexture.repeat.set(width, depth);
    const floorGeo = this.registry.track(new THREE.PlaneGeometry(width, depth));
    floorGeo.rotateX(-Math.PI / 2);
    const floor = new THREE.Mesh(floorGeo, this.materials.floor);
    floor.receiveShadow = true;
    floor.position.y = 0;
    this.floorMesh = floor;
    this.group.add(floor);

    // 2. Crisp 0.5 m major / 0.1 m minor grid lines
    const minorVerts: number[] = [];
    const majorVerts: number[] = [];
    const minorStep = ARENA_DEFAULTS.minorGridStep;
    const majorStep = ARENA_DEFAULTS.majorGridStep;
    const yGrid = 0.0015;

    const pushLine = (arr: number[], x1: number, z1: number, x2: number, z2: number) => {
      arr.push(x1, yGrid, z1, x2, yGrid, z2);
    };

    const countX = Math.round(width / minorStep);
    for (let i = 0; i <= countX; i++) {
      const x = -halfW + i * minorStep;
      const isMajor = Math.abs(Math.round(x / majorStep) * majorStep - x) < 1e-4;
      pushLine(isMajor ? majorVerts : minorVerts, x, -halfD, x, halfD);
    }

    const countZ = Math.round(depth / minorStep);
    for (let i = 0; i <= countZ; i++) {
      const z = -halfD + i * minorStep;
      const isMajor = Math.abs(Math.round(z / majorStep) * majorStep - z) < 1e-4;
      pushLine(isMajor ? majorVerts : minorVerts, -halfW, z, halfW, z);
    }

    const minorGeo = this.registry.track(new THREE.BufferGeometry());
    minorGeo.setAttribute('position', new THREE.Float32BufferAttribute(minorVerts, 3));
    const minorMat = this.registry.track(
      new THREE.LineBasicMaterial({
        color: 0x263144,
        transparent: true,
        opacity: 0.48,
      })
    );
    const minorLines = new THREE.LineSegments(minorGeo, minorMat);
    this.gridGroup.add(minorLines);

    const majorGeo = this.registry.track(new THREE.BufferGeometry());
    majorGeo.setAttribute('position', new THREE.Float32BufferAttribute(majorVerts, 3));
    const majorMat = this.registry.track(
      new THREE.LineBasicMaterial({
        color: 0x3b4b68,
        transparent: true,
        opacity: 0.85,
      })
    );
    const majorLines = new THREE.LineSegments(majorGeo, majorMat);
    this.gridGroup.add(majorLines);

    // 3. Visible perimeter boundary walls (outside [-W/2, W/2] x [-D/2, D/2])
    const t = ARENA_DEFAULTS.wallThickness;
    const h = ARENA_DEFAULTS.wallHeight;
    const halfT = t * 0.5;

    const wallSpecs = [
      { x: 0, z: -(halfD + halfT), w: width + t * 2, d: t }, // North (+sim y -> -three z)
      { x: 0, z: halfD + halfT, w: width + t * 2, d: t },    // South (-sim y -> +three z)
      { x: halfW + halfT, z: 0, w: t, d: depth },            // East (+sim x -> +three x)
      { x: -(halfW + halfT), z: 0, w: t, d: depth },         // West (-sim x -> -three x)
    ];

    for (const ws of wallSpecs) {
      const wGeo = this.registry.track(new THREE.BoxGeometry(ws.w, h, ws.d));
      const mesh = new THREE.Mesh(wGeo, this.materials.boundaryWall);
      mesh.position.set(ws.x, h * 0.5, ws.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.wallsGroup.add(mesh);

      // Clean metallic accent cap along inner top edge
      const trimGeo = this.registry.track(new THREE.BoxGeometry(ws.w, 0.014, ws.d * 0.35));
      const trim = new THREE.Mesh(trimGeo, this.materials.boundaryTrim);
      trim.position.set(ws.x, h + 0.007, ws.z);
      this.wallsGroup.add(trim);
    }

    // 4. Axes helper at origin (Three.js +X red = Sim +x, Three.js +Z blue = Sim -y, plus Sim +y indicator)
    const axisLen = 0.65;
    const axesHelper = new THREE.AxesHelper(axisLen);
    axesHelper.position.set(0, 0.006, 0);
    this.axesGroup.add(axesHelper);

    this.gridGroup.visible = this.gridVisible;
    this.axesGroup.visible = this.axesVisible;
  }

  setGridVisible(visible: boolean): void {
    this.gridVisible = visible;
    this.gridGroup.visible = visible;
  }

  setAxesVisible(visible: boolean): void {
    this.axesVisible = visible;
    this.axesGroup.visible = visible;
  }

  private clearDynamic(): void {
    if (this.floorMesh) {
      this.group.remove(this.floorMesh);
      this.floorMesh = null;
    }
    this.gridGroup.clear();
    this.wallsGroup.clear();
    this.axesGroup.clear();
    this.registry.disposeAll();
  }

  dispose(): void {
    this.clearDynamic();
  }
}
