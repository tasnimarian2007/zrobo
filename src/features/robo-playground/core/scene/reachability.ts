import {
  DEFAULT_ROBOT_CONFIG,
  OBJECT_DEFAULTS,
  type DifferentialDriveConfig,
} from '../../config/defaults';
import {
  shapeFromSceneObject,
  type CollisionShape,
} from '../collision/shapes';
import type { SceneJSON } from './sceneSchema';

export interface ReachabilityResult {
  reachable: boolean;
  warning: string | null;
}

function pointBlockedByShape(
  px: number,
  py: number,
  inflateRadius: number,
  shape: CollisionShape
): boolean {
  // Quick AABB reject
  if (
    px < shape.aabb.minX - inflateRadius ||
    px > shape.aabb.maxX + inflateRadius ||
    py < shape.aabb.minY - inflateRadius ||
    py > shape.aabb.maxY + inflateRadius
  ) {
    return false;
  }

  if (shape.kind === 'circle') {
    const dx = px - shape.cx;
    const dy = py - shape.cy;
    const r = shape.r + inflateRadius;
    return dx * dx + dy * dy < r * r;
  }

  // OBB distance test in local frame
  const c = Math.cos(shape.theta);
  const s = Math.sin(shape.theta);
  const dx = px - shape.cx;
  const dy = py - shape.cy;
  const lx = dx * c + dy * s;
  const ly = -dx * s + dy * c;

  const qx = Math.max(0, Math.abs(lx) - shape.hx);
  const qy = Math.max(0, Math.abs(ly) - shape.hy);
  return qx * qx + qy * qy < inflateRadius * inflateRadius;
}

/**
 * Coarse occupancy-grid flood fill (cell = 0.05 m, obstacles inflated by robot circumscribed radius).
 * Returns a non-blocking reachability warning if no robot-sized path exists from start to goal.
 */
export function checkGoalReachability(
  scene: SceneJSON,
  robotConfig: DifferentialDriveConfig = DEFAULT_ROBOT_CONFIG
): ReachabilityResult {
  const cell = OBJECT_DEFAULTS.reachabilityCellSize;
  const cols = Math.max(1, Math.floor(scene.arena.width / cell));
  const rows = Math.max(1, Math.floor(scene.arena.depth / cell));
  const halfW = scene.arena.width * 0.5;
  const halfD = scene.arena.depth * 0.5;

  // Robot circumscribed radius with tiny tolerance so tight-fitting starts stay navigable
  const robotRadius =
    Math.hypot(robotConfig.collisionLength * 0.5, robotConfig.collisionWidth * 0.5) - 0.005;

  const shapes: CollisionShape[] = [];
  for (const obj of scene.objects) {
    const s = shapeFromSceneObject(obj, robotConfig.robotHeight);
    if (s) shapes.push(s);
  }

  const toCol = (x: number) => Math.max(0, Math.min(cols - 1, Math.floor((x + halfW) / cell)));
  const toRow = (y: number) => Math.max(0, Math.min(rows - 1, Math.floor((y + halfD) / cell)));
  const cellCenterX = (c: number) => -halfW + (c + 0.5) * cell;
  const cellCenterY = (r: number) => -halfD + (r + 0.5) * cell;

  const startC = toCol(scene.start.x);
  const startR = toRow(scene.start.y);
  const goalC = toCol(scene.goal.x);
  const goalR = toRow(scene.goal.y);

  // Build occupancy grid (0 = free, 1 = blocked)
  const blocked = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    const py = cellCenterY(r);
    const wallBlockedY = Math.abs(py) > halfD - robotRadius;
    for (let c = 0; c < cols; c++) {
      const px = cellCenterX(c);
      if (wallBlockedY || Math.abs(px) > halfW - robotRadius) {
        blocked[r * cols + c] = 1;
        continue;
      }
      for (let k = 0; k < shapes.length; k++) {
        if (pointBlockedByShape(px, py, robotRadius, shapes[k])) {
          blocked[r * cols + c] = 1;
          break;
        }
      }
    }
  }

  // Always allow starting cell itself (already verified by placement rules)
  const startIdx = startR * cols + startC;
  blocked[startIdx] = 0;

  // Goal is reached if any cell within goal.radius of goal center is reached and unblocked
  const goalRadiusSq = Math.max(scene.goal.radius, cell) ** 2;
  const visited = new Uint8Array(cols * rows);
  const queue = new Int32Array(cols * rows);
  let head = 0;
  let tail = 0;

  visited[startIdx] = 1;
  queue[tail++] = startIdx;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (head < tail) {
    const idx = queue[head++];
    const r = Math.floor(idx / cols);
    const c = idx - r * cols;

    if (r === goalR && c === goalC) {
      return { reachable: true, warning: null };
    }
    const dxGoal = cellCenterX(c) - scene.goal.x;
    const dyGoal = cellCenterY(r) - scene.goal.y;
    if (dxGoal * dxGoal + dyGoal * dyGoal <= goalRadiusSq) {
      return { reachable: true, warning: null };
    }

    for (let d = 0; d < 4; d++) {
      const nc = c + dirs[d][0];
      const nr = r + dirs[d][1];
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (visited[nIdx] || blocked[nIdx]) continue;
      visited[nIdx] = 1;
      queue[tail++] = nIdx;
    }
  }

  return {
    reachable: false,
    warning: 'Goal may be unreachable for the robot.',
  };
}
