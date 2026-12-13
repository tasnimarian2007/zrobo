import React from 'react';
import { Vec3 } from '../../data/types';
import { BB_SIZE, bbHole } from '../../data/boardCoords';
import { IsoCamera, project, pts } from '../iso';
import { INK_STROKE, IsoBox } from '../primitives';

interface BreadboardProps {
  pos: Vec3;
  cam: IsoCamera;
}

export const Breadboard: React.FC<BreadboardProps> = ({ pos, cam }) => {
  const { x, y, z } = pos;
  const { w, d, h } = BB_SIZE;
  const topZ = z + h + 0.2;

  // Power rail coloured lines
  const railLine = (ry: number, color: string) => {
    const a = project({ x: x + 8, y: y + ry, z: topZ }, cam);
    const b = project({ x: x + w - 8, y: y + ry, z: topZ }, cam);
    return (
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={color}
        strokeWidth={1.5 * cam.scale}
        opacity={0.75}
      />
    );
  };

  // Center DIP channel groove
  const trough = pts([
    project({ x: x + 4, y: y + 44, z: topZ }, cam),
    project({ x: x + w - 4, y: y + 44, z: topZ }, cam),
    project({ x: x + w - 4, y: y + 48, z: topZ }, cam),
    project({ x: x + 4, y: y + 48, z: topZ }, cam),
  ]);

  // Visible rows of tie-points
  const rows = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <g>
      <IsoBox
        x={x}
        y={y}
        z={z}
        w={w}
        d={d}
        h={h}
        cam={cam}
        topColor="#f5f1e6"
        leftColor="#ddd5c2"
        rightColor="#c8bfa9"
        shadow
      />

      {/* Red + and Blue - power rail markings */}
      {railLine(4, '#dc2626')}
      {railLine(16, '#2563eb')}
      {railLine(74, '#dc2626')}
      {railLine(84, '#2563eb')}

      {/* Center trough */}
      <polygon points={trough} fill="#ded6c3" stroke={INK_STROKE} strokeWidth={0.7} opacity={0.85} />

      {/* Tie-point socket holes */}
      <g fill="#2b3344">
        {rows.map((r) =>
          Array.from({ length: 20 }).map((_, c) => {
            // Power rails skip every 6th hole in real breadboards for clean spacing
            if ((r <= 1 || r >= 10) && (c === 5 || c === 14)) return null;
            const p = project(bbHole(pos, c, r), cam);
            return (
              <rect
                key={`${r}-${c}`}
                x={p.x - 1.15 * cam.scale}
                y={p.y - 0.85 * cam.scale}
                width={2.3 * cam.scale}
                height={1.7 * cam.scale}
                rx={0.4}
              />
            );
          })
        )}
      </g>
    </g>
  );
};
