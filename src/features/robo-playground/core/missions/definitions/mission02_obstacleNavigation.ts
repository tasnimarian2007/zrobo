import type { MissionDefinition } from '../objectives';

export const MISSION_02_OBSTACLE_NAVIGATION: MissionDefinition = {
  id: 'mission-02-obstacle-navigation',
  order: 2,
  title: 'Mission 02: Obstacle Navigation',
  briefMarkdown:
    'Steer around the arena barriers to reach the goal zone without making contact with any obstacle or boundary wall.',
  status: 'defined',
  scene: {
    schemaVersion: 1,
    seed: 2,
    arena: { width: 4.5, depth: 4.0 },
    start: { x: -1.7, y: -1.0, theta: 0.0 },
    goal: { x: 1.7, y: 1.0, radius: 0.18 },
    objects: [
      {
        id: 'wall-center-1',
        type: 'wall',
        x: -0.35,
        y: -0.3,
        theta: Math.PI / 2,
        length: 1.6,
        thickness: 0.06,
        h: 0.25,
      },
      {
        id: 'wall-center-2',
        type: 'wall',
        x: 0.65,
        y: 0.45,
        theta: Math.PI / 2,
        length: 1.6,
        thickness: 0.06,
        h: 0.25,
      },
      {
        id: 'cyl-slalom',
        type: 'cylinder',
        x: 0.15,
        y: -1.1,
        r: 0.18,
        h: 0.3,
      },
    ],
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
    collisionMode: 'stop',
    timeLimitSec: 90,
  },
  objectives: [
    { kind: 'reachGoal', radius: 0.18, dwellSec: 0.5 },
    { kind: 'noCollisions', max: 0 },
    { kind: 'timeLimit', sec: 90 },
  ],
  hints: [
    'Lower the speed slider to 30-40% for tighter turns around the walls.',
    'Watch the simulated ultrasonic distance to judge clearance before turning.',
  ],
};
