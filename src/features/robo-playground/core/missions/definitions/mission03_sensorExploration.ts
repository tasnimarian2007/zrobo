import type { MissionDefinition } from '../objectives';

export const MISSION_03_SENSOR_EXPLORATION: MissionDefinition = {
  id: 'mission-03-sensor-exploration',
  order: 3,
  title: 'Mission 03: Sensor Exploration',
  briefMarkdown:
    'Position the rover to measure distances to three distinct target shapes using the simulated ultrasonic sensor and compare beam angle and height effects.',
  status: 'defined',
  scene: {
    schemaVersion: 1,
    seed: 3,
    arena: { width: 4.0, depth: 4.0 },
    start: { x: -1.2, y: 0.0, theta: 0.0 },
    goal: { x: 1.4, y: 0.0, radius: 0.15 },
    objects: [
      { id: 'target-box', type: 'cuboid', x: 0.5, y: 0.9, theta: 0.0, w: 0.35, d: 0.35, h: 0.3 },
      { id: 'target-cyl', type: 'cylinder', x: 0.8, y: -0.9, r: 0.18, h: 0.3 },
      { id: 'target-sphere', type: 'sphere', x: -0.1, y: -1.2, r: 0.16 },
    ],
    robot: { type: 'differential-drive', config: 'default' },
    sensors: [
      {
        id: 'us1',
        type: 'ultrasonic',
        mount: 'front-center',
        maxRange: 2.5,
        minRange: 0.02,
        beamHalfAngleDeg: 7.5,
        sampleHz: 20,
        noiseSigmaMm: 0,
        enabled: true,
        showBeam: true,
      },
    ],
  },
  constraints: {
    editable: false,
    collisionMode: 'slide',
  },
  objectives: [
    {
      kind: 'readDistances',
      targets: [
        { objectId: 'target-box', toleranceM: 0.05 },
        { objectId: 'target-cyl', toleranceM: 0.05 },
        { objectId: 'target-sphere', toleranceM: 0.05 },
      ],
    },
  ],
  hints: [
    'Rotate in place with A / D to sweep the ultrasonic beam across each target.',
    'Observe how the simulated beam reports the nearest ray intersection.',
  ],
};
