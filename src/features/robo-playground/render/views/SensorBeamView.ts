import * as THREE from 'three';
import { degToRad } from '../../core/math/angles';
import type { UltrasonicSensorConfig } from '../../core/sensors/sensorTypes';
import type { SensorReading } from '../../core/types';
import { DisposableRegistry } from '../disposables';
import type { MaterialLibrary, QualityLevel } from '../materials';

/**
 * Renders the ultrasonic sensor beam fan, center ray line, and amber hit marker (Section 11.5).
 * Beam fan geometry is regenerated ONLY when maxRange, beamHalfAngleDeg, or quality changes.
 */
export class SensorBeamView {
  readonly group = new THREE.Group();
  private materials: MaterialLibrary;
  private registry = new DisposableRegistry();

  private fanMesh: THREE.Mesh | null = null;
  private fanGeo: THREE.BufferGeometry | null = null;
  private rayLine: THREE.Line;
  private rayPositions: Float32Array;
  private hitMarker: THREE.Mesh;

  private lastMaxRange = -1;
  private lastHalfAngleDeg = -1;
  private lastQuality: QualityLevel = 'high';

  constructor(materials: MaterialLibrary) {
    this.materials = materials;
    this.group.name = 'UltrasonicBeam';

    // Center ray line (2 points: origin -> endpoint)
    this.rayPositions = new Float32Array(6);
    const rayGeo = this.registry.track(new THREE.BufferGeometry());
    rayGeo.setAttribute('position', new THREE.BufferAttribute(this.rayPositions, 3));
    this.rayLine = new THREE.Line(rayGeo, this.materials.sensorRay);
    this.rayLine.frustumCulled = false;
    this.group.add(this.rayLine);

    // Amber hit marker sphere
    const hitGeo = this.registry.track(new THREE.SphereGeometry(0.022, 14, 10));
    this.hitMarker = new THREE.Mesh(hitGeo, this.materials.sensorHit);
    this.hitMarker.visible = false;
    this.group.add(this.hitMarker);
  }

  private ensureFanGeometry(
    maxRange: number,
    halfAngleDeg: number,
    quality: QualityLevel
  ): void {
    if (
      Math.abs(maxRange - this.lastMaxRange) < 1e-6 &&
      Math.abs(halfAngleDeg - this.lastHalfAngleDeg) < 1e-6 &&
      quality === this.lastQuality &&
      this.fanMesh
    ) {
      return;
    }

    if (this.fanMesh) {
      this.group.remove(this.fanMesh);
      this.fanMesh = null;
    }
    if (this.fanGeo) {
      this.registry.untrackAndDispose(this.fanGeo);
      this.fanGeo = null;
    }

    this.lastMaxRange = maxRange;
    this.lastHalfAngleDeg = halfAngleDeg;
    this.lastQuality = quality;

    const segments = quality === 'low' ? 8 : 20;
    const halfRad = degToRad(halfAngleDeg);

    // Build a flat wedge in XZ plane along local +X from -halfRad to +halfRad
    // Normative: sim angle +a -> Three.js (cos a, 0, -sin a)
    const verts: number[] = [];
    for (let i = 0; i < segments; i++) {
      const a0 = -halfRad + (2 * halfRad * i) / segments;
      const a1 = -halfRad + (2 * halfRad * (i + 1)) / segments;
      verts.push(
        0, 0, 0,
        Math.cos(a0) * maxRange, 0, -Math.sin(a0) * maxRange,
        Math.cos(a1) * maxRange, 0, -Math.sin(a1) * maxRange
      );
    }

    this.fanGeo = this.registry.track(new THREE.BufferGeometry());
    this.fanGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    this.fanMesh = new THREE.Mesh(this.fanGeo, this.materials.sensorBeam);
    this.group.add(this.fanMesh);
  }

  sync(
    config: UltrasonicSensorConfig | undefined,
    reading: SensorReading | undefined,
    quality: QualityLevel
  ): void {
    if (!config || !config.enabled || !config.showBeam || !reading) {
      this.group.visible = false;
      return;
    }

    this.group.visible = true;
    this.ensureFanGeometry(config.maxRange, config.beamHalfAngleDeg, quality);

    const y = config.mount.z;
    const ox = reading.origin.x;
    const oz = -reading.origin.y;

    if (this.fanMesh) {
      this.fanMesh.position.set(ox, y, oz);
      this.fanMesh.rotation.set(0, reading.heading, 0);
    }

    // Center ray endpoint: hitPoint if hit, otherwise maxRange along heading
    let ex: number;
    let ez: number;
    if ((reading.status === 'OK' || reading.status === 'TOO_CLOSE') && reading.hitPoint) {
      ex = reading.hitPoint.x;
      ez = -reading.hitPoint.y;
      this.hitMarker.visible = true;
      this.hitMarker.position.set(ex, y, ez);
    } else {
      ex = reading.origin.x + Math.cos(reading.heading) * config.maxRange;
      ez = -(reading.origin.y + Math.sin(reading.heading) * config.maxRange);
      this.hitMarker.visible = false;
    }

    this.rayPositions[0] = ox;
    this.rayPositions[1] = y;
    this.rayPositions[2] = oz;
    this.rayPositions[3] = ex;
    this.rayPositions[4] = y;
    this.rayPositions[5] = ez;
    (this.rayLine.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }

  dispose(): void {
    this.group.clear();
    this.fanMesh = null;
    this.fanGeo = null;
    this.registry.disposeAll();
  }
}
