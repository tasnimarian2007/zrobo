import { Vec3 } from './types';

/** Uno board dimensions in isometric world units */
export const UNO_SIZE = { w: 156, d: 112, h: 10 };

/** Breadboard dimensions in isometric world units */
export const BB_SIZE = { w: 128, d: 86, h: 12 };

/** Standard single-board centered position (Lesson 1) */
export const UNO_SOLO_POS: Vec3 = { x: -78, y: -56, z: 0 };

/** Standard board + breadboard workbench positions (Lessons 2-5, 7, 8) */
export const UNO_DUAL_POS: Vec3 = { x: -92, y: 10, z: 0 };
export const BB_DUAL_POS: Vec3 = { x: 76, y: -74, z: 0 };

/** Helper to compute world position of a named pin on the Uno board */
export function unoPin(boardPos: Vec3, pin: string): Vec3 {
  const bx = boardPos.x;
  const by = boardPos.y;
  const bz = boardPos.z + 20; // top of female header block

  // Digital header along top edge (y = 8): GND, 13..8 (block 1), 7..0 (block 2)
  const digitalMap: Record<string, number> = {
    GND_TOP: 54,
    D13: 60,
    D12: 66,
    D11: 72,
    D10: 78,
    D9: 84,
    D8: 90,
    D7: 100,
    D6: 106,
    D5: 112,
    D4: 118,
    D3: 124,
    D2: 130,
    D1: 136,
    D0: 142,
  };
  if (pin in digitalMap) {
    return { x: bx + digitalMap[pin], y: by + 8, z: bz };
  }

  // Power header along bottom edge (y = 104)
  const powerMap: Record<string, number> = {
    '3V3': 68,
    '5V': 74,
    GND: 80,
    GND2: 86,
    VIN: 92,
  };
  if (pin in powerMap) {
    return { x: bx + powerMap[pin], y: by + 104, z: bz };
  }

  // Analog header along bottom edge (y = 104)
  const analogMap: Record<string, number> = {
    A0: 108,
    A1: 114,
    A2: 120,
    A3: 126,
    A4: 132,
    A5: 138,
  };
  if (pin in analogMap) {
    return { x: bx + analogMap[pin], y: by + 104, z: bz };
  }

  return { x: bx + 78, y: by + 56, z: bz };
}

/** Helper to compute world position of a breadboard coordinate (col 0..19, row 0..9) */
export function bbHole(bbPos: Vec3, col: number, row: number): Vec3 {
  // 20 visible tie columns spaced by 5.6 units along x, rows across y with center trough
  const x = bbPos.x + 11 + col * 5.6;
  // rows 0..1 top rail, 2..5 upper strip, 6..9 lower strip, 10..11 bottom rail
  const rowY = [7, 13, 23, 29, 35, 41, 51, 57, 63, 69, 77, 82];
  const y = bbPos.y + (rowY[row] ?? 44);
  return { x, y, z: bbPos.z + BB_SIZE.h };
}
