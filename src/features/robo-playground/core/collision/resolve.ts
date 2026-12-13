import {
  COLLISION_DEFAULTS,
  type DifferentialDriveConfig,
} from '../../config/defaults';
import type { ContactInfo, Pose } from '../types';
import { satMTV } from './sat';
import {
  broadphaseCircumcircleAABB,
  createRobotOBB,
  type CollisionShape,
} from './shapes';

export interface ResolutionResult {
  pose: Pose;
  contacts: ContactInfo[];
}

/**
 * Iterative push-out collision resolution (Section 10.3).
 * Resolves robot pose against all static obstacle and boundary shapes.
 */
export function resolveCollisions(
  proposedPose: Pose,
  shapes: readonly CollisionShape[],
  robotConfig: Pick<DifferentialDriveConfig, 'collisionLength' | 'collisionWidth' | 'robotHeight'>
): ResolutionResult {
  const pose: Pose = {
    x: proposedPose.x,
    y: proposedPose.y,
    theta: proposedPose.theta,
  };
  const contacts: ContactInfo[] = [];
  const circumRadius = Math.hypot(
    robotConfig.collisionLength * 0.5,
    robotConfig.collisionWidth * 0.5
  );

  for (let iter = 0; iter < COLLISION_DEFAULTS.maxIterations; iter++) {
    let moved = false;
    for (let i = 0; i < shapes.length; i++) {
      const shape = shapes[i];
      if (!broadphaseCircumcircleAABB(pose.x, pose.y, circumRadius, shape.aabb)) {
        continue;
      }
      const robotObb = createRobotOBB(pose, robotConfig);
      const mtv = satMTV(robotObb, shape);
      if (mtv && mtv.depth > COLLISION_DEFAULTS.epsilon) {
        const push = mtv.depth + COLLISION_DEFAULTS.skin;
        pose.x += mtv.normal.x * push;
        pose.y += mtv.normal.y * push;
        contacts.push({
          objectId: shape.id,
          normal: mtv.normal,
          depth: mtv.depth,
        });
        moved = true;
      }
    }
    if (!moved) break;
  }

  return { pose, contacts };
}
