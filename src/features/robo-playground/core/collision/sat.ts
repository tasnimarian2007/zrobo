import { dot, type Vec2 } from '../math/vec2';
import type { CircleShape, CollisionShape, OBBShape } from './shapes';

export interface MTV {
  normal: Vec2; // unit vector pointing FROM obstacle TO robot
  depth: number; // positive penetration depth (m)
}

function getOBBAxes(obb: OBBShape): [Vec2, Vec2] {
  const c = Math.cos(obb.theta);
  const s = Math.sin(obb.theta);
  return [
    { x: c, y: s },
    { x: -s, y: c },
  ];
}

function projectOBBRadius(obb: OBBShape, axis: Vec2, obbAxes: [Vec2, Vec2]): number {
  return (
    obb.hx * Math.abs(dot(obbAxes[0], axis)) +
    obb.hy * Math.abs(dot(obbAxes[1], axis))
  );
}

/**
 * Separating Axis Theorem (SAT) minimum translation vector for OBB (robot) vs OBB (obstacle).
 * Returned MTV normal always points FROM obstacle TO robot.
 */
export function satObbVsObb(robot: OBBShape, obstacle: OBBShape): MTV | null {
  const axesA = getOBBAxes(robot);
  const axesB = getOBBAxes(obstacle);
  const candidateAxes: Vec2[] = [axesA[0], axesA[1], axesB[0], axesB[1]];

  const centerDelta: Vec2 = {
    x: robot.cx - obstacle.cx,
    y: robot.cy - obstacle.cy,
  };

  let minOverlap = Infinity;
  let bestAxis: Vec2 = { x: 1, y: 0 };

  for (const axis of candidateAxes) {
    const rA = projectOBBRadius(robot, axis, axesA);
    const rB = projectOBBRadius(obstacle, axis, axesB);
    const dist = Math.abs(dot(centerDelta, axis));
    const overlap = rA + rB - dist;

    if (overlap <= 0) {
      return null; // separated
    }
    if (overlap < minOverlap) {
      minOverlap = overlap;
      bestAxis = axis;
    }
  }

  // Ensure normal points from obstacle to robot
  let nx = bestAxis.x;
  let ny = bestAxis.y;
  const proj = dot(centerDelta, bestAxis);
  if (proj < 0) {
    nx = -nx;
    ny = -ny;
  } else if (Math.abs(proj) < 1e-12) {
    // Degenerate concentric centers: push backward along robot heading
    nx = -Math.cos(robot.theta);
    ny = -Math.sin(robot.theta);
  }

  return { normal: { x: nx, y: ny }, depth: minOverlap };
}

/**
 * Exact OBB (robot) vs Circle (obstacle) minimum translation vector.
 * Returned MTV normal always points FROM circle TO robot.
 */
export function satObbVsCircle(robot: OBBShape, circle: CircleShape): MTV | null {
  const c = Math.cos(robot.theta);
  const s = Math.sin(robot.theta);

  // Circle center in robot local space
  const dx = circle.cx - robot.cx;
  const dy = circle.cy - robot.cy;
  const localX = dx * c + dy * s;
  const localY = -dx * s + dy * c;

  // Closest point on robot OBB to circle center (in robot local space)
  const clampedX = Math.max(-robot.hx, Math.min(localX, robot.hx));
  const clampedY = Math.max(-robot.hy, Math.min(localY, robot.hy));

  // Vector from closest point on OBB to circle center
  const diffX = localX - clampedX;
  const diffY = localY - clampedY;
  const distSq = diffX * diffX + diffY * diffY;

  if (distSq > 1e-18) {
    const dist = Math.sqrt(distSq);
    if (dist >= circle.r) return null;
    const depth = circle.r - dist;
    // Direction from circle to closest point on robot = -diff / dist (in robot local frame)
    const localNx = -diffX / dist;
    const localNy = -diffY / dist;
    // Rotate normal back to world frame
    return {
      normal: {
        x: localNx * c - localNy * s,
        y: localNx * s + localNy * c,
      },
      depth,
    };
  }

  // Circle center is inside (or on edge of) the robot OBB
  const penLeft = robot.hx + localX;   // distance to -hx face
  const penRight = robot.hx - localX;  // distance to +hx face
  const penBottom = robot.hy + localY; // distance to -hy face
  const penTop = robot.hy - localY;    // distance to +hy face

  // Degenerate case: circle center exactly at robot center -> push opposite robot heading
  if (Math.hypot(localX, localY) < 1e-12) {
    return {
      normal: { x: -Math.cos(robot.theta), y: -Math.sin(robot.theta) },
      depth: robot.hx + circle.r,
    };
  }

  // Push robot away from the circle center along the shallowest local face exit
  let localNx = 0;
  let localNy = 0;
  let faceDist = penRight;
  // If circle is near +hx face, robot must move toward -x (localNx = -1)
  localNx = -1;
  localNy = 0;

  if (penLeft < faceDist) {
    faceDist = penLeft;
    localNx = 1;
    localNy = 0;
  }
  if (penTop < faceDist) {
    faceDist = penTop;
    localNx = 0;
    localNy = -1;
  }
  if (penBottom < faceDist) {
    faceDist = penBottom;
    localNx = 0;
    localNy = 1;
  }

  return {
    normal: {
      x: localNx * c - localNy * s,
      y: localNx * s + localNy * c,
    },
    depth: faceDist + circle.r,
  };
}

export function satMTV(robot: OBBShape, obstacle: CollisionShape): MTV | null {
  if (obstacle.kind === 'obb') {
    return satObbVsObb(robot, obstacle);
  }
  return satObbVsCircle(robot, obstacle);
}
