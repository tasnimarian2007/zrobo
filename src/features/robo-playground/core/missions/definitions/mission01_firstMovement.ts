import type { MissionDefinition } from '../objectives';

export const MISSION_01_FIRST_MOVEMENT: MissionDefinition = {
  id: 'mission-01-first-movement',
  order: 1,
  title: 'Mission 01: First Movement',
  briefMarkdown:
    'Drive the differential-drive rover from the start marker across the arena and hold inside the green goal zone for at least 0.5 seconds of simulated time.',
  status: 'playable',
  scene: {
    schemaVersion: 1,
    seed: 1,
    arena: { width: 4.0, depth: 4.0 },
    start: { x: -1.5, y: 0.0, theta: 0.0 },
    goal: { x: 1.5, y: 0.0, radius: 0.15 },
    objects: [],
    robot: { type: 'differential-drive', config: 'default' },
    sensors: [
      {
        id: 'us1',
        type: 'ultrasonic',
        mount: 'front-center',
        maxRange: 2.0,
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
  objectives: [{ kind: 'reachGoal', radius: 0.15, dwellSec: 0.5 }],
  hints: [
    'Click the 3D viewport to activate keyboard driving, then press Play.',
    'Hold W (or Arrow Up) to drive straight toward the green goal marker.',
    'Release the keys or tap Stop slightly before the goal so the rover settles inside the disc for 0.5 s.',
  ],
};
