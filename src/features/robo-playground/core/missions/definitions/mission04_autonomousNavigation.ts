import type { MissionDefinition } from '../objectives';

export const MISSION_04_AUTONOMOUS_NAVIGATION: MissionDefinition = {
  id: 'mission-04-autonomous-navigation',
  order: 4,
  title: 'Mission 04: Autonomous Navigation',
  briefMarkdown:
    'Locked until the programming sandbox release. Write an autonomous controller using RobotAPI to reach the goal without manual driving or collisions.',
  status: 'locked',
  scene: {
    schemaVersion: 1,
    seed: 4,
    arena: { width: 5.0, depth: 4.0 },
    start: { x: -2.0, y: 0.0, theta: 0.0 },
    goal: { x: 2.0, y: 0.0, radius: 0.18 },
    objects: [
      { id: 'auto-wall-1', type: 'wall', x: -0.6, y: 0.4, theta: Math.PI / 2, length: 1.8, thickness: 0.06, h: 0.25 },
      { id: 'auto-wall-2', type: 'wall', x: 0.7, y: -0.4, theta: Math.PI / 2, length: 1.8, thickness: 0.06, h: 0.25 },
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
    timeLimitSec: 60,
  },
  objectives: [
    { kind: 'reachGoal', radius: 0.18, dwellSec: 0.5 },
    { kind: 'noCollisions', max: 0 },
  ],
  hints: [
    'Requires ProgramController (upcoming programming phase).',
  ],
};
