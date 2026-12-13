import React from 'react';
import { ObstacleKind, Vec3 } from '../../data/types';
import { IsoCamera, project, pts } from '../iso';
import { INK_STROKE, IsoBox, IsoCylinder } from '../primitives';

export const LED_PALETTE = [
  { name: 'Red', hex: '#ef4444', dark: '#991b1b', glow: '#f87171' },
  { name: 'Green', hex: '#22c55e', dark: '#166534', glow: '#4ade80' },
  { name: 'Blue', hex: '#3b82f6', dark: '#1d4ed8', glow: '#60a5fa' },
  { name: 'Amber', hex: '#f59e0b', dark: '#b45309', glow: '#fcd34d' },
  { name: 'White', hex: '#e2e8f0', dark: '#64748b', glow: '#ffffff' },
];

export const RESISTOR_VALUES = [
  { label: '220 Ω', bands: ['#dc2626', '#dc2626', '#92400e', '#d4af37'], brightnessFactor: 1.0 },
  { label: '470 Ω', bands: ['#eab308', '#7e22ce', '#92400e', '#d4af37'], brightnessFactor: 0.72 },
  { label: '1 kΩ', bands: ['#92400e', '#111827', '#dc2626', '#d4af37'], brightnessFactor: 0.48 },
  { label: '10 kΩ', bands: ['#92400e', '#111827', '#f97316', '#d4af37'], brightnessFactor: 0.25 },
];

interface CommonHover {
  onHover?: (x: number, y: number) => void;
  onLeave?: () => void;
}

/* ==================== 5MM LED ==================== */
interface LedPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  colorIndex: number;
  brightness: number; // 0..1
  onClick?: () => void;
  badgeText?: string;
}

export const LedPart: React.FC<LedPartProps> = ({
  pos,
  cam,
  colorIndex,
  brightness,
  onClick,
  onHover,
  onLeave,
  badgeText,
}) => {
  const pal = LED_PALETTE[colorIndex % LED_PALETTE.length];
  const leg1b = project({ x: pos.x - 2.2, y: pos.y, z: pos.z }, cam);
  const leg1t = project({ x: pos.x - 2.2, y: pos.y, z: pos.z + 10 }, cam);
  const leg2b = project({ x: pos.x + 2.2, y: pos.y, z: pos.z }, cam);
  const leg2t = project({ x: pos.x + 2.2, y: pos.y, z: pos.z + 10 }, cam);
  const base = project({ x: pos.x, y: pos.y, z: pos.z + 10 }, cam);
  const domeTop = project({ x: pos.x, y: pos.y, z: pos.z + 25 }, cam);
  const rx = 6.8 * cam.scale;
  const ry = 4.2 * cam.scale;
  const b = Math.max(0, Math.min(1, brightness));

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onMouseEnter={() => onHover?.(domeTop.x, domeTop.y - 10)}
      onMouseLeave={onLeave}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {/* Cast shadow */}
      <ellipse cx={base.x + 2} cy={leg1b.y + 2} rx={rx * 0.9} ry={ry * 0.8} fill="#19243b" opacity={0.14} />

      {/* Metal leads */}
      <line x1={leg1b.x} y1={leg1b.y} x2={leg1t.x} y2={leg1t.y} stroke="#94a3b8" strokeWidth={2.2 * cam.scale} />
      <line x1={leg2b.x} y1={leg2b.y} x2={leg2t.x} y2={leg2t.y} stroke="#cbd5e1" strokeWidth={2.2 * cam.scale} />

      {/* Glow halo when lit */}
      {b > 0.04 && (
        <>
          <circle cx={domeTop.x} cy={domeTop.y + 4} r={28 * cam.scale} fill={pal.glow} opacity={0.28 * b} />
          <circle cx={domeTop.x} cy={domeTop.y + 4} r={16 * cam.scale} fill={pal.glow} opacity={0.48 * b} />
        </>
      )}

      {/* Rim collar */}
      <ellipse cx={base.x} cy={base.y} rx={rx * 1.12} ry={ry * 1.05} fill={b > 0.1 ? pal.hex : pal.dark} stroke={INK_STROKE} strokeWidth={1.3} />

      {/* Domed lens body */}
      <path
        d={`M ${(base.x - rx).toFixed(1)},${base.y.toFixed(1)} L ${(base.x - rx).toFixed(1)},${(domeTop.y + 3).toFixed(1)} A ${rx.toFixed(1)},${(rx * 1.05).toFixed(1)} 0 0,1 ${(base.x + rx).toFixed(1)},${(domeTop.y + 3).toFixed(1)} L ${(base.x + rx).toFixed(1)},${base.y.toFixed(1)} A ${rx.toFixed(1)},${ry.toFixed(1)} 0 0,1 ${(base.x - rx).toFixed(1)},${base.y.toFixed(1)} Z`}
        fill={b > 0.08 ? pal.hex : pal.dark}
        stroke={INK_STROKE}
        strokeWidth={1.35}
      />

      {/* Inner hot core when glowing */}
      {b > 0.1 && (
        <ellipse
          cx={domeTop.x}
          cy={domeTop.y + 6}
          rx={rx * 0.55}
          ry={rx * 0.65}
          fill="#ffffff"
          opacity={0.55 * b}
        />
      )}

      {/* Glossy highlight streak */}
      <path
        d={`M ${(base.x - rx * 0.52).toFixed(1)},${(base.y - 2).toFixed(1)} Q ${(base.x - rx * 0.55).toFixed(1)},${(domeTop.y + 5).toFixed(1)} ${(base.x - rx * 0.15).toFixed(1)},${(domeTop.y + 1).toFixed(1)}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth={2 * cam.scale}
        strokeLinecap="round"
        opacity={0.65}
      />

      {badgeText && <FloatingBadge x={domeTop.x} y={domeTop.y - 16} text={badgeText} />}
    </g>
  );
};

/* ==================== AXIAL RESISTOR ==================== */
interface ResistorPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  valueIndex: number;
  fixedLabel?: string;
  onClick?: () => void;
}

export const ResistorPart: React.FC<ResistorPartProps> = ({
  pos,
  cam,
  valueIndex,
  fixedLabel,
  onClick,
  onHover,
  onLeave,
}) => {
  const rv =
    fixedLabel === '10kΩ'
      ? RESISTOR_VALUES[3]
      : fixedLabel === '220Ω'
        ? RESISTOR_VALUES[0]
        : RESISTOR_VALUES[valueIndex % RESISTOR_VALUES.length];

  const leftFoot = project({ x: pos.x - 10, y: pos.y, z: pos.z }, cam);
  const leftKnee = project({ x: pos.x - 10, y: pos.y, z: pos.z + 7 }, cam);
  const rightKnee = project({ x: pos.x + 10, y: pos.y, z: pos.z + 7 }, cam);
  const rightFoot = project({ x: pos.x + 10, y: pos.y, z: pos.z }, cam);
  const mid = project({ x: pos.x, y: pos.y, z: pos.z + 7 }, cam);

  const angle = (Math.atan2(rightKnee.y - leftKnee.y, rightKnee.x - leftKnee.x) * 180) / Math.PI;
  const bw = 15 * cam.scale;
  const bh = 6.2 * cam.scale;

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onMouseEnter={() => onHover?.(mid.x, mid.y - 10)}
      onMouseLeave={onLeave}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {/* Bent wire legs */}
      <polyline
        points={pts([leftFoot, leftKnee, rightKnee, rightFoot])}
        fill="none"
        stroke={INK_STROKE}
        strokeWidth={3.4 * cam.scale}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points={pts([leftFoot, leftKnee, rightKnee, rightFoot])}
        fill="none"
        stroke="#cbd5e1"
        strokeWidth={1.8 * cam.scale}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Ceramic resistor body + colour bands */}
      <g transform={`translate(${mid.x.toFixed(1)}, ${mid.y.toFixed(1)}) rotate(${angle.toFixed(1)})`}>
        <rect
          x={-bw / 2}
          y={-bh / 2}
          width={bw}
          height={bh}
          rx={bh * 0.45}
          fill="#e7c994"
          stroke={INK_STROKE}
          strokeWidth={1.25}
        />
        {rv.bands.map((col, i) => (
          <rect
            key={i}
            x={-bw * 0.34 + i * (bw * 0.2)}
            y={-bh / 2 + 0.6}
            width={bw * 0.11}
            height={bh - 1.2}
            fill={col}
          />
        ))}
        <line
          x1={-bw * 0.36}
          y1={-bh * 0.22}
          x2={bw * 0.36}
          y2={-bh * 0.22}
          stroke="#ffffff"
          strokeWidth={1}
          opacity={0.45}
        />
      </g>
    </g>
  );
};

/* ==================== TACTILE PUSH BUTTON ==================== */
interface PushButtonPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  pressed: boolean;
  onPressStart: () => void;
  onPressEnd: () => void;
  badgeText?: string;
}

export const PushButtonPart: React.FC<PushButtonPartProps> = ({
  pos,
  cam,
  pressed,
  onPressStart,
  onPressEnd,
  onHover,
  onLeave,
  badgeText,
}) => {
  const bx = pos.x - 10;
  const by = pos.y - 10;
  const bz = pos.z;
  const capH = pressed ? 2.2 : 6.2;
  const topPt = project({ x: pos.x, y: pos.y, z: bz + 16 }, cam);

  return (
    <g
      onPointerDown={(e) => {
        e.stopPropagation();
        onPressStart();
      }}
      onPointerUp={(e) => {
        e.stopPropagation();
        onPressEnd();
      }}
      onPointerLeave={() => {
        onPressEnd();
        onLeave?.();
      }}
      onMouseEnter={() => onHover?.(topPt.x, topPt.y - 8)}
      style={{ cursor: 'pointer' }}
    >
      {/* Square black base */}
      <IsoBox
        x={bx}
        y={by}
        z={bz}
        w={20}
        d={20}
        h={7}
        cam={cam}
        topColor="#333c4d"
        leftColor="#232a38"
        rightColor="#161b26"
        shadow
      />
      {/* Corner metal rivets */}
      {[
        [bx + 3, by + 3],
        [bx + 17, by + 3],
        [bx + 3, by + 17],
        [bx + 17, by + 17],
      ].map(([rx, ry], i) => {
        const rp = project({ x: rx, y: ry, z: bz + 7.2 }, cam);
        return <circle key={i} cx={rp.x} cy={rp.y} r={1.6 * cam.scale} fill="#cbd5e1" stroke={INK_STROKE} strokeWidth={0.7} />;
      })}
      {/* Red plunger cap */}
      <IsoCylinder
        cx={pos.x}
        cy={pos.y}
        z={bz + 7}
        r={6.6}
        h={capH}
        cam={cam}
        topColor={pressed ? '#f87171' : '#ef4444'}
        sideColor="#b91c1c"
        highlightColor="#fecaca"
      />
      {badgeText && <FloatingBadge x={topPt.x} y={topPt.y - 12} text={badgeText} />}
    </g>
  );
};

/* ==================== ROTARY POTENTIOMETER ==================== */
interface PotentiometerPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  /** 0..1 normalized knob angle */
  angle: number;
  onDragStart: (e: React.PointerEvent) => void;
  badgeText?: string;
}

export const PotentiometerPart: React.FC<PotentiometerPartProps> = ({
  pos,
  cam,
  angle,
  onDragStart,
  onHover,
  onLeave,
  badgeText,
}) => {
  const bx = pos.x - 11;
  const by = pos.y - 11;
  const bz = pos.z;
  const knobTop = project({ x: pos.x, y: pos.y, z: bz + 26 }, cam);

  // Indicator notch travels from -135° to +135° around elliptical top
  const rad = ((-135 + angle * 270) * Math.PI) / 180;
  const rx = 9.5 * 1.2 * cam.scale;
  const ry = 9.5 * 0.7 * cam.scale;
  const ix = knobTop.x + Math.cos(rad) * rx * 0.75;
  const iy = knobTop.y + Math.sin(rad) * ry * 0.75;

  return (
    <g
      onPointerDown={(e) => {
        e.stopPropagation();
        onDragStart(e);
      }}
      onMouseEnter={() => onHover?.(knobTop.x, knobTop.y - 12)}
      onMouseLeave={onLeave}
      style={{ cursor: 'grab' }}
    >
      {/* Blue trimmer housing */}
      <IsoBox
        x={bx}
        y={by}
        z={bz}
        w={22}
        d={22}
        h={10}
        cam={cam}
        topColor="#3b67c4"
        leftColor="#294a96"
        rightColor="#1e3773"
        shadow
      />
      {/* Tall charcoal knurled dial */}
      <IsoCylinder
        cx={pos.x}
        cy={pos.y}
        z={bz + 10}
        r={9.5}
        h={16}
        cam={cam}
        topColor="#2b3446"
        sideColor="#1e2533"
        highlightColor="#64748b"
      />
      {/* Subtle teal ring on top & crisp white pointer notch */}
      <ellipse
        cx={knobTop.x}
        cy={knobTop.y}
        rx={rx * 0.85}
        ry={ry * 0.85}
        fill="none"
        stroke="#475569"
        strokeWidth={1.1}
      />
      <line
        x1={knobTop.x}
        y1={knobTop.y}
        x2={ix}
        y2={iy}
        stroke="#7ef9f3"
        strokeWidth={2.6 * cam.scale}
        strokeLinecap="round"
      />
      <circle cx={knobTop.x} cy={knobTop.y} r={2.2 * cam.scale} fill="#e2e8f0" />

      {badgeText && <FloatingBadge x={knobTop.x} y={knobTop.y - 16} text={badgeText} />}
    </g>
  );
};

/* ==================== RGB LED ==================== */
interface RgbLedPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  r: number; // 0..255
  g: number;
  b: number;
  onClick?: () => void;
  badgeText?: string;
}

export const RgbLedPart: React.FC<RgbLedPartProps> = ({
  pos,
  cam,
  r,
  g,
  b,
  onClick,
  onHover,
  onLeave,
  badgeText,
}) => {
  const intensity = Math.max(r, g, b) / 255;
  const fillHex = intensity > 0.04 ? `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})` : '#d8dde6';
  const base = project({ x: pos.x, y: pos.y, z: pos.z + 12 }, cam);
  const top = project({ x: pos.x, y: pos.y, z: pos.z + 29 }, cam);
  const rx = 8.2 * cam.scale;
  const ry = 4.9 * cam.scale;

  // Four metal legs
  const legOffsets = [-4.5, -1.5, 1.5, 4.5];

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onMouseEnter={() => onHover?.(top.x, top.y - 10)}
      onMouseLeave={onLeave}
      style={{ cursor: 'pointer' }}
    >
      {legOffsets.map((dx, i) => {
        const p0 = project({ x: pos.x + dx, y: pos.y, z: pos.z }, cam);
        const p1 = project({ x: pos.x + dx, y: pos.y, z: pos.z + 12 }, cam);
        return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#94a3b8" strokeWidth={1.9 * cam.scale} />;
      })}

      {/* Outer RGB glow bloom */}
      {intensity > 0.05 && (
        <>
          <circle cx={top.x} cy={top.y + 5} r={34 * cam.scale} fill={fillHex} opacity={0.28 * intensity} />
          <circle cx={top.x} cy={top.y + 5} r={19 * cam.scale} fill={fillHex} opacity={0.52 * intensity} />
        </>
      )}

      {/* Collar & frosted dome */}
      <ellipse cx={base.x} cy={base.y} rx={rx * 1.12} ry={ry * 1.05} fill={fillHex} stroke={INK_STROKE} strokeWidth={1.3} />
      <path
        d={`M ${(base.x - rx).toFixed(1)},${base.y.toFixed(1)} L ${(base.x - rx).toFixed(1)},${(top.y + 4).toFixed(1)} A ${rx.toFixed(1)},${(rx * 1.08).toFixed(1)} 0 0,1 ${(base.x + rx).toFixed(1)},${(top.y + 4).toFixed(1)} L ${(base.x + rx).toFixed(1)},${base.y.toFixed(1)} A ${rx.toFixed(1)},${ry.toFixed(1)} 0 0,1 ${(base.x - rx).toFixed(1)},${base.y.toFixed(1)} Z`}
        fill={fillHex}
        stroke={INK_STROKE}
        strokeWidth={1.35}
      />
      {intensity > 0.1 && (
        <ellipse cx={top.x} cy={top.y + 7} rx={rx * 0.5} ry={rx * 0.6} fill="#ffffff" opacity={0.48 * intensity} />
      )}
      <path
        d={`M ${(base.x - rx * 0.5).toFixed(1)},${(base.y - 2).toFixed(1)} Q ${(base.x - rx * 0.52).toFixed(1)},${(top.y + 6).toFixed(1)} ${(base.x - rx * 0.14).toFixed(1)},${(top.y + 2).toFixed(1)}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth={2.1 * cam.scale}
        strokeLinecap="round"
        opacity={0.72}
      />

      {badgeText && <FloatingBadge x={top.x} y={top.y - 16} text={badgeText} />}
    </g>
  );
};

/* ==================== HC-SR04 ULTRASONIC SENSOR ==================== */
interface HcSr04PartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  pingActive: boolean;
  distanceCm: number;
}

export const HcSr04Part: React.FC<HcSr04PartProps> = ({
  pos,
  cam,
  pingActive,
  distanceCm,
  onHover,
  onLeave,
}) => {
  const bx = pos.x - 24;
  const by = pos.y - 3;
  const bz = pos.z;

  // Front face of the upright blue PCB faces +y
  const leftEye = project({ x: pos.x - 12, y: pos.y + 6, z: bz + 16 }, cam);
  const rightEye = project({ x: pos.x + 12, y: pos.y + 6, z: bz + 16 }, cam);
  const topCenter = project({ x: pos.x, y: pos.y, z: bz + 30 }, cam);

  const eyeRx = 7.4 * cam.scale;
  const eyeRy = 8.4 * cam.scale;

  // Ultrasonic wave arcs travelling toward +y
  const waveMid = project({ x: pos.x, y: pos.y + 22, z: bz + 15 }, cam);

  return (
    <g
      onMouseEnter={() => onHover?.(topCenter.x, topCenter.y - 8)}
      onMouseLeave={onLeave}
      style={{ cursor: 'pointer' }}
    >
      {/* Four vertical header pins */}
      {[-9, -3, 3, 9].map((dx, i) => {
        const p0 = project({ x: pos.x + dx, y: pos.y, z: bz - 2 }, cam);
        const p1 = project({ x: pos.x + dx, y: pos.y, z: bz + 5 }, cam);
        return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#cbd5e1" strokeWidth={2 * cam.scale} />;
      })}

      {/* Upright blue module PCB */}
      <IsoBox
        x={bx}
        y={by}
        z={bz + 4}
        w={48}
        d={6}
        h={24}
        cam={cam}
        topColor="#3b63b8"
        leftColor="#2b4c96"
        rightColor="#1e3873"
        shadow
      />

      {/* Silver transducer barrels (T and R) */}
      {[leftEye, rightEye].map((ep, idx) => (
        <g key={idx}>
          <ellipse
            cx={ep.x - 2.5 * cam.scale}
            cy={ep.y - 1.5 * cam.scale}
            rx={eyeRx * 1.06}
            ry={eyeRy * 1.04}
            fill="#94a3b8"
            stroke={INK_STROKE}
            strokeWidth={1.3}
          />
          <ellipse
            cx={ep.x}
            cy={ep.y}
            rx={eyeRx}
            ry={eyeRy}
            fill="#dbe1ea"
            stroke={INK_STROKE}
            strokeWidth={1.35}
          />
          <ellipse
            cx={ep.x}
            cy={ep.y}
            rx={eyeRx * 0.72}
            ry={eyeRy * 0.72}
            fill="#475569"
            stroke={INK_STROKE}
            strokeWidth={1}
          />
          {/* Speaker mesh crosshatch */}
          <line x1={ep.x - eyeRx * 0.5} y1={ep.y} x2={ep.x + eyeRx * 0.5} y2={ep.y} stroke="#94a3b8" strokeWidth={0.9} />
          <line x1={ep.x} y1={ep.y - eyeRy * 0.5} x2={ep.x} y2={ep.y + eyeRy * 0.5} stroke="#94a3b8" strokeWidth={0.9} />
        </g>
      ))}

      {/* Ultrasonic pulse arcs when running */}
      {pingActive && (
        <g opacity={0.85}>
          {[0, 1, 2].map((i) => {
            const p = project({ x: pos.x, y: pos.y + 14 + i * 11, z: bz + 14 }, cam);
            const r = (9 + i * 5) * cam.scale;
            return (
              <path
                key={i}
                d={`M ${(p.x - r * 0.6).toFixed(1)},${(p.y - r * 0.4).toFixed(1)} Q ${(p.x - r * 0.1).toFixed(1)},${(p.y + r * 0.65).toFixed(1)} ${(p.x + r * 0.75).toFixed(1)},${(p.y + r * 0.35).toFixed(1)}`}
                fill="none"
                stroke="#1fb5b0"
                strokeWidth={2}
                strokeLinecap="round"
                className="sonar-wave"
                style={{ animationDelay: `${i * 0.25}s` }}
              />
            );
          })}
          {/* Reference distance line */}
          <circle cx={waveMid.x} cy={waveMid.y} r={0} fill="none" />
        </g>
      )}
      {pingActive && <FloatingBadge x={topCenter.x} y={topCenter.y - 12} text={`${Math.round(distanceCm)} cm`} />}
    </g>
  );
};

/* ==================== OBSTACLE (CAR / BOX / BALL / WALL) ==================== */
interface ObstaclePartProps extends CommonHover {
  /** Base sensor front position; obstacle slides along +y based on distanceCm */
  sensorPos: Vec3;
  distanceCm: number; // 5..60 cm
  kind: ObstacleKind;
  cam: IsoCamera;
  onDragStart: (e: React.PointerEvent) => void;
  onClick?: () => void;
  showBeam?: boolean;
}

export function obstacleWorldPos(sensorPos: Vec3, distanceCm: number): Vec3 {
  // Map 5..60 cm -> +y offset 24..118 world units in front of sensor
  const clamped = Math.max(5, Math.min(60, distanceCm));
  const dy = 24 + ((clamped - 5) / 55) * 94;
  return { x: sensorPos.x, y: sensorPos.y + dy, z: 0 };
}

export const ObstaclePart: React.FC<ObstaclePartProps> = ({
  sensorPos,
  distanceCm,
  kind,
  cam,
  onDragStart,
  onClick,
  onHover,
  onLeave,
  showBeam = false,
}) => {
  const pos = obstacleWorldPos(sensorPos, distanceCm);
  const topPt = project({ x: pos.x, y: pos.y, z: 24 }, cam);

  // Dashed measurement line from sensor to obstacle
  const beamStart = project({ x: sensorPos.x, y: sensorPos.y + 8, z: 12 }, cam);
  const beamEnd = project({ x: pos.x, y: pos.y - 14, z: 12 }, cam);
  const beamMid = { x: (beamStart.x + beamEnd.x) * 0.5, y: (beamStart.y + beamEnd.y) * 0.5 };

  return (
    <g>
      {/* Measurement dashed ray */}
      {showBeam && (
        <g>
          <line
            x1={beamStart.x}
            y1={beamStart.y}
            x2={beamEnd.x}
            y2={beamEnd.y}
            stroke="#1fb5b0"
            strokeWidth={1.8}
            strokeDasharray="5 4"
            opacity={0.85}
          />
          <FloatingBadge x={beamMid.x} y={beamMid.y - 12} text={`${Math.round(distanceCm)} cm`} />
        </g>
      )}

      <g
        onPointerDown={(e) => {
          e.stopPropagation();
          onDragStart(e);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        onMouseEnter={() => onHover?.(topPt.x, topPt.y - 10)}
        onMouseLeave={onLeave}
        style={{ cursor: 'grab' }}
      >
        {kind === 'car' && (
          <g>
            {/* Wheels */}
            {[
              [pos.x - 14, pos.y - 13],
              [pos.x - 14, pos.y + 13],
              [pos.x + 14, pos.y - 13],
              [pos.x + 14, pos.y + 13],
            ].map(([wx, wy], i) => {
              const wp = project({ x: wx, y: wy, z: 4 }, cam);
              return (
                <circle
                  key={i}
                  cx={wp.x}
                  cy={wp.y}
                  r={5.2 * cam.scale}
                  fill="#1f2937"
                  stroke={INK_STROKE}
                  strokeWidth={1.2}
                />
              );
            })}
            {/* Lower chassis */}
            <IsoBox
              x={pos.x - 15}
              y={pos.y - 22}
              z={3}
              w={30}
              d={44}
              h={10}
              cam={cam}
              topColor="#f97352"
              leftColor="#ea5838"
              rightColor="#c94326"
              shadow
            />
            {/* Cabin roof */}
            <IsoBox
              x={pos.x - 12}
              y={pos.y - 12}
              z={13}
              w={24}
              d={24}
              h={10}
              cam={cam}
              topColor="#fb8466"
              leftColor="#c7dce8"
              rightColor="#9fc0d4"
            />
            {/* Front headlights */}
            {[-9, 9].map((dx, i) => {
              const hp = project({ x: pos.x + dx, y: pos.y - 22.3, z: 8 }, cam);
              return <circle key={i} cx={hp.x} cy={hp.y} r={2.2 * cam.scale} fill="#fef08a" stroke={INK_STROKE} strokeWidth={0.8} />;
            })}
          </g>
        )}

        {kind === 'box' && (
          <g>
            <IsoBox
              x={pos.x - 15}
              y={pos.y - 15}
              z={0}
              w={30}
              d={30}
              h={26}
              cam={cam}
              topColor="#d9b382"
              leftColor="#c29763"
              rightColor="#a37c4d"
              shadow
            />
            {/* Packing tape stripe across top */}
            <polygon
              points={pts([
                project({ x: pos.x - 15, y: pos.y - 3, z: 26.2 }, cam),
                project({ x: pos.x + 15, y: pos.y - 3, z: 26.2 }, cam),
                project({ x: pos.x + 15, y: pos.y + 3, z: 26.2 }, cam),
                project({ x: pos.x - 15, y: pos.y + 3, z: 26.2 }, cam),
              ])}
              fill="#f3e1c0"
              opacity={0.75}
            />
          </g>
        )}

        {kind === 'ball' && (
          <g>
            {(() => {
              const center = project({ x: pos.x, y: pos.y, z: 14 }, cam);
              const ground = project({ x: pos.x + 2, y: pos.y + 3, z: 0 }, cam);
              const r = 16 * cam.scale;
              return (
                <>
                  <ellipse cx={ground.x} cy={ground.y} rx={r * 1.05} ry={r * 0.58} fill="#19243b" opacity={0.14} />
                  <circle cx={center.x} cy={center.y} r={r} fill="#1fb5b0" stroke={INK_STROKE} strokeWidth={1.4} />
                  <path
                    d={`M ${(center.x - r * 0.6).toFixed(1)},${(center.y - r * 0.25).toFixed(1)} Q ${center.x.toFixed(1)},${(center.y + r * 0.45).toFixed(1)} ${(center.x + r * 0.72).toFixed(1)},${(center.y - r * 0.1).toFixed(1)}`}
                    fill="none"
                    stroke="#0d7370"
                    strokeWidth={2.2}
                  />
                  <ellipse cx={center.x - r * 0.34} cy={center.y - r * 0.34} rx={r * 0.24} ry={r * 0.16} fill="#ffffff" opacity={0.5} />
                </>
              );
            })()}
          </g>
        )}

        {kind === 'wall' && (
          <IsoBox
            x={pos.x - 24}
            y={pos.y - 6}
            z={0}
            w={48}
            d={12}
            h={32}
            cam={cam}
            topColor="#d6cfc2"
            leftColor="#b8afa0"
            rightColor="#999081"
            shadow
          />
        )}
      </g>
    </g>
  );
};

/* ==================== PIEZO BUZZER ==================== */
interface BuzzerPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  toneHz: number;
}

export const BuzzerPart: React.FC<BuzzerPartProps> = ({ pos, cam, toneHz, onHover, onLeave }) => {
  const top = project({ x: pos.x, y: pos.y, z: pos.z + 14 }, cam);
  const active = toneHz > 0;

  return (
    <g
      onMouseEnter={() => onHover?.(top.x, top.y - 10)}
      onMouseLeave={onLeave}
      style={{ cursor: 'pointer' }}
    >
      <IsoCylinder
        cx={pos.x}
        cy={pos.y}
        z={pos.z}
        r={11}
        h={13}
        cam={cam}
        topColor="#2b3344"
        sideColor="#1b212e"
        highlightColor="#64748b"
        shadow
      />
      {/* Sound emission center port */}
      <ellipse
        cx={top.x}
        cy={top.y}
        rx={3.6 * cam.scale}
        ry={2.1 * cam.scale}
        fill={active ? '#a78bfa' : '#0f172a'}
        stroke="#94a3b8"
        strokeWidth={1}
      />
      <text
        x={top.x + 6 * cam.scale}
        y={top.y + 1.5}
        fill="#cbd5e1"
        fontSize={6.5 * cam.scale}
        fontWeight={700}
      >
        +
      </text>

      {/* Expanding acoustic ripples when tone() is playing */}
      {active && (
        <g>
          {[0, 1, 2].map((i) => (
            <ellipse
              key={i}
              cx={top.x}
              cy={top.y - 4 - i * 6}
              rx={(10 + i * 7) * cam.scale}
              ry={(5.5 + i * 3.8) * cam.scale}
              fill="none"
              stroke="#8b5cf6"
              strokeWidth={1.8}
              className="sonar-wave"
              style={{ animationDelay: `${i * 0.22}s` }}
            />
          ))}
          <FloatingBadge x={top.x} y={top.y - 24} text={`${Math.round(toneHz)} Hz`} />
        </g>
      )}
    </g>
  );
};

/* ==================== SHARED FLOATING VALUE BADGE ==================== */
export const FloatingBadge: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => {
  const w = Math.max(38, text.length * 6.4 + 14);
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      <rect x={-w / 2} y={-10} width={w} height={19} rx={5} fill="#182236" stroke="#1fb5b0" strokeWidth={1.1} />
      <text
        x={0}
        y={2.5}
        textAnchor="middle"
        fill="#f8fafc"
        fontSize={9.2}
        fontWeight={600}
        fontFamily="JetBrains Mono, monospace"
      >
        {text}
      </text>
    </g>
  );
};
