import * as THREE from 'three';
import {
  DEFAULT_ROBOT_CONFIG,
  NAMED_SENSOR_MOUNTS,
  type DifferentialDriveConfig,
} from '../../config/defaults';
import { lerpAngle } from '../../core/math/angles';
import { lerp } from '../../core/math/vec2';
import type { SensorMountConfig } from '../../core/sensors/sensorTypes';
import type { Pose, SimSnapshot } from '../../core/types';
import { DisposableRegistry } from '../disposables';
import type { MaterialLibrary } from '../materials';

/**
 * Composite 10-part procedural differential-drive rover mesh.
 * Reads simulation snapshots only; never mutates simulation state.
 * Wheel rotations derive strictly from engine phiL / phiR.
 */
export class RobotView {
  readonly group = new THREE.Group();
  private materials: MaterialLibrary;
  private registry = new DisposableRegistry();

  private leftWheelPivot = new THREE.Group();
  private rightWheelPivot = new THREE.Group();
  private ultrasonicPod = new THREE.Group();
  private collisionRingMesh: THREE.Mesh;
  private chassisGroup = new THREE.Group();

  private currentConfig: DifferentialDriveConfig = { ...DEFAULT_ROBOT_CONFIG };
  private collisionFlashIntensity = 0;

  constructor(materials: MaterialLibrary) {
    this.materials = materials;
    this.group.name = 'DifferentialDriveRover';
    this.group.add(this.chassisGroup);

    // Collision flash ring around chassis perimeter
    const ringGeo = this.registry.track(new THREE.RingGeometry(0.13, 0.148, 36));
    ringGeo.rotateX(-Math.PI / 2);
    this.collisionRingMesh = new THREE.Mesh(ringGeo, this.materials.collisionRing);
    this.collisionRingMesh.position.y = 0.005;
    this.group.add(this.collisionRingMesh);

    this.buildRover(this.currentConfig);
  }

  private buildRover(cfg: DifferentialDriveConfig): void {
    this.chassisGroup.clear();
    this.leftWheelPivot.clear();
    this.rightWheelPivot.clear();
    this.ultrasonicPod.clear();

    const r = cfg.wheelRadius;
    const L = cfg.trackWidth;
    const len = cfg.chassisLength;
    const wid = cfg.chassisWidth;
    const h = cfg.chassisHeight;

    // Ground clearance: wheel bottom at y=0, axle at y=r, chassis bottom slightly below axle
    const chassisBottom = Math.max(0.014, r * 0.52);
    const mainDeckH = h * 0.56;
    const deckCenterY = chassisBottom + mainDeckH * 0.5;

    // 0. Contact shadow disc grounded at y = 0.002
    const shadowGeo = this.registry.track(new THREE.PlaneGeometry(len * 1.45, (L + 0.05) * 1.4));
    shadowGeo.rotateX(-Math.PI / 2);
    const shadow = new THREE.Mesh(shadowGeo, this.materials.contactShadow);
    shadow.position.set(0, 0.002, 0);
    this.chassisGroup.add(shadow);

    // 1. Primary silhouette: beveled chassis lower deck (ExtrudeGeometry)
    const shape = new THREE.Shape();
    const hx = len * 0.5;
    const hz = wid * 0.5;
    const chamfer = 0.022;
    shape.moveTo(-hx + chamfer, -hz);
    shape.lineTo(hx - chamfer, -hz);
    shape.lineTo(hx, -hz + chamfer);
    shape.lineTo(hx, hz - chamfer);
    shape.lineTo(hx - chamfer, hz);
    shape.lineTo(-hx + chamfer, hz);
    shape.lineTo(-hx, hz - chamfer);
    shape.lineTo(-hx, -hz + chamfer);
    shape.closePath();

    const deckGeo = this.registry.track(
      new THREE.ExtrudeGeometry(shape, {
        depth: mainDeckH,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 2,
      })
    );
    deckGeo.rotateX(-Math.PI / 2);
    const mainDeck = new THREE.Mesh(deckGeo, this.materials.chassisBody);
    mainDeck.position.set(0, chassisBottom, 0);
    mainDeck.castShadow = true;
    mainDeck.receiveShadow = true;
    this.chassisGroup.add(mainDeck);

    // 2. Upper electronics canopy / top plate
    const topPlateGeo = this.registry.track(
      new THREE.BoxGeometry(len * 0.78, h * 0.2, wid * 0.82)
    );
    const topPlate = new THREE.Mesh(topPlateGeo, this.materials.chassisTopPlate);
    topPlate.position.set(-0.008, chassisBottom + mainDeckH + h * 0.14, 0);
    topPlate.castShadow = true;
    topPlate.receiveShadow = true;
    this.chassisGroup.add(topPlate);

    // 3. Microcontroller PCB deck + brass standoffs + copper IC chip
    const pcbGeo = this.registry.track(new THREE.BoxGeometry(len * 0.52, 0.005, wid * 0.62));
    const pcb = new THREE.Mesh(pcbGeo, this.materials.pcbBoard);
    pcb.position.set(-0.01, chassisBottom + mainDeckH + h * 0.25 + 0.003, 0);
    this.chassisGroup.add(pcb);

    const icGeo = this.registry.track(new THREE.BoxGeometry(0.028, 0.005, 0.028));
    const ic = new THREE.Mesh(icGeo, this.materials.copperAccent);
    ic.position.set(-0.015, chassisBottom + mainDeckH + h * 0.25 + 0.007, 0);
    this.chassisGroup.add(ic);

    const standoffGeo = this.registry.track(new THREE.CylinderGeometry(0.0035, 0.0035, h * 0.18, 8));
    const standoffOffsets = [
      [-len * 0.24, -wid * 0.28],
      [-len * 0.24, wid * 0.28],
      [len * 0.22, -wid * 0.28],
      [len * 0.22, wid * 0.28],
    ];
    for (const [sx, sz] of standoffOffsets) {
      const post = new THREE.Mesh(standoffGeo, this.materials.copperAccent);
      post.position.set(sx, chassisBottom + mainDeckH + h * 0.09, sz);
      this.chassisGroup.add(post);
    }

    // 4. Front bumper & unmistakable directional chevron arrow (+X forward)
    const bumperGeo = this.registry.track(new THREE.BoxGeometry(0.014, mainDeckH * 0.65, wid * 0.78));
    const bumper = new THREE.Mesh(bumperGeo, this.materials.frontBumper);
    bumper.position.set(hx + 0.004, deckCenterY, 0);
    bumper.castShadow = true;
    this.chassisGroup.add(bumper);

    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0.036, 0);
    arrowShape.lineTo(-0.014, 0.026);
    arrowShape.lineTo(-0.004, 0);
    arrowShape.lineTo(-0.014, -0.026);
    arrowShape.closePath();
    const arrowGeo = this.registry.track(
      new THREE.ExtrudeGeometry(arrowShape, {
        depth: 0.004,
        bevelEnabled: false,
      })
    );
    arrowGeo.rotateX(-Math.PI / 2);
    const arrowMesh = new THREE.Mesh(arrowGeo, this.materials.frontBumper);
    arrowMesh.position.set(hx * 0.48, chassisBottom + mainDeckH + h * 0.25 + 0.004, 0);
    this.chassisGroup.add(arrowMesh);

    // 5. Drive axle shaft & motor housings
    const axleGeo = this.registry.track(new THREE.CylinderGeometry(0.006, 0.006, L, 12));
    axleGeo.rotateX(Math.PI / 2);
    const axle = new THREE.Mesh(axleGeo, this.materials.metalSteel);
    axle.position.set(0, r, 0);
    this.chassisGroup.add(axle);

    // 6. Left & Right composite wheels (tire + machined hub + high-contrast spoke bar)
    // Sim +y (left) -> Three.js -Z; Sim -y (right) -> Three.js +Z
    const wheelWidth = 0.022;
    const tireGeo = this.registry.track(new THREE.CylinderGeometry(r, r, wheelWidth, 24));
    tireGeo.rotateX(Math.PI / 2);
    const hubGeo = this.registry.track(
      new THREE.CylinderGeometry(r * 0.56, r * 0.56, wheelWidth + 0.003, 16)
    );
    hubGeo.rotateX(Math.PI / 2);
    const spokeGeo = this.registry.track(
      new THREE.BoxGeometry(r * 1.5, r * 0.2, wheelWidth + 0.005)
    );
    const notchGeo = this.registry.track(
      new THREE.BoxGeometry(r * 0.2, r * 1.5, wheelWidth + 0.005)
    );

    const buildWheelAssembly = (pivot: THREE.Group, zPos: number) => {
      pivot.position.set(0, r, zPos);
      const tire = new THREE.Mesh(tireGeo, this.materials.wheelTire);
      tire.castShadow = true;
      tire.receiveShadow = true;
      pivot.add(tire);

      const hub = new THREE.Mesh(hubGeo, this.materials.wheelHub);
      pivot.add(hub);

      const spoke = new THREE.Mesh(spokeGeo, this.materials.wheelSpoke);
      pivot.add(spoke);

      const notch = new THREE.Mesh(notchGeo, this.materials.wheelHub);
      pivot.add(notch);

      this.chassisGroup.add(pivot);
    };

    buildWheelAssembly(this.leftWheelPivot, -L * 0.5);
    buildWheelAssembly(this.rightWheelPivot, L * 0.5);

    // 7. Passive rear ball-caster assembly touching y = 0
    const casterR = 0.011;
    const casterX = -hx * 0.72;
    const casterHousingGeo = this.registry.track(
      new THREE.CylinderGeometry(casterR * 1.25, casterR * 1.15, Math.max(0.01, chassisBottom - casterR), 12)
    );
    const casterHousing = new THREE.Mesh(casterHousingGeo, this.materials.chassisTopPlate);
    casterHousing.position.set(casterX, casterR + (chassisBottom - casterR) * 0.5, 0);
    this.chassisGroup.add(casterHousing);

    const casterBallGeo = this.registry.track(new THREE.SphereGeometry(casterR, 14, 10));
    const casterBall = new THREE.Mesh(casterBallGeo, this.materials.metalSteel);
    casterBall.position.set(casterX, casterR, 0);
    this.chassisGroup.add(casterBall);

    // 8. Visible sensor mount point markers (5 named mounts)
    const markerGeo = this.registry.track(new THREE.CylinderGeometry(0.005, 0.005, 0.004, 10));
    for (const m of NAMED_SENSOR_MOUNTS) {
      const marker = new THREE.Mesh(markerGeo, this.materials.mountMarker);
      marker.position.set(m.x, m.z, -m.y);
      this.chassisGroup.add(marker);
    }

    // 9. Ultrasonic transducer pod (HC-SR04 inspired: blue PCB + dual metallic cylinders)
    const podBoardGeo = this.registry.track(new THREE.BoxGeometry(0.008, 0.02, 0.044));
    const podBoard = new THREE.Mesh(podBoardGeo, this.materials.sensorHousing);
    this.ultrasonicPod.add(podBoard);

    const eyeGeo = this.registry.track(new THREE.CylinderGeometry(0.0075, 0.0075, 0.012, 14));
    eyeGeo.rotateZ(Math.PI / 2);
    const leftEye = new THREE.Mesh(eyeGeo, this.materials.sensorTransducer);
    leftEye.position.set(0.008, 0, -0.012);
    const rightEye = new THREE.Mesh(eyeGeo, this.materials.sensorTransducer);
    rightEye.position.set(0.008, 0, 0.012);
    this.ultrasonicPod.add(leftEye, rightEye);

    const defaultMount = NAMED_SENSOR_MOUNTS[0];
    this.ultrasonicPod.position.set(defaultMount.x, defaultMount.z, -defaultMount.y);
    this.ultrasonicPod.rotation.y = defaultMount.yaw;
    this.chassisGroup.add(this.ultrasonicPod);
  }

  updateSensorMount(mount: SensorMountConfig, enabled: boolean): void {
    this.ultrasonicPod.visible = enabled;
    this.ultrasonicPod.position.set(mount.x, mount.z, -mount.y);
    this.ultrasonicPod.rotation.y = mount.yaw;
  }

  syncFromSnapshot(snapshot: SimSnapshot, alpha: number, frameDt: number): Pose {
    // Rebuild rover geometry only if wheel radius or track width changed
    if (
      Math.abs(snapshot.robotConfig.wheelRadius - this.currentConfig.wheelRadius) > 1e-6 ||
      Math.abs(snapshot.robotConfig.trackWidth - this.currentConfig.trackWidth) > 1e-6
    ) {
      this.currentConfig = { ...snapshot.robotConfig };
      this.buildRover(this.currentConfig);
    }

    // Interpolate pose between prevPose and pose
    const ix = lerp(snapshot.prevPose.x, snapshot.pose.x, alpha);
    const iy = lerp(snapshot.prevPose.y, snapshot.pose.y, alpha);
    const itheta = lerpAngle(snapshot.prevPose.theta, snapshot.pose.theta, alpha);

    // Normative mapping (Section 4.1): three.x = x, three.y = 0, three.z = -y, rotation.y = theta
    this.group.position.set(ix, 0, -iy);
    this.group.rotation.set(0, itheta, 0);

    // Normative wheel sync (Section 9.3): sim +y axle maps to Three.js -Z => rotation.z = -phi
    this.leftWheelPivot.rotation.z = -snapshot.wheels.phiL;
    this.rightWheelPivot.rotation.z = -snapshot.wheels.phiR;

    // Collision flash decay
    if (snapshot.contacts.length > 0) {
      this.collisionFlashIntensity = 0.85;
    } else if (this.collisionFlashIntensity > 0) {
      this.collisionFlashIntensity = Math.max(0, this.collisionFlashIntensity - frameDt * 3.5);
    }
    this.materials.collisionRing.opacity = this.collisionFlashIntensity;
    this.collisionRingMesh.visible = this.collisionFlashIntensity > 0.01;

    return { x: ix, y: iy, theta: itheta };
  }

  dispose(): void {
    this.group.clear();
    this.registry.disposeAll();
  }
}
