import React from 'react';
import { Vec3 } from '../data/types';
import { IsoCamera, project, pts } from './iso';

export const INK_STROKE = '#17213a';

interface IsoBoxProps {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  cam: IsoCamera;
  topColor: string;
  leftColor: string;
  rightColor: string;
  stroke?: string;
  strokeWidth?: number;
  shadow?: boolean;
  opacity?: number;
}

/**
 * Draw an isometric rectangular prism with flat 3-tone shading and dark navy outline.
 * Automatically picks the visible front faces for any 90° camera rotation step!
 */
export const IsoBox: React.FC<IsoBoxProps> = ({
  x,
  y,
  z,
  w,
  d,
  h,
  cam,
  topColor,
  leftColor,
  rightColor,
  stroke = INK_STROKE,
  strokeWidth = 1.25,
  shadow = false,
  opacity = 1,
}) => {
  // Eight corners of the box
  const c000 = project({ x, y, z }, cam);
  const c100 = project({ x: x + w, y, z }, cam);
  const c110 = project({ x: x + w, y: y + d, z }, cam);
  const c010 = project({ x, y: y + d, z }, cam);

  const c001 = project({ x, y, z: z + h }, cam);
  const c101 = project({ x: x + w, y, z: z + h }, cam);
  const c111 = project({ x: x + w, y: y + d, z: z + h }, cam);
  const c011 = project({ x, y: y + d, z: z + h }, cam);

  // Determine the two visible vertical faces based on rotStep
  let faceA: typeof c000[];
  let faceB: typeof c000[];
  switch (cam.rotStep) {
    case 1:
      // Front-most corner is (0, d)
      faceA = [c000, c010, c011, c001]; // x=0 face (left-front)
      faceB = [c010, c110, c111, c011]; // y=d face (right-front)
      break;
    case 2:
      // Front-most corner is (0, 0)
      faceA = [c100, c000, c001, c101]; // y=0 face
      faceB = [c000, c010, c011, c001]; // x=0 face
      break;
    case 3:
      // Front-most corner is (w, 0)
      faceA = [c110, c100, c101, c111]; // x=w face
      faceB = [c100, c000, c001, c101]; // y=0 face
      break;
    default:
      // Front-most corner is (w, d)
      faceA = [c010, c110, c111, c011]; // y=d face (bottom-left front)
      faceB = [c110, c100, c101, c111]; // x=w face (bottom-right front)
      break;
  }

  const shadowPts = shadow
    ? pts([
        project({ x: x - 3, y: y + 4, z: 0 }, cam),
        project({ x: x + w + 3, y: y + 4, z: 0 }, cam),
        project({ x: x + w + 3, y: y + d + 6, z: 0 }, cam),
        project({ x: x - 3, y: y + d + 6, z: 0 }, cam),
      ])
    : null;

  return (
    <g opacity={opacity}>
      {shadowPts && <polygon points={shadowPts} fill="#19243b" opacity={0.11} />}
      <polygon
        points={pts(faceA)}
        fill={leftColor}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <polygon
        points={pts(faceB)}
        fill={rightColor}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <polygon
        points={pts([c001, c101, c111, c011])}
        fill={topColor}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </g>
  );
};

interface IsoCylinderProps {
  cx: number;
  cy: number;
  z: number;
  r: number;
  h: number;
  cam: IsoCamera;
  topColor: string;
  sideColor: string;
  highlightColor?: string;
  stroke?: string;
  strokeWidth?: number;
  shadow?: boolean;
}

/** Upright isometric cylinder with elliptical top, shaded barrel, and cast shadow */
export const IsoCylinder: React.FC<IsoCylinderProps> = ({
  cx,
  cy,
  z,
  r,
  h,
  cam,
  topColor,
  sideColor,
  highlightColor,
  stroke = INK_STROKE,
  strokeWidth = 1.25,
  shadow = false,
}) => {
  const bot = project({ x: cx, y: cy, z }, cam);
  const top = project({ x: cx, y: cy, z: z + h }, cam);
  const rx = r * 1.22 * cam.scale;
  const ry = r * 0.7 * cam.scale;

  const bodyPath = [
    `M ${(top.x - rx).toFixed(1)},${top.y.toFixed(1)}`,
    `L ${(bot.x - rx).toFixed(1)},${bot.y.toFixed(1)}`,
    `A ${rx.toFixed(1)},${ry.toFixed(1)} 0 0,0 ${(bot.x + rx).toFixed(1)},${bot.y.toFixed(1)}`,
    `L ${(top.x + rx).toFixed(1)},${top.y.toFixed(1)}`,
    'Z',
  ].join(' ');

  return (
    <g>
      {shadow && (
        <ellipse
          cx={bot.x + 2}
          cy={bot.y + 3}
          rx={rx * 1.08}
          ry={ry * 1.1}
          fill="#19243b"
          opacity={0.14}
        />
      )}
      <path
        d={bodyPath}
        fill={sideColor}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {highlightColor && (
        <path
          d={`M ${(top.x - rx * 0.45).toFixed(1)},${(top.y + ry * 0.4).toFixed(1)} L ${(bot.x - rx * 0.45).toFixed(1)},${(bot.y + ry * 0.4).toFixed(1)}`}
          stroke={highlightColor}
          strokeWidth={Math.max(1.6, rx * 0.28)}
          strokeLinecap="round"
          opacity={0.45}
        />
      )}
      <ellipse
        cx={top.x}
        cy={top.y}
        rx={rx}
        ry={ry}
        fill={topColor}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    </g>
  );
};

interface IsoWireProps {
  from: Vec3;
  to: Vec3;
  arcHeight?: number;
  color: string;
  cam: IsoCamera;
  liveActive?: boolean;
  liveLabel?: string;
  showOverlay?: boolean;
  labelT?: number;
}

/** Curved isometric jumper wire with plug collars, cast shadow, specular sheen, and optional live signal flow */
export const IsoWire: React.FC<IsoWireProps> = ({
  from,
  to,
  arcHeight = 40,
  color,
  cam,
  liveActive = false,
  liveLabel,
  showOverlay = false,
  labelT = 0.5,
}) => {
  const p0 = project(from, cam);
  const p3 = project(to, cam);

  const mid: Vec3 = {
    x: (from.x + to.x) * 0.5,
    y: (from.y + to.y) * 0.5,
    z: Math.max(from.z, to.z) + arcHeight,
  };
  const c1 = project(
    {
      x: from.x + (to.x - from.x) * 0.22,
      y: from.y + (to.y - from.y) * 0.22,
      z: Math.max(from.z, to.z) + arcHeight * 0.92,
    },
    cam
  );
  const c2 = project(
    {
      x: from.x + (to.x - from.x) * 0.78,
      y: from.y + (to.y - from.y) * 0.78,
      z: Math.max(from.z, to.z) + arcHeight * 0.92,
    },
    cam
  );
  const pMid = project(mid, cam);

  // Ground shadow curve
  const s0 = project({ x: from.x, y: from.y, z: 10 }, cam);
  const s3 = project({ x: to.x, y: to.y, z: 10 }, cam);
  const sm = project({ x: mid.x + 6, y: mid.y + 8, z: 10 }, cam);

  const d = `M ${p0.x.toFixed(1)},${p0.y.toFixed(1)} C ${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)}`;
  const dShadow = `M ${s0.x.toFixed(1)},${s0.y.toFixed(1)} Q ${sm.x.toFixed(1)},${sm.y.toFixed(1)} ${s3.x.toFixed(1)},${s3.y.toFixed(1)}`;

  const sw = 4.2 * Math.max(0.85, Math.min(1.25, cam.scale));

  // Label position along Bezier curve at t = labelT
  const t = Math.max(0.2, Math.min(0.8, labelT));
  const mt = 1 - t;
  const lx = mt * mt * mt * p0.x + 3 * mt * mt * t * c1.x + 3 * mt * t * t * c2.x + t * t * t * p3.x;
  const ly = mt * mt * mt * p0.y + 3 * mt * mt * t * c1.y + 3 * mt * t * t * c2.y + t * t * t * p3.y;

  return (
    <g>
      {/* Cast shadow on workspace */}
      <path d={dShadow} fill="none" stroke="#19243b" strokeWidth={sw} opacity={0.09} strokeLinecap="round" />

      {/* Black jumper boot collars at each end */}
      <rect
        x={p0.x - 3}
        y={p0.y - 6}
        width={6}
        height={8}
        rx={1.5}
        fill="#1e2738"
        stroke={INK_STROKE}
        strokeWidth={1}
      />
      <rect
        x={p3.x - 3}
        y={p3.y - 6}
        width={6}
        height={8}
        rx={1.5}
        fill="#1e2738"
        stroke={INK_STROKE}
        strokeWidth={1}
      />

      {/* Dark outline under-stroke */}
      <path d={d} fill="none" stroke={INK_STROKE} strokeWidth={sw + 2.4} strokeLinecap="round" />
      {/* Main wire jacket */}
      <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" />
      {/* Top specular highlight */}
      <path
        d={d}
        fill="none"
        stroke="#ffffff"
        strokeWidth={Math.max(1.1, sw * 0.28)}
        strokeLinecap="round"
        opacity={0.38}
      />

      {/* Live animated flow dashes when simulation is running */}
      {showOverlay && liveActive && (
        <path
          d={d}
          fill="none"
          stroke="#7ef9f3"
          strokeWidth={Math.max(2, sw * 0.55)}
          strokeDasharray="6 10"
          strokeLinecap="round"
          className="wire-flow-anim"
        />
      )}

      {/* Compact inline signal badge when live overlay is active */}
      {showOverlay && liveLabel && (
        <g transform={`translate(${lx.toFixed(1)}, ${(ly - 2).toFixed(1)})`}>
          <rect
            x={-(liveLabel.length * 3.4 + 7)}
            y={-9}
            width={liveLabel.length * 6.8 + 14}
            height={17}
            rx={4}
            fill="#182236"
            stroke={liveActive ? '#1fb5b0' : '#475569'}
            strokeWidth={1.1}
          />
          <text
            x={0}
            y={2.5}
            textAnchor="middle"
            fill={liveActive ? '#7ef9f3' : '#e2e8f0'}
            fontSize={8.5}
            fontWeight={600}
            fontFamily="JetBrains Mono, monospace"
          >
            {liveLabel}
          </text>
        </g>
      )}
      {/* Reference midpoint unused lint guard */}
      <circle cx={pMid.x} cy={pMid.y} r={0} fill="none" />
    </g>
  );
};
