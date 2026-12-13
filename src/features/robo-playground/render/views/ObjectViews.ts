import * as THREE from 'three';
import { OBJECT_DEFAULTS } from '../../config/defaults';
import type {
  GoalMarkerSpec,
  SceneJSON,
  SceneObject,
  StartMarkerSpec,
} from '../../core/scene/sceneSchema';
import { DisposableRegistry } from '../disposables';
import type { MaterialLibrary } from '../materials';

interface ManagedObjectEntry {
  root: THREE.Group;
  outline: THREE.LineSegments | null;
  geometries: THREE.BufferGeometry[];
}

/**
 * Renders arena obstacles (cuboid, wall, cylinder, sphere) and start/goal markers.
 * Disposes removed/replaced geometries immediately when edited or deleted (Section 12.6).
 */
export class ObjectViews {
  readonly group = new THREE.Group();
  private materials: MaterialLibrary;
  private entries = new Map<string, ManagedObjectEntry>();
  private startGroup = new THREE.Group();
  private goalGroup = new THREE.Group();
  private markerRegistry = new DisposableRegistry();

  private selectedId: string | null = null;

  constructor(materials: MaterialLibrary) {
    this.materials = materials;
    this.group.name = 'ArenaObjects';
    this.group.add(this.startGroup);
    this.group.add(this.goalGroup);
  }

  syncScene(scene: SceneJSON): void {
    // 1. Rebuild start & goal markers
    this.rebuildStartMarker(scene.start);
    this.rebuildGoalMarker(scene.goal);

    // 2. Remove deleted objects immediately
    const activeIds = new Set(scene.objects.map((o) => o.id));
    for (const [id, entry] of Array.from(this.entries.entries())) {
      if (!activeIds.has(id)) {
        this.disposeEntry(id, entry);
      }
    }

    // 3. Upsert objects
    for (const obj of scene.objects) {
      const existing = this.entries.get(obj.id);
      if (existing) {
        this.disposeEntry(obj.id, existing);
      }
      const created = this.buildObjectEntry(obj);
      this.entries.set(obj.id, created);
      this.group.add(created.root);
    }

    this.applySelectionHighlight();
  }

  setSelectedId(id: string | null): void {
    this.selectedId = id;
    this.applySelectionHighlight();
  }

  getObjectRoot(id: string): THREE.Object3D | null {
    if (id === '__start__') return this.startGroup;
    if (id === '__goal__') return this.goalGroup;
    return this.entries.get(id)?.root ?? null;
  }

  getPickableMeshes(): THREE.Object3D[] {
    const pickables: THREE.Object3D[] = [this.startGroup, this.goalGroup];
    for (const entry of this.entries.values()) {
      pickables.push(entry.root);
    }
    return pickables;
  }

  private applySelectionHighlight(): void {
    for (const [id, entry] of this.entries.entries()) {
      if (entry.outline) {
        entry.outline.visible = id === this.selectedId;
      }
    }
  }

  private buildObjectEntry(obj: SceneObject): ManagedObjectEntry {
    const root = new THREE.Group();
    root.name = `Object:${obj.id}`;
    root.userData.pickId = obj.id;
    const geometries: THREE.BufferGeometry[] = [];

    let mainGeo: THREE.BufferGeometry;
    let mesh: THREE.Mesh;

    if (obj.type === 'cuboid') {
      mainGeo = new THREE.BoxGeometry(obj.w, obj.h, obj.d);
      geometries.push(mainGeo);
      mesh = new THREE.Mesh(mainGeo, this.materials.cuboid);
      mesh.position.y = obj.h * 0.5;
      root.position.set(obj.x, 0, -obj.y);
      root.rotation.y = obj.theta;
    } else if (obj.type === 'wall') {
      mainGeo = new THREE.BoxGeometry(obj.length, obj.h, obj.thickness);
      geometries.push(mainGeo);
      mesh = new THREE.Mesh(mainGeo, this.materials.wall);
      mesh.position.y = obj.h * 0.5;
      root.position.set(obj.x, 0, -obj.y);
      root.rotation.y = obj.theta;
    } else if (obj.type === 'cylinder') {
      mainGeo = new THREE.CylinderGeometry(obj.r, obj.r, obj.h, 24);
      geometries.push(mainGeo);
      mesh = new THREE.Mesh(mainGeo, this.materials.cylinder);
      mesh.position.y = obj.h * 0.5;
      root.position.set(obj.x, 0, -obj.y);
    } else {
      mainGeo = new THREE.SphereGeometry(obj.r, 24, 18);
      geometries.push(mainGeo);
      mesh = new THREE.Mesh(mainGeo, this.materials.sphere);
      mesh.position.y = obj.r;
      root.position.set(obj.x, 0, -obj.y);
    }

    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.pickId = obj.id;
    root.add(mesh);

    // Selection wireframe edges
    const edgesGeo = new THREE.EdgesGeometry(mainGeo, 24);
    geometries.push(edgesGeo);
    const outline = new THREE.LineSegments(edgesGeo, this.materials.selectionOutline);
    outline.position.copy(mesh.position);
    outline.scale.setScalar(1.015);
    outline.visible = obj.id === this.selectedId;
    root.add(outline);

    return { root, outline, geometries };
  }

  private rebuildStartMarker(start: StartMarkerSpec): void {
    this.startGroup.clear();
    // Dispose old marker geometries when rebuilding both markers
    const r = OBJECT_DEFAULTS.startMarker.radius;

    this.startGroup.name = 'StartMarker';
    this.startGroup.userData.pickId = '__start__';
    this.startGroup.position.set(start.x, 0, -start.y);
    this.startGroup.rotation.set(0, start.theta, 0);

    const discGeo = this.markerRegistry.track(new THREE.CylinderGeometry(r, r, 0.004, 28));
    const disc = new THREE.Mesh(discGeo, this.materials.startDisc);
    disc.position.y = 0.003;
    disc.userData.pickId = '__start__';
    this.startGroup.add(disc);

    // Heading arrow (+X local)
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(r * 0.8, 0);
    arrowShape.lineTo(-r * 0.35, r * 0.42);
    arrowShape.lineTo(-r * 0.15, 0);
    arrowShape.lineTo(-r * 0.35, -r * 0.42);
    arrowShape.closePath();
    const arrowGeo = this.markerRegistry.track(
      new THREE.ExtrudeGeometry(arrowShape, { depth: 0.005, bevelEnabled: false })
    );
    arrowGeo.rotateX(-Math.PI / 2);
    const arrow = new THREE.Mesh(arrowGeo, this.materials.startArrow);
    arrow.position.y = 0.006;
    arrow.userData.pickId = '__start__';
    this.startGroup.add(arrow);
  }

  private rebuildGoalMarker(goal: GoalMarkerSpec): void {
    this.goalGroup.clear();
    const r = goal.radius;

    this.goalGroup.name = 'GoalMarker';
    this.goalGroup.userData.pickId = '__goal__';
    this.goalGroup.position.set(goal.x, 0, -goal.y);

    const discGeo = this.markerRegistry.track(new THREE.CylinderGeometry(r, r, 0.004, 32));
    const disc = new THREE.Mesh(discGeo, this.materials.goalDisc);
    disc.position.y = 0.003;
    disc.userData.pickId = '__goal__';
    this.goalGroup.add(disc);

    const ringGeo = this.markerRegistry.track(new THREE.TorusGeometry(r, 0.008, 10, 36));
    ringGeo.rotateX(Math.PI / 2);
    const ring = new THREE.Mesh(ringGeo, this.materials.goalRing);
    ring.position.y = 0.008;
    ring.userData.pickId = '__goal__';
    this.goalGroup.add(ring);

    const innerRingGeo = this.markerRegistry.track(
      new THREE.TorusGeometry(r * 0.45, 0.005, 8, 28)
    );
    innerRingGeo.rotateX(Math.PI / 2);
    const innerRing = new THREE.Mesh(innerRingGeo, this.materials.goalRing);
    innerRing.position.y = 0.007;
    innerRing.userData.pickId = '__goal__';
    this.goalGroup.add(innerRing);
  }

  private disposeEntry(id: string, entry: ManagedObjectEntry): void {
    this.group.remove(entry.root);
    for (const geo of entry.geometries) {
      geo.dispose();
    }
    this.entries.delete(id);
  }

  dispose(): void {
    for (const [id, entry] of Array.from(this.entries.entries())) {
      this.disposeEntry(id, entry);
    }
    this.startGroup.clear();
    this.goalGroup.clear();
    this.markerRegistry.disposeAll();
  }
}
