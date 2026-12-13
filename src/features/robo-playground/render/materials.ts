import * as THREE from 'three';
import { DisposableRegistry } from './disposables';

export type QualityLevel = 'high' | 'medium' | 'low';

/**
 * Creates a procedural dark robotics workshop floor texture using an offscreen 2D canvas.
 * Zero external image dependencies; uses SRGBColorSpace and max anisotropy.
 */
function createArenaFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#151a24';
    ctx.fillRect(0, 0, size, size);

    // Subtle matte micro-speckle texture for studio realism
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const hash = ((x * 73856093) ^ (y * 19349663)) & 255;
        const delta = (hash % 9) - 4;
        const r = 21 + delta;
        const g = 26 + delta;
        const b = 36 + delta;
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }

    // Subtle tile seam
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  return tex;
}

/**
 * Creates a soft radial contact shadow texture for grounding the robot on the floor.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.12,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
    grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.24)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Shared studio PBR material cache disposed cleanly once at unmount.
 */
export class MaterialLibrary {
  readonly registry = new DisposableRegistry();

  readonly floorTexture: THREE.CanvasTexture;
  readonly contactShadowTexture: THREE.CanvasTexture;

  readonly floor: THREE.MeshStandardMaterial;
  readonly boundaryWall: THREE.MeshStandardMaterial;
  readonly boundaryTrim: THREE.MeshStandardMaterial;

  // Robot composite PBR materials (varied roughness & metalness)
  readonly chassisBody: THREE.MeshStandardMaterial;
  readonly chassisTopPlate: THREE.MeshStandardMaterial;
  readonly pcbBoard: THREE.MeshStandardMaterial;
  readonly copperAccent: THREE.MeshStandardMaterial;
  readonly frontBumper: THREE.MeshStandardMaterial;
  readonly wheelTire: THREE.MeshStandardMaterial;
  readonly wheelHub: THREE.MeshStandardMaterial;
  readonly wheelSpoke: THREE.MeshStandardMaterial;
  readonly metalSteel: THREE.MeshStandardMaterial;
  readonly mountMarker: THREE.MeshStandardMaterial;
  readonly sensorHousing: THREE.MeshStandardMaterial;
  readonly sensorTransducer: THREE.MeshStandardMaterial;
  readonly contactShadow: THREE.MeshBasicMaterial;
  readonly collisionRing: THREE.MeshBasicMaterial;

  // Scene objects
  readonly cuboid: THREE.MeshStandardMaterial;
  readonly wall: THREE.MeshStandardMaterial;
  readonly cylinder: THREE.MeshStandardMaterial;
  readonly sphere: THREE.MeshStandardMaterial;
  readonly startDisc: THREE.MeshStandardMaterial;
  readonly startArrow: THREE.MeshStandardMaterial;
  readonly goalDisc: THREE.MeshStandardMaterial;
  readonly goalRing: THREE.MeshStandardMaterial;
  readonly selectionOutline: THREE.LineBasicMaterial;

  // Sensor beam
  readonly sensorBeam: THREE.MeshBasicMaterial;
  readonly sensorRay: THREE.LineBasicMaterial;
  readonly sensorHit: THREE.MeshBasicMaterial;

  constructor(maxAnisotropy: number) {
    this.floorTexture = this.registry.track(createArenaFloorTexture(maxAnisotropy));
    this.contactShadowTexture = this.registry.track(createContactShadowTexture());

    this.floor = this.registry.track(
      new THREE.MeshStandardMaterial({
        map: this.floorTexture,
        roughness: 0.86,
        metalness: 0.08,
      })
    );

    this.boundaryWall = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x263042,
        roughness: 0.55,
        metalness: 0.35,
      })
    );

    this.boundaryTrim = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        roughness: 0.35,
        metalness: 0.65,
      })
    );

    // Robot materials (distinct roughness deltas >= 0.25 between adjacent parts)
    this.chassisBody = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x1e2636,
        roughness: 0.34,
        metalness: 0.62,
      })
    );

    this.chassisTopPlate = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x2c364b,
        roughness: 0.42,
        metalness: 0.48,
      })
    );

    this.pcbBoard = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x14533c,
        roughness: 0.68,
        metalness: 0.12,
      })
    );

    this.copperAccent = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0xd99b43,
        roughness: 0.22,
        metalness: 0.88,
      })
    );

    this.frontBumper = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        roughness: 0.38,
        metalness: 0.22,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.2,
      })
    );

    this.wheelTire = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x16191f,
        roughness: 0.92,
        metalness: 0.04,
      })
    );

    this.wheelHub = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.25,
        metalness: 0.82,
      })
    );

    this.wheelSpoke = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        roughness: 0.35,
        metalness: 0.3,
      })
    );

    this.metalSteel = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0xd8dee9,
        roughness: 0.18,
        metalness: 0.92,
      })
    );

    this.mountMarker = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x64748b,
        roughness: 0.45,
        metalness: 0.55,
      })
    );

    this.sensorHousing = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        roughness: 0.52,
        metalness: 0.18,
      })
    );

    this.sensorTransducer = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.2,
        metalness: 0.9,
      })
    );

    this.contactShadow = this.registry.track(
      new THREE.MeshBasicMaterial({
        map: this.contactShadowTexture,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      })
    );

    this.collisionRing = this.registry.track(
      new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    // Arena obstacles
    this.cuboid = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughness: 0.52,
        metalness: 0.22,
      })
    );

    this.wall = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x38455c,
        roughness: 0.46,
        metalness: 0.3,
      })
    );

    this.cylinder = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.42,
        metalness: 0.28,
      })
    );

    this.sphere = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.32,
        metalness: 0.35,
      })
    );

    this.startDisc = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        roughness: 0.5,
        metalness: 0.2,
        transparent: true,
        opacity: 0.55,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );

    this.startArrow = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        roughness: 0.35,
        metalness: 0.3,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.35,
      })
    );

    this.goalDisc = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.45,
        metalness: 0.15,
        transparent: true,
        opacity: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );

    this.goalRing = this.registry.track(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        roughness: 0.3,
        metalness: 0.3,
        emissive: 0x059669,
        emissiveIntensity: 0.4,
      })
    );

    this.selectionOutline = this.registry.track(
      new THREE.LineBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.95,
      })
    );

    // Sensor visualization
    this.sensorBeam = this.registry.track(
      new THREE.MeshBasicMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    this.sensorRay = this.registry.track(
      new THREE.LineBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.85,
      })
    );

    this.sensorHit = this.registry.track(
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
      })
    );
  }

  dispose(): void {
    this.registry.disposeAll();
  }
}
