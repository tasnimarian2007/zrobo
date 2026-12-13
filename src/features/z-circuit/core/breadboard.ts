import { BreadboardHole, BreadboardPlacement, BreadboardSpec } from './types';

/** 18px = 2.54mm (0.1 inch) standard breadboard pitch */
export const PITCH_PX = 18;

export const BREADBOARD_SPECS: Record<'bb-half' | 'bb-full', BreadboardSpec> = {
  'bb-half': {
    id: 'bb-half',
    name: 'Half-Size Breadboard (400 pts)',
    columns: 30,
    rowsPerHalf: 5,
    pitchPx: PITCH_PX,
    splitRails: false,
  },
  'bb-full': {
    id: 'bb-full',
    name: 'Full-Size Breadboard (830 pts)',
    columns: 60,
    rowsPerHalf: 5,
    pitchPx: PITCH_PX,
    splitRails: false,
  },
};

export interface GeneratedBreadboard {
  placement: BreadboardPlacement;
  spec: BreadboardSpec;
  width: number;
  height: number;
  holes: BreadboardHole[];
  holeMap: Record<string, BreadboardHole>;
  nodeToHoles: Record<string, string[]>;
}

const TOP_ROWS = ['a', 'b', 'c', 'd', 'e'];
const BOT_ROWS = ['f', 'g', 'h', 'i', 'j'];

export function getBreadboardDimensions(spec: BreadboardSpec): { width: number; height: number } {
  const padX = 28;
  const width = padX * 2 + (spec.columns - 1) * spec.pitchPx;
  // Top rails (2 rows) + gap + main top (5 rows) + center DIP gap (2 pitches) + main bot (5 rows) + gap + bot rails (2 rows)
  const height = 340;
  return { width, height };
}

/**
 * Deterministic breadboard hole & electrical strip generator.
 * - Columns 1..N: a..e form one vertical strip node, f..j form a separate strip node across the center DIP gap.
 * - Top & bottom power rails (+ and -) each form continuous horizontal nodes (or split mid-board if splitRails=true).
 */
export function generateBreadboard(bp: BreadboardPlacement): GeneratedBreadboard {
  const spec = BREADBOARD_SPECS[bp.specId];
  const splitRails = bp.splitRails ?? spec.splitRails;
  const pitch = spec.pitchPx;
  const padX = 28;
  const { width, height } = getBreadboardDimensions(spec);

  const holes: BreadboardHole[] = [];
  const holeMap: Record<string, BreadboardHole> = {};
  const nodeToHoles: Record<string, string[]> = {};

  const registerHole = (hole: BreadboardHole) => {
    holes.push(hole);
    holeMap[hole.holeId] = hole;
    if (!nodeToHoles[hole.nodeId]) nodeToHoles[hole.nodeId] = [];
    nodeToHoles[hole.nodeId].push(hole.holeId);
  };

  // Power rail column indices (grouped in 5s with a visual gap)
  const railCols: number[] = [];
  for (let c = 1; c <= spec.columns; c++) {
    // Leave small visual gap every 6th column on rails like real half/full breadboards
    if (c === 1 || c === spec.columns) continue;
    if ((c - 2) % 6 === 5) continue;
    railCols.push(c);
  }
  const midCol = Math.ceil(spec.columns / 2);

  const railDefs: Array<{
    zone: BreadboardHole['zone'];
    row: string;
    y: number;
    railKey: string;
  }> = [
    { zone: 'top-rail-neg', row: '-', y: 24, railKey: 'top-neg' },
    { zone: 'top-rail-pos', row: '+', y: 42, railKey: 'top-pos' },
    { zone: 'bot-rail-pos', row: '+', y: 298, railKey: 'bot-pos' },
    { zone: 'bot-rail-neg', row: '-', y: 316, railKey: 'bot-neg' },
  ];

  for (const r of railDefs) {
    railCols.forEach((col, idx) => {
      const halfSuffix = splitRails ? (col <= midCol ? ':A' : ':B') : '';
      const nodeId = `bb:${bp.id}:rail:${r.railKey}${halfSuffix}`;
      const holeId = `${bp.id}:rail:${r.railKey}:${idx + 1}`;
      registerHole({
        holeId,
        breadboardId: bp.id,
        nodeId,
        zone: r.zone,
        col,
        row: r.row,
        localX: padX + (col - 1) * pitch,
        localY: r.y,
      });
    });
  }

  // Main terminal strips: rows a-e (top) and f-j (bottom)
  // Center gap between e (y = 148) and f (y = 192) is 44px (~2.44 pitches, DIP-friendly)
  // Let's align exact pitch multiples for DIP & resistors:
  // a: 76, b: 94, c: 112, d: 130, e: 148  (step 18)
  // gap: 148 -> 202 = 54px = 3 * 18px (exact 0.3 in DIP standard!)
  // f: 202, g: 220, h: 238, i: 256, j: 274 (step 18)
  const topStartY = 76;
  const botStartY = 202;

  for (let col = 1; col <= spec.columns; col++) {
    const x = padX + (col - 1) * pitch;

    TOP_ROWS.forEach((row, rIdx) => {
      const nodeId = `bb:${bp.id}:c${col}:top`;
      const holeId = `${bp.id}:main:${col}:${row}`;
      registerHole({
        holeId,
        breadboardId: bp.id,
        nodeId,
        zone: 'main-top',
        col,
        row,
        localX: x,
        localY: topStartY + rIdx * pitch,
      });
    });

    BOT_ROWS.forEach((row, rIdx) => {
      const nodeId = `bb:${bp.id}:c${col}:bottom`;
      const holeId = `${bp.id}:main:${col}:${row}`;
      registerHole({
        holeId,
        breadboardId: bp.id,
        nodeId,
        zone: 'main-bottom',
        col,
        row,
        localX: x,
        localY: botStartY + rIdx * pitch,
      });
    });
  }

  return {
    placement: bp,
    spec,
    width,
    height,
    holes,
    holeMap,
    nodeToHoles,
  };
}

export function holeWorldPosition(board: GeneratedBreadboard, hole: BreadboardHole): { x: number; y: number } {
  return {
    x: board.placement.placement.x + hole.localX,
    y: board.placement.placement.y + hole.localY,
  };
}

export function findNearestHole(
  boards: GeneratedBreadboard[],
  worldX: number,
  worldY: number,
  maxDist = PITCH_PX * 0.55
): { board: GeneratedBreadboard; hole: BreadboardHole; dist: number } | null {
  let best: { board: GeneratedBreadboard; hole: BreadboardHole; dist: number } | null = null;
  for (const board of boards) {
    const bx = board.placement.placement.x;
    const by = board.placement.placement.y;
    if (
      worldX < bx - maxDist ||
      worldX > bx + board.width + maxDist ||
      worldY < by - maxDist ||
      worldY > by + board.height + maxDist
    ) {
      continue;
    }
    for (const hole of board.holes) {
      const hx = bx + hole.localX;
      const hy = by + hole.localY;
      const d = Math.hypot(worldX - hx, worldY - hy);
      if (d <= maxDist && (!best || d < best.dist)) {
        best = { board, hole, dist: d };
      }
    }
  }
  return best;
}
