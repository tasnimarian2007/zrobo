import {
  NAMED_SENSOR_MOUNTS,
  SIM_DT,
  ULTRASONIC_DEFAULTS,
} from '../../config/defaults';
import { degToRad, wrapPi } from '../math/angles';
import { clamp, lerp, type Vec2 } from '../math/vec2';
import type { Pose, SensorReading } from '../types';
import { rayVsShapeAtHeight } from './raycast';
import type {
  Sensor,
  SensorContext,
  SensorMountConfig,
  UltrasonicConfigPatch,
  UltrasonicSensorConfig,
} from './sensorTypes';

export function resolveMountPreset(presetId: string): SensorMountConfig {
  const found = NAMED_SENSOR_MOUNTS.find((m) => m.id === presetId);
  const base = found ?? NAMED_SENSOR_MOUNTS[0];
  return {
    preset: base.id,
    x: base.x,
    y: base.y,
    z: base.z,
    yaw: base.yaw,
  };
}

export function createDefaultUltrasonicConfig(id = 'us1'): UltrasonicSensorConfig {
  return {
    id,
    type: 'ultrasonic',
    enabled: ULTRASONIC_DEFAULTS.enabled,
    showBeam: ULTRASONIC_DEFAULTS.showBeam,
    maxRange: ULTRASONIC_DEFAULTS.maxRange,
    minRange: ULTRASONIC_DEFAULTS.minRange,
    beamHalfAngleDeg: ULTRASONIC_DEFAULTS.beamHalfAngleDeg,
    rayCount: ULTRASONIC_DEFAULTS.rayCount,
    sampleHz: ULTRASONIC_DEFAULTS.sampleHz,
    noiseSigmaMm: ULTRASONIC_DEFAULTS.noiseSigmaMm,
    mount: resolveMountPreset('front-center'),
  };
}

export function computeSensorWorldOrigin(pose: Pose, mount: SensorMountConfig): Vec2 {
  const c = Math.cos(pose.theta);
  const s = Math.sin(pose.theta);
  return {
    x: pose.x + mount.x * c - mount.y * s,
    y: pose.y + mount.x * s + mount.y * c,
  };
}

export class UltrasonicSensor implements Sensor {
  readonly id: string;
  readonly type = 'ultrasonic';
  private config: UltrasonicSensorConfig;
  private lastReading: SensorReading | null = null;
  private ticksUntilSample = 0;

  constructor(config?: Partial<UltrasonicSensorConfig>) {
    const base = createDefaultUltrasonicConfig(config?.id ?? 'us1');
    this.config = {
      ...base,
      ...config,
      mount: { ...base.mount, ...config?.mount },
    };
    this.id = this.config.id;
  }

  getConfig(): UltrasonicSensorConfig {
    return {
      ...this.config,
      mount: { ...this.config.mount },
    };
  }

  updateConfig(patch: UltrasonicConfigPatch): void {
    const b = ULTRASONIC_DEFAULTS.bounds;
    if (patch.enabled !== undefined) this.config.enabled = patch.enabled;
    if (patch.showBeam !== undefined) this.config.showBeam = patch.showBeam;
    if (patch.maxRange !== undefined && Number.isFinite(patch.maxRange)) {
      this.config.maxRange = clamp(patch.maxRange, b.maxRange.min, b.maxRange.max);
    }
    if (patch.minRange !== undefined && Number.isFinite(patch.minRange)) {
      this.config.minRange = clamp(patch.minRange, b.minRange.min, b.minRange.max);
    }
    if (patch.beamHalfAngleDeg !== undefined && Number.isFinite(patch.beamHalfAngleDeg)) {
      this.config.beamHalfAngleDeg = clamp(
        patch.beamHalfAngleDeg,
        b.beamHalfAngleDeg.min,
        b.beamHalfAngleDeg.max
      );
    }
    if (patch.sampleHz !== undefined && Number.isFinite(patch.sampleHz)) {
      this.config.sampleHz = clamp(patch.sampleHz, b.sampleHz.min, b.sampleHz.max);
    }
    if (patch.noiseSigmaMm !== undefined && Number.isFinite(patch.noiseSigmaMm)) {
      this.config.noiseSigmaMm = clamp(
        patch.noiseSigmaMm,
        b.noiseSigmaMm.min,
        b.noiseSigmaMm.max
      );
    }
    if (patch.mount) {
      if (patch.mount.preset && patch.mount.preset !== 'custom') {
        const preset = resolveMountPreset(patch.mount.preset);
        this.config.mount = {
          ...preset,
          ...(patch.mount.x !== undefined ? { x: clamp(patch.mount.x, b.x.min, b.x.max) } : {}),
          ...(patch.mount.y !== undefined ? { y: clamp(patch.mount.y, b.y.min, b.y.max) } : {}),
          ...(patch.mount.z !== undefined ? { z: clamp(patch.mount.z, b.z.min, b.z.max) } : {}),
          ...(patch.mount.yaw !== undefined
            ? { yaw: clamp(patch.mount.yaw, degToRad(b.yawDeg.min), degToRad(b.yawDeg.max)) }
            : {}),
        };
      } else {
        if (patch.mount.preset === 'custom') this.config.mount.preset = 'custom';
        if (patch.mount.x !== undefined && Number.isFinite(patch.mount.x)) {
          this.config.mount.x = clamp(patch.mount.x, b.x.min, b.x.max);
          this.config.mount.preset = 'custom';
        }
        if (patch.mount.y !== undefined && Number.isFinite(patch.mount.y)) {
          this.config.mount.y = clamp(patch.mount.y, b.y.min, b.y.max);
          this.config.mount.preset = 'custom';
        }
        if (patch.mount.z !== undefined && Number.isFinite(patch.mount.z)) {
          this.config.mount.z = clamp(patch.mount.z, b.z.min, b.z.max);
        }
        if (patch.mount.yaw !== undefined && Number.isFinite(patch.mount.yaw)) {
          this.config.mount.yaw = clamp(
            patch.mount.yaw,
            degToRad(b.yawDeg.min),
            degToRad(b.yawDeg.max)
          );
        }
      }
    }
    // Force immediate resample on next tick/inspection after config change
    this.ticksUntilSample = 0;
  }

  private computeReading(ctx: SensorContext): SensorReading {
    const origin = computeSensorWorldOrigin(ctx.robotPose, this.config.mount);
    const heading = wrapPi(ctx.robotPose.theta + this.config.mount.yaw);

    if (!this.config.enabled) {
      return {
        sensorId: this.id,
        simTime: ctx.simTime,
        status: 'DISABLED',
        distanceM: null,
        hitObjectId: null,
        hitPoint: null,
        origin,
        heading,
        isSimulated: true,
      };
    }

    const halfRad = degToRad(this.config.beamHalfAngleDeg);
    const rayCount = Math.max(1, this.config.rayCount);

    let bestDist = Infinity;
    let bestId: string | null = null;
    let bestDir: Vec2 = { x: Math.cos(heading), y: Math.sin(heading) };

    for (let i = 0; i < rayCount; i++) {
      const frac = rayCount === 1 ? 0.5 : i / (rayCount - 1);
      const angle = heading + lerp(-halfRad, halfRad, frac);
      const dir: Vec2 = { x: Math.cos(angle), y: Math.sin(angle) };

      for (let sIdx = 0; sIdx < ctx.shapes.length; sIdx++) {
        const shape = ctx.shapes[sIdx];
        const t = rayVsShapeAtHeight(origin, dir, shape, this.config.mount.z);
        if (t < bestDist) {
          bestDist = t;
          bestId = shape.id;
          bestDir = dir;
        }
      }
    }

    if (bestDist >= this.config.maxRange || !Number.isFinite(bestDist)) {
      return {
        sensorId: this.id,
        simTime: ctx.simTime,
        status: 'OUT_OF_RANGE',
        distanceM: null,
        hitObjectId: null,
        hitPoint: null,
        origin,
        heading,
        isSimulated: true,
      };
    }

    if (bestDist < this.config.minRange) {
      return {
        sensorId: this.id,
        simTime: ctx.simTime,
        status: 'TOO_CLOSE',
        distanceM: null,
        hitObjectId: bestId,
        hitPoint: {
          x: origin.x + bestDir.x * bestDist,
          y: origin.y + bestDir.y * bestDist,
        },
        origin,
        heading,
        isSimulated: true,
      };
    }

    let finalDist = bestDist;
    // IMPORTANT: Never call PRNG when noiseSigmaMm === 0 (Section 16.4)
    if (this.config.noiseSigmaMm > 0) {
      const sigmaM = this.config.noiseSigmaMm * 0.001;
      finalDist = clamp(
        bestDist + ctx.rng.nextGaussian() * sigmaM,
        this.config.minRange,
        this.config.maxRange
      );
    }

    return {
      sensorId: this.id,
      simTime: ctx.simTime,
      status: 'OK',
      distanceM: finalDist,
      hitObjectId: bestId,
      hitPoint: {
        x: origin.x + bestDir.x * finalDist,
        y: origin.y + bestDir.y * finalDist,
      },
      origin,
      heading,
      isSimulated: true,
    };
  }

  /**
   * Computes a fresh reading immediately without advancing or being gated by the sample timer.
   * Useful on load/reset/config edits while paused.
   */
  sampleImmediate(ctx: SensorContext): SensorReading {
    const reading = this.computeReading(ctx);
    this.lastReading = reading;
    const stepTicks = Math.max(1, Math.round(1 / (this.config.sampleHz * (ctx.dt || SIM_DT))));
    this.ticksUntilSample = stepTicks;
    return reading;
  }

  update(ctx: SensorContext): SensorReading {
    const dt = ctx.dt || SIM_DT;
    const periodTicks = Math.max(1, Math.round(1 / (this.config.sampleHz * dt)));

    if (this.lastReading === null || this.ticksUntilSample <= 0) {
      const reading = this.computeReading(ctx);
      this.lastReading = reading;
      this.ticksUntilSample = periodTicks - 1;
      return reading;
    }

    this.ticksUntilSample -= 1;
    // Hold previous reading between sample ticks
    return this.lastReading;
  }

  getLastReading(): SensorReading | null {
    return this.lastReading;
  }

  reset(): void {
    this.lastReading = null;
    this.ticksUntilSample = 0;
  }
}
