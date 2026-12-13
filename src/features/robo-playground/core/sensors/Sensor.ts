import type { SceneSensorSpec } from '../scene/sceneSchema';
import {
  createDefaultUltrasonicConfig,
  resolveMountPreset,
  UltrasonicSensor,
} from './UltrasonicSensor';
import type { Sensor } from './sensorTypes';

export type SensorFactory = (spec: SceneSensorSpec) => Sensor;

/**
 * SensorRegistry maps sensor type strings to factories (Section 11.1).
 * Adding future sensors (IR, LiDAR, IMU, encoder) requires no engine changes.
 */
export class SensorRegistry {
  private factories = new Map<string, SensorFactory>();

  constructor() {
    this.register('ultrasonic', (spec) => {
      const base = createDefaultUltrasonicConfig(spec.id);
      const mount =
        spec.mount && spec.mount !== 'custom'
          ? resolveMountPreset(spec.mount)
          : { ...base.mount, preset: 'custom' as const };

      if (spec.x !== undefined) mount.x = spec.x;
      if (spec.y !== undefined) mount.y = spec.y;
      if (spec.z !== undefined) mount.z = spec.z;
      if (spec.yaw !== undefined) mount.yaw = spec.yaw;

      return new UltrasonicSensor({
        id: spec.id,
        mount,
        maxRange: spec.maxRange ?? base.maxRange,
        minRange: spec.minRange ?? base.minRange,
        beamHalfAngleDeg: spec.beamHalfAngleDeg ?? base.beamHalfAngleDeg,
        sampleHz: spec.sampleHz ?? base.sampleHz,
        noiseSigmaMm: spec.noiseSigmaMm ?? base.noiseSigmaMm,
        enabled: spec.enabled ?? base.enabled,
        showBeam: spec.showBeam ?? base.showBeam,
      });
    });
  }

  register(type: string, factory: SensorFactory): void {
    this.factories.set(type, factory);
  }

  create(spec: SceneSensorSpec): Sensor {
    const factory = this.factories.get(spec.type);
    if (!factory) {
      throw new Error(`No sensor factory registered for type "${spec.type}"`);
    }
    return factory(spec);
  }
}
