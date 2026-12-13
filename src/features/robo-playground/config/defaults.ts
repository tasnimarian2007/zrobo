/**
 * Normative engineering defaults for ZRobo Robotics Playground (v1).
 * All units are SI: metres (m), radians (rad), seconds (s).
 * These are educational defaults, not measurements of any specific hardware kit.
 */

export const SIM_DT = 1 / 120; // 120 Hz fixed physics timestep
export const MAX_STEPS_PER_FRAME = 8;
export const MAX_FRAME_DT = 0.1; // seconds, prevents spiral of death
export const TELEMETRY_HZ = 10; // UI telemetry throttle rate
export const CONTACT_EPISODE_CLEAR_TICKS = 10; // consecutive contact-free ticks to end a collision episode

export const SPEED_MULTIPLIERS = [0.25, 0.5, 1, 2, 4] as const;
export type SpeedMultiplier = (typeof SPEED_MULTIPLIERS)[number];

export const ARENA_DEFAULTS = {
  width: 4.0,
  depth: 4.0,
  minSize: 2.0,
  maxSize: 10.0,
  sizeStep: 0.5,
  wallThickness: 0.1,
  wallHeight: 0.22,
  insetMargin: 0.05,
  majorGridStep: 0.5,
  minorGridStep: 0.1,
  snapStep: 0.05,
  maxObjects: 64,
} as const;

export const OBJECT_DEFAULTS = {
  minDim: 0.05,
  cuboid: { w: 0.3, d: 0.3, h: 0.3 },
  wall: { length: 1.0, thickness: 0.05, h: 0.25 },
  cylinder: { r: 0.15, h: 0.3 },
  sphere: { r: 0.15 },
  startMarker: { radius: 0.15 },
  goalMarker: { radius: 0.15, minRadius: 0.1, maxRadius: 0.8 },
  startClearanceMargin: 0.05,
  reachabilityCellSize: 0.05,
} as const;

export interface DifferentialDriveConfig {
  wheelRadius: number;       // r (m)
  trackWidth: number;        // L (m)
  chassisLength: number;     // visual chassis length (m)
  chassisWidth: number;      // visual chassis width (m)
  collisionLength: number;   // collision OBB length (m)
  collisionWidth: number;    // collision OBB width (m)
  chassisHeight: number;     // visual chassis height (m)
  robotHeight: number;       // collision height including mast (m)
  maxWheelOmega: number;     // rad/s
  maxWheelAlpha: number;     // rad/s^2
}

export const DEFAULT_ROBOT_CONFIG: DifferentialDriveConfig = {
  wheelRadius: 0.033,
  trackWidth: 0.16,
  chassisLength: 0.20,
  chassisWidth: 0.14,
  collisionLength: 0.20,
  collisionWidth: 0.18,
  chassisHeight: 0.06,
  robotHeight: 0.10,
  maxWheelOmega: 15.0,
  maxWheelAlpha: 40.0,
};

export const ROBOT_CONFIG_BOUNDS = {
  wheelRadius: { min: 0.015, max: 0.08 },
  trackWidth: { min: 0.08, max: 0.35 },
  maxWheelOmega: { min: 5, max: 30 },
  maxWheelAlpha: { min: 10, max: 100 },
} as const;

export interface NamedMountPoint {
  id: 'front-center' | 'front-left' | 'front-right' | 'rear' | 'top';
  label: string;
  x: number;   // local sim +x forward (m)
  y: number;   // local sim +y left (m)
  z: number;   // height from ground (m)
  yaw: number; // radians, CCW relative to robot forward
}

export const NAMED_SENSOR_MOUNTS: readonly NamedMountPoint[] = [
  { id: 'front-center', label: 'Front Center', x: 0.10, y: 0.0, z: 0.05, yaw: 0 },
  { id: 'front-left', label: 'Front Left', x: 0.09, y: 0.06, z: 0.05, yaw: (20 * Math.PI) / 180 },
  { id: 'front-right', label: 'Front Right', x: 0.09, y: -0.06, z: 0.05, yaw: (-20 * Math.PI) / 180 },
  { id: 'rear', label: 'Rear', x: -0.10, y: 0.0, z: 0.05, yaw: Math.PI },
  { id: 'top', label: 'Top Mast', x: 0.0, y: 0.0, z: 0.08, yaw: 0 },
] as const;

export const ULTRASONIC_DEFAULTS = {
  maxRange: 2.0,
  minRange: 0.02,
  beamHalfAngleDeg: 7.5,
  rayCount: 9,
  sampleHz: 20,
  noiseSigmaMm: 0,
  enabled: true,
  showBeam: true,
  bounds: {
    maxRange: { min: 0.2, max: 4.0 },
    minRange: { min: 0.0, max: 0.1 },
    beamHalfAngleDeg: { min: 1, max: 30 },
    sampleHz: { min: 5, max: 50 },
    yawDeg: { min: -180, max: 180 },
    x: { min: -0.12, max: 0.12 },
    y: { min: -0.09, max: 0.09 },
    z: { min: 0.02, max: 0.10 },
    noiseSigmaMm: { min: 0, max: 50 },
  },
} as const;

export const MANUAL_CONTROL_DEFAULTS = {
  defaultSpeedScale: 0.5,
  minSpeedScale: 0.1,
  maxSpeedScale: 1.0,
} as const;

export const COLLISION_DEFAULTS = {
  maxIterations: 4,
  epsilon: 1e-5,
  skin: 1e-4,
  minBlockingHeight: 0.01,
} as const;
