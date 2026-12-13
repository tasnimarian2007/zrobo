import React, { useEffect, useRef, useState } from 'react';
import { Vec3 } from '../../data/types';
import { IsoCamera, project, pts } from '../iso';
import { INK_STROKE, IsoBox, IsoCylinder } from '../primitives';
import { FloatingBadge } from './Components';

interface CommonHover {
  onHover?: (x: number, y: number) => void;
  onLeave?: () => void;
}

/** Teal isometric selection ellipse around a selected / draggable object */
const SelectionEllipse: React.FC<{ pos: Vec3; rx: number; ry: number; cam: IsoCamera }> = ({
  pos,
  rx,
  ry,
  cam,
}) => {
  const sp = project({ x: pos.x, y: pos.y, z: 0.5 }, cam);
  return (
    <ellipse
      cx={sp.x}
      cy={sp.y}
      rx={rx * cam.scale}
      ry={ry * cam.scale}
      fill="rgba(31,181,176,0.12)"
      stroke="#1fb5b0"
      strokeWidth={2}
      strokeDasharray="6 4"
    />
  );
};

/* ==================== LESSON 9: MINI PIANO 5 COLOURED KEYS ==================== */
export const PIANO_NOTES = [
  { keyLabel: 'A', note: 'C4', freq: 262, top: '#ef4444', left: '#dc2626', right: '#b91c1c' },
  { keyLabel: 'S', note: 'D4', freq: 294, top: '#f59e0b', left: '#d97706', right: '#b45309' },
  { keyLabel: 'D', note: 'E4', freq: 330, top: '#22c55e', left: '#16a34a', right: '#15803d' },
  { keyLabel: 'F', note: 'F4', freq: 349, top: '#38bdf8', left: '#0284c7', right: '#0369a1' },
  { keyLabel: 'G', note: 'G4', freq: 392, top: '#a855f7', left: '#7e22ce', right: '#6b21a8' },
];

interface PianoKeysPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  keysDown: boolean[];
  onKeyDown: (idx: number) => void;
  onKeyUp: (idx: number) => void;
}

export const PianoKeysPart: React.FC<PianoKeysPartProps> = ({
  pos,
  cam,
  keysDown,
  onKeyDown,
  onKeyUp,
  onHover,
  onLeave,
}) => {
  return (
    <g>
      {PIANO_NOTES.map((n, idx) => {
        const kx = pos.x + idx * 18;
        const ky = pos.y;
        const down = Boolean(keysDown[idx]);
        const h = down ? 4.5 : 10;
        const lbl = project({ x: kx + 7, y: ky + 10, z: pos.z + h + 0.8 }, cam);
        return (
          <g
            key={n.note}
            onPointerDown={(e) => {
              e.stopPropagation();
              onKeyDown(idx);
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              onKeyUp(idx);
            }}
            onPointerLeave={() => {
              if (down) onKeyUp(idx);
              onLeave?.();
            }}
            onMouseEnter={() => onHover?.(lbl.x, lbl.y - 14)}
            style={{ cursor: 'pointer' }}
          >
            {/* Housing base */}
            <IsoBox
              x={kx - 1}
              y={ky - 1}
              z={pos.z}
              w={16}
              d={22}
              h={3}
              cam={cam}
              topColor="#2b3344"
              leftColor="#1d2330"
              rightColor="#141824"
            />
            {/* Coloured keycap */}
            <IsoBox
              x={kx}
              y={ky}
              z={pos.z + 3}
              w={14}
              d={20}
              h={h}
              cam={cam}
              topColor={n.top}
              leftColor={n.left}
              rightColor={n.right}
            />
            <text
              x={lbl.x}
              y={lbl.y + 3}
              textAnchor="middle"
              fill="#ffffff"
              fontSize={7.5 * cam.scale}
              fontWeight={700}
              fontFamily="JetBrains Mono, monospace"
              pointerEvents="none"
            >
              {n.keyLabel}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/* ==================== LESSON 10: TIP120 TRANSISTOR & DC MOTOR ==================== */
interface TransistorPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  active: boolean;
}

export const TransistorPart: React.FC<TransistorPartProps> = ({
  pos,
  cam,
  active,
  onHover,
  onLeave,
}) => {
  const top = project({ x: pos.x + 5, y: pos.y, z: pos.z + 24 }, cam);
  return (
    <g
      onMouseEnter={() => onHover?.(top.x, top.y - 8)}
      onMouseLeave={onLeave}
      style={{ cursor: 'pointer' }}
    >
      {/* 3 metal legs (Base, Collector, Emitter) */}
      {[-4, 0, 4].map((dx, i) => {
        const p0 = project({ x: pos.x + dx, y: pos.y, z: pos.z }, cam);
        const p1 = project({ x: pos.x + dx, y: pos.y, z: pos.z + 8 }, cam);
        return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#cbd5e1" strokeWidth={2 * cam.scale} />;
      })}
      {/* TO-220 black plastic body */}
      <IsoBox
        x={pos.x - 7}
        y={pos.y - 3}
        z={pos.z + 7}
        w={14}
        d={6}
        h={12}
        cam={cam}
        topColor={active ? '#334155' : '#252c3b'}
        leftColor="#1b212e"
        rightColor="#111620"
      />
      {/* Metallic heatsink tab on top */}
      <IsoBox
        x={pos.x - 7}
        y={pos.y - 3}
        z={pos.z + 19}
        w={14}
        d={2.4}
        h={7}
        cam={cam}
        topColor="#e2e8f0"
        leftColor="#cbd5e1"
        rightColor="#94a3b8"
      />
      {(() => {
        const hp = project({ x: pos.x, y: pos.y - 1.8, z: pos.z + 22.5 }, cam);
        return <circle cx={hp.x} cy={hp.y} r={2 * cam.scale} fill="#334155" />;
      })()}
    </g>
  );
};

interface DcMotorPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  duty: number; // 0..255
  selected?: boolean;
  onClick?: () => void;
}

export const DcMotorPart: React.FC<DcMotorPartProps> = ({
  pos,
  cam,
  duty,
  selected = false,
  onClick,
  onHover,
  onLeave,
}) => {
  const [spinDeg, setSpinDeg] = useState(0);
  const dutyRef = useRef(duty);
  dutyRef.current = duty;

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const d = dutyRef.current;
      if (d > 2) {
        // Degrees per second scaled nicely for visual clarity
        const degPerSec = 90 + (d / 255) * 1450;
        setSpinDeg((prev) => (prev + degPerSec * dt) % 360);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const bodyBack = project({ x: pos.x + 14, y: pos.y - 14, z: pos.z + 18 }, cam);
  const bodyFront = project({ x: pos.x - 14, y: pos.y + 14, z: pos.z + 18 }, cam);
  const hub = project({ x: pos.x - 21, y: pos.y + 21, z: pos.z + 18 }, cam);
  const topLabel = project({ x: pos.x, y: pos.y, z: pos.z + 38 }, cam);
  const ground = project({ x: pos.x, y: pos.y + 4, z: 0 }, cam);

  const r = 16 * cam.scale;
  const pct = Math.round((duty / 255) * 100);
  const fastBlur = pct >= 55;

  // Isometric cylinder barrel connecting bodyBack -> bodyFront
  const dx = bodyFront.x - bodyBack.x;
  const dy = bodyFront.y - bodyBack.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * r;
  const ny = (dx / len) * r;

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onMouseEnter={() => onHover?.(topLabel.x, topLabel.y - 10)}
      onMouseLeave={onLeave}
      style={{ cursor: 'pointer' }}
    >
      {selected && <SelectionEllipse pos={pos} rx={36} ry={22} cam={cam} />}

      {/* Cast shadow */}
      <ellipse cx={ground.x} cy={ground.y} rx={30 * cam.scale} ry={16 * cam.scale} fill="#19243b" opacity={0.14} />

      {/* Brass rear end-cap */}
      <circle cx={bodyBack.x} cy={bodyBack.y} r={r} fill="#d9a84e" stroke={INK_STROKE} strokeWidth={1.4} />

      {/* Cylindrical steel motor casing */}
      <polygon
        points={pts([
          { x: bodyBack.x + nx, y: bodyBack.y + ny },
          { x: bodyFront.x + nx, y: bodyFront.y + ny },
          { x: bodyFront.x - nx, y: bodyFront.y - ny },
          { x: bodyBack.x - nx, y: bodyBack.y - ny },
        ])}
        fill="#a3adbd"
        stroke={INK_STROKE}
        strokeWidth={1.4}
      />
      {/* Metallic sheen band */}
      <line
        x1={bodyBack.x + nx * 0.45}
        y1={bodyBack.y + ny * 0.45}
        x2={bodyFront.x + nx * 0.45}
        y2={bodyFront.y + ny * 0.45}
        stroke="#f1f5f9"
        strokeWidth={4 * cam.scale}
        opacity={0.55}
      />

      {/* Front motor face */}
      <circle cx={bodyFront.x} cy={bodyFront.y} r={r} fill="#c2cad6" stroke={INK_STROKE} strokeWidth={1.4} />

      {/* Motor shaft */}
      <line x1={bodyFront.x} y1={bodyFront.y} x2={hub.x} y2={hub.y} stroke="#475569" strokeWidth={4.5 * cam.scale} strokeLinecap="round" />

      {/* Blurred spinning disc at high RPM */}
      {fastBlur && (
        <ellipse
          cx={hub.x}
          cy={hub.y}
          rx={24 * cam.scale}
          ry={27 * cam.scale}
          fill="#fb923c"
          opacity={0.28 + (pct / 100) * 0.18}
          stroke="#f97316"
          strokeWidth={1.2}
          strokeDasharray="10 6"
          transform={`rotate(${spinDeg.toFixed(0)}, ${hub.x}, ${hub.y})`}
        />
      )}

      {/* 3-blade orange propeller */}
      <g transform={`translate(${hub.x.toFixed(1)}, ${hub.y.toFixed(1)}) rotate(${spinDeg.toFixed(1)})`}>
        {[0, 120, 240].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path
              d={`M 0,0 C ${(4 * cam.scale).toFixed(1)},${(-10 * cam.scale).toFixed(1)} ${(9 * cam.scale).toFixed(1)},${(-24 * cam.scale).toFixed(1)} 0,${(-28 * cam.scale).toFixed(1)} C ${(-7 * cam.scale).toFixed(1)},${(-24 * cam.scale).toFixed(1)} ${(-4 * cam.scale).toFixed(1)},${(-10 * cam.scale).toFixed(1)} 0,0 Z`}
              fill="#f97316"
              stroke={INK_STROKE}
              strokeWidth={1.3}
              opacity={fastBlur ? 0.55 : 0.98}
            />
          </g>
        ))}
        <circle cx={0} cy={0} r={4.5 * cam.scale} fill="#ea580c" stroke={INK_STROKE} strokeWidth={1.3} />
      </g>

      {duty > 0 && <FloatingBadge x={topLabel.x} y={topLabel.y - 8} text={`${pct}%`} />}
    </g>
  );
};

/* ==================== LESSON 11: TMP36 SENSOR & DRAGGABLE HAIR DRYER ==================== */
export const TempSensorPart: React.FC<{ pos: Vec3; cam: IsoCamera; tempC: number } & CommonHover> = ({
  pos,
  cam,
  tempC,
  onHover,
  onLeave,
}) => {
  const heatFactor = Math.max(0, Math.min(1, (tempC - 26) / 40));
  const top = project({ x: pos.x, y: pos.y, z: pos.z + 20 }, cam);
  return (
    <g
      onMouseEnter={() => onHover?.(top.x, top.y - 8)}
      onMouseLeave={onLeave}
      style={{ cursor: 'pointer' }}
    >
      {heatFactor > 0.1 && (
        <circle cx={top.x} cy={top.y + 4} r={(15 + heatFactor * 14) * cam.scale} fill="#ef4444" opacity={0.32 * heatFactor} />
      )}
      {[-3, 0, 3].map((dx, i) => {
        const p0 = project({ x: pos.x + dx, y: pos.y, z: pos.z }, cam);
        const p1 = project({ x: pos.x + dx, y: pos.y, z: pos.z + 9 }, cam);
        return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#cbd5e1" strokeWidth={1.8 * cam.scale} />;
      })}
      <IsoCylinder
        cx={pos.x}
        cy={pos.y}
        z={pos.z + 9}
        r={5}
        h={9}
        cam={cam}
        topColor={heatFactor > 0.35 ? '#7f1d1d' : '#2b3344'}
        sideColor={heatFactor > 0.35 ? '#450a0a' : '#1b2230'}
      />
      <FloatingBadge x={top.x} y={top.y - 12} text={`${Math.round(tempC)}°C`} />
    </g>
  );
};

export function dryerWorldPos(sensorPos: Vec3, distNorm: number): Vec3 {
  const d = Math.max(0, Math.min(1, distNorm));
  return { x: sensorPos.x, y: sensorPos.y + 34 + d * 88, z: 0 };
}

interface HairDryerPartProps extends CommonHover {
  sensorPos: Vec3;
  distNorm: number; // 0 = very close, 1 = far
  cam: IsoCamera;
  selected?: boolean;
  onDragStart: (e: React.PointerEvent) => void;
}

export const HairDryerPart: React.FC<HairDryerPartProps> = ({
  sensorPos,
  distNorm,
  cam,
  selected = false,
  onDragStart,
  onHover,
  onLeave,
}) => {
  const pos = dryerWorldPos(sensorPos, distNorm);
  const top = project({ x: pos.x, y: pos.y, z: 32 }, cam);
  const heatActive = distNorm < 0.72;

  return (
    <g
      onPointerDown={(e) => {
        e.stopPropagation();
        onDragStart(e);
      }}
      onMouseEnter={() => onHover?.(top.x, top.y - 8)}
      onMouseLeave={onLeave}
      style={{ cursor: 'grab' }}
    >
      {selected && <SelectionEllipse pos={pos} rx={32} ry={20} cam={cam} />}

      {/* Heat shimmer waves blowing from nozzle toward sensor (-y) */}
      {heatActive && (
        <g opacity={0.85 * (1 - distNorm)}>
          {[0, 1, 2].map((i) => {
            const wp = project({ x: pos.x + (i - 1) * 7, y: pos.y - 24 - i * 4, z: 22 }, cam);
            return (
              <path
                key={i}
                d={`M ${wp.x.toFixed(1)},${wp.y.toFixed(1)} q 6,-5 0,-10 q -6,-5 0,-10`}
                fill="none"
                stroke="#f97316"
                strokeWidth={2.2}
                strokeLinecap="round"
                className="sonar-wave"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            );
          })}
        </g>
      )}

      {/* Handle */}
      <IsoBox
        x={pos.x - 5}
        y={pos.y + 4}
        z={0}
        w={10}
        d={11}
        h={20}
        cam={cam}
        topColor="#38bdf8"
        leftColor="#0284c7"
        rightColor="#0369a1"
        shadow
      />
      {/* Main Barrel */}
      <IsoBox
        x={pos.x - 10}
        y={pos.y - 16}
        z={16}
        w={20}
        d={34}
        h={16}
        cam={cam}
        topColor="#7dd3fc"
        leftColor="#38bdf8"
        rightColor="#0284c7"
      />
      {/* Dark nozzle facing sensor (-y) */}
      <IsoBox
        x={pos.x - 7}
        y={pos.y - 24}
        z={18}
        w={14}
        d={8}
        h={12}
        cam={cam}
        topColor="#334155"
        leftColor="#1e293b"
        rightColor="#0f172a"
      />
      {/* Red power switch */}
      <IsoBox
        x={pos.x + 4}
        y={pos.y + 6}
        z={8}
        w={3}
        d={5}
        h={4}
        cam={cam}
        topColor="#ef4444"
        leftColor="#dc2626"
        rightColor="#b91c1c"
      />
    </g>
  );
};

/* ==================== LESSON 12: BLUE MICRO SERVO ==================== */
interface ServoPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  angleDeg: number; // 0..180
  selected?: boolean;
  onDragStart: (e: React.PointerEvent) => void;
  onClick?: () => void;
}

export const ServoPart: React.FC<ServoPartProps> = ({
  pos,
  cam,
  angleDeg,
  selected = false,
  onDragStart,
  onClick,
  onHover,
  onLeave,
}) => {
  const [smoothAngle, setSmoothAngle] = useState(angleDeg);
  useEffect(() => {
    let raf = 0;
    const step = () => {
      setSmoothAngle((prev) => {
        const diff = angleDeg - prev;
        if (Math.abs(diff) < 0.4) return angleDeg;
        return prev + diff * 0.24;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [angleDeg]);

  const pivot = project({ x: pos.x + 8, y: pos.y + 10, z: pos.z + 29 }, cam);
  const rad = ((-90 + smoothAngle) * Math.PI) / 180;
  const armLen = 28 * cam.scale;
  const tipX = pivot.x + Math.cos(rad) * armLen;
  const tipY = pivot.y + Math.sin(rad) * armLen * 0.58;

  return (
    <g
      onPointerDown={(e) => {
        e.stopPropagation();
        onDragStart(e);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onMouseEnter={() => onHover?.(pivot.x, pivot.y - 16)}
      onMouseLeave={onLeave}
      style={{ cursor: 'grab' }}
    >
      {selected && <SelectionEllipse pos={{ x: pos.x + 14, y: pos.y + 10, z: 0 }} rx={30} ry={18} cam={cam} />}

      {/* Blue SG90 Body */}
      <IsoBox
        x={pos.x}
        y={pos.y}
        z={pos.z}
        w={30}
        d={18}
        h={22}
        cam={cam}
        topColor="#3b82f6"
        leftColor="#2563eb"
        rightColor="#1d4ed8"
        shadow
      />
      {/* Mounting flange ears */}
      <IsoBox
        x={pos.x - 5}
        y={pos.y + 1}
        z={pos.z + 15}
        w={40}
        d={16}
        h={3}
        cam={cam}
        topColor="#60a5fa"
        leftColor="#2563eb"
        rightColor="#1d4ed8"
      />
      {/* Gear dome */}
      <IsoCylinder
        cx={pos.x + 8}
        cy={pos.y + 10}
        z={pos.z + 22}
        r={7}
        h={5}
        cam={cam}
        topColor="#60a5fa"
        sideColor="#1d4ed8"
      />

      {/* White rotating servo horn */}
      <line
        x1={pivot.x}
        y1={pivot.y}
        x2={tipX}
        y2={tipY}
        stroke={INK_STROKE}
        strokeWidth={10 * cam.scale}
        strokeLinecap="round"
      />
      <line
        x1={pivot.x}
        y1={pivot.y}
        x2={tipX}
        y2={tipY}
        stroke="#f8fafc"
        strokeWidth={7.5 * cam.scale}
        strokeLinecap="round"
      />
      <circle cx={pivot.x} cy={pivot.y} r={5.2 * cam.scale} fill="#e2e8f0" stroke={INK_STROKE} strokeWidth={1.3} />
      <circle cx={pivot.x} cy={pivot.y} r={2 * cam.scale} fill="#475569" />

      <FloatingBadge x={pivot.x} y={pivot.y - 18} text={`${Math.round(smoothAngle)}°`} />
    </g>
  );
};

/* ==================== LESSON 13: ULN2003 DRIVER & 8-SEGMENT PRIZE WHEEL ==================== */
export const WHEEL_PRIZES = [
  { label: '0', color: '#64748b' },
  { label: '50', color: '#38bdf8' },
  { label: '100', color: '#22c55e' },
  { label: '200', color: '#f59e0b' },
  { label: '500', color: '#ef4444' },
  { label: '100', color: '#1fb5b0' },
  { label: '50', color: '#a855f7' },
  { label: '250', color: '#f97316' },
];

export const StepperDriverPart: React.FC<{ pos: Vec3; cam: IsoCamera; activeCoil: number } & CommonHover> = ({
  pos,
  cam,
  activeCoil,
  onHover,
  onLeave,
}) => {
  const top = project({ x: pos.x + 15, y: pos.y + 12, z: pos.z + 12 }, cam);
  return (
    <g onMouseEnter={() => onHover?.(top.x, top.y - 8)} onMouseLeave={onLeave} style={{ cursor: 'pointer' }}>
      <IsoBox
        x={pos.x}
        y={pos.y}
        z={pos.z}
        w={34}
        d={26}
        h={5}
        cam={cam}
        topColor="#2b55a8"
        leftColor="#1e3d7a"
        rightColor="#172e5c"
        shadow
      />
      {/* ULN2003 DIP IC */}
      <IsoBox
        x={pos.x + 8}
        y={pos.y + 8}
        z={pos.z + 5}
        w={18}
        d={10}
        h={4.5}
        cam={cam}
        topColor="#232a38"
        leftColor="#161b26"
        rightColor="#0e121a"
      />
      {/* 4 Coil LEDs A-D */}
      {['A', 'B', 'C', 'D'].map((lbl, idx) => {
        const lp = project({ x: pos.x + 6 + idx * 7, y: pos.y + 4, z: pos.z + 6 }, cam);
        const lit = activeCoil === idx;
        return (
          <g key={lbl}>
            {lit && <circle cx={lp.x} cy={lp.y} r={6.5 * cam.scale} fill="#ef4444" opacity={0.55} />}
            <circle
              cx={lp.x}
              cy={lp.y}
              r={2.5 * cam.scale}
              fill={lit ? '#ff5555' : '#5e2323'}
              stroke={INK_STROKE}
              strokeWidth={0.8}
            />
          </g>
        );
      })}
    </g>
  );
};

interface PrizeWheelPartProps extends CommonHover {
  pos: Vec3;
  cam: IsoCamera;
  steps: number;
  selected?: boolean;
  onClick?: () => void;
}

export const PrizeWheelPart: React.FC<PrizeWheelPartProps> = ({
  pos,
  cam,
  steps,
  selected = false,
  onClick,
  onHover,
  onLeave,
}) => {
  const angleDeg = (steps / 2048) * 360;
  const center = project({ x: pos.x, y: pos.y, z: pos.z + 24 }, cam);
  const rx = 44 * cam.scale;
  const ry = 26 * cam.scale;

  // Build 8 elliptical pie wedges
  const wedges = WHEEL_PRIZES.map((seg, i) => {
    const a0 = ((angleDeg + i * 45) * Math.PI) / 180;
    const a1 = ((angleDeg + (i + 1) * 45) * Math.PI) / 180;
    const am = (a0 + a1) / 2;
    const x0 = center.x + Math.cos(a0) * rx;
    const y0 = center.y + Math.sin(a0) * ry;
    const x1 = center.x + Math.cos(a1) * rx;
    const y1 = center.y + Math.sin(a1) * ry;
    const tx = center.x + Math.cos(am) * rx * 0.65;
    const ty = center.y + Math.sin(am) * ry * 0.65;
    return {
      ...seg,
      path: `M ${center.x.toFixed(1)},${center.y.toFixed(1)} L ${x0.toFixed(1)},${y0.toFixed(1)} A ${rx.toFixed(1)},${ry.toFixed(1)} 0 0,1 ${x1.toFixed(1)},${y1.toFixed(1)} Z`,
      tx,
      ty,
    };
  });

  // Determine which segment is currently under the top pointer (-90 deg)
  const normAngle = (((-90 - angleDeg) % 360) + 360) % 360;
  const winningSeg = WHEEL_PRIZES[Math.floor(normAngle / 45) % 8];

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onMouseEnter={() => onHover?.(center.x, center.y - 28)}
      onMouseLeave={onLeave}
      style={{ cursor: 'pointer' }}
    >
      {selected && <SelectionEllipse pos={pos} rx={48} ry={29} cam={cam} />}

      {/* 28BYJ-48 silver cylindrical stepper motor base */}
      <IsoCylinder
        cx={pos.x}
        cy={pos.y}
        z={pos.z}
        r={21}
        h={18}
        cam={cam}
        topColor="#cbd5e1"
        sideColor="#94a3b8"
        highlightColor="#f8fafc"
        shadow
      />

      {/* Wheel rim thickness */}
      <ellipse
        cx={center.x}
        cy={center.y + 4 * cam.scale}
        rx={rx}
        ry={ry}
        fill="#1e293b"
        stroke={INK_STROKE}
        strokeWidth={1.4}
      />

      {/* 8 Coloured prize segments */}
      {wedges.map((w, idx) => (
        <g key={idx}>
          <path d={w.path} fill={w.color} stroke={INK_STROKE} strokeWidth={1.15} />
          <text
            x={w.tx}
            y={w.ty + 3}
            textAnchor="middle"
            fill="#ffffff"
            fontSize={7.8 * cam.scale}
            fontWeight={700}
            fontFamily="Chakra Petch, sans-serif"
            pointerEvents="none"
          >
            {w.label}
          </text>
        </g>
      ))}

      {/* Center cap */}
      <ellipse cx={center.x} cy={center.y} rx={8 * cam.scale} ry={4.8 * cam.scale} fill="#faf6ec" stroke={INK_STROKE} strokeWidth={1.4} />

      {/* Fixed golden pointer arrow at top of wheel */}
      <polygon
        points={pts([
          { x: center.x, y: center.y - ry + 6 * cam.scale },
          { x: center.x - 6 * cam.scale, y: center.y - ry - 8 * cam.scale },
          { x: center.x + 6 * cam.scale, y: center.y - ry - 8 * cam.scale },
        ])}
        fill="#facc15"
        stroke={INK_STROKE}
        strokeWidth={1.3}
      />

      <FloatingBadge x={center.x} y={center.y - ry - 18} text={`★ ${winningSeg.label}`} />
    </g>
  );
};

/* ==================== LESSON 14: SMART PLANT & DRAGGABLE WATER JUG ==================== */
export const PlantPotPart: React.FC<{ pos: Vec3; cam: IsoCamera; moisturePct: number } & CommonHover> = ({
  pos,
  cam,
  moisturePct,
  onHover,
  onLeave,
}) => {
  const m = Math.max(0, Math.min(100, moisturePct)) / 100;
  const top = project({ x: pos.x, y: pos.y, z: pos.z + 24 }, cam);
  const droop = (1 - m) * 14 * cam.scale;
  const soilColor = m > 0.45 ? '#4a3525' : '#8c6d4f';
  const leafColor = m > 0.35 ? '#22c55e' : '#84a94c';

  return (
    <g onMouseEnter={() => onHover?.(top.x, top.y - 26)} onMouseLeave={onLeave} style={{ cursor: 'pointer' }}>
      {/* Terracotta pot */}
      <IsoCylinder
        cx={pos.x}
        cy={pos.y}
        z={pos.z}
        r={20}
        h={20}
        cam={cam}
        topColor={soilColor}
        sideColor="#c2633c"
        highlightColor="#e08963"
        shadow
      />
      {/* Pot rim */}
      <IsoCylinder
        cx={pos.x}
        cy={pos.y}
        z={pos.z + 18}
        r={22}
        h={4}
        cam={cam}
        topColor={soilColor}
        sideColor="#d9754c"
      />
      {/* Twin-prong metallic moisture sensor probe stuck in soil */}
      <IsoBox
        x={pos.x + 7}
        y={pos.y - 4}
        z={pos.z + 20}
        w={8}
        d={3}
        h={12}
        cam={cam}
        topColor="#1e3a8a"
        leftColor="#1d4ed8"
        rightColor="#1e40af"
      />
      {/* Plant stem + leaves (perks up when wet, droops when dry) */}
      <path
        d={`M ${top.x.toFixed(1)},${top.y.toFixed(1)} Q ${(top.x + droop * 0.3).toFixed(1)},${(top.y - 20 * cam.scale + droop * 0.4).toFixed(1)} ${(top.x + droop * 0.5).toFixed(1)},${(top.y - 34 * cam.scale + droop).toFixed(1)}`}
        fill="none"
        stroke="#15803d"
        strokeWidth={3.5 * cam.scale}
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <ellipse
        cx={top.x - 13 * cam.scale}
        cy={top.y - 21 * cam.scale + droop * 0.85}
        rx={12 * cam.scale}
        ry={5.5 * cam.scale}
        transform={`rotate(${(-24 + (1 - m) * 35).toFixed(0)}, ${top.x - 13 * cam.scale}, ${top.y - 21 * cam.scale + droop * 0.85})`}
        fill={leafColor}
        stroke={INK_STROKE}
        strokeWidth={1.25}
      />
      {/* Right leaf */}
      <ellipse
        cx={top.x + 13 * cam.scale}
        cy={top.y - 25 * cam.scale + droop * 0.9}
        rx={13 * cam.scale}
        ry={5.5 * cam.scale}
        transform={`rotate(${(22 + (1 - m) * 32).toFixed(0)}, ${top.x + 13 * cam.scale}, ${top.y - 25 * cam.scale + droop * 0.9})`}
        fill={leafColor}
        stroke={INK_STROKE}
        strokeWidth={1.25}
      />
      <FloatingBadge x={top.x} y={top.y - 44 * cam.scale} text={`${Math.round(moisturePct)}%`} />
    </g>
  );
};

export function jugWorldPos(potPos: Vec3, distNorm: number): Vec3 {
  const d = Math.max(0, Math.min(1, distNorm));
  return { x: potPos.x - 6, y: potPos.y + 12 + d * 78, z: d < 0.38 ? 38 : 0 };
}

export const WaterJugPart: React.FC<{
  potPos: Vec3;
  distNorm: number;
  cam: IsoCamera;
  selected?: boolean;
  onDragStart: (e: React.PointerEvent) => void;
} & CommonHover> = ({ potPos, distNorm, cam, selected = false, onDragStart, onHover, onLeave }) => {
  const pos = jugWorldPos(potPos, distNorm);
  const pouring = distNorm < 0.38;
  const top = project({ x: pos.x, y: pos.y, z: pos.z + 24 }, cam);
  const spout = project({ x: pos.x + 2, y: pos.y - 16, z: pos.z + 18 }, cam);

  return (
    <g
      onPointerDown={(e) => {
        e.stopPropagation();
        onDragStart(e);
      }}
      onMouseEnter={() => onHover?.(top.x, top.y - 10)}
      onMouseLeave={onLeave}
      style={{ cursor: 'grab' }}
    >
      {selected && <SelectionEllipse pos={pos} rx={26} ry={16} cam={cam} />}

      {/* Animated water stream when jug is over pot */}
      {pouring && (
        <g>
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={spout.x - i * 2}
              cy={spout.y + 8 + i * 10}
              r={3 * cam.scale}
              fill="#38bdf8"
              stroke="#0284c7"
              strokeWidth={0.9}
              className="sonar-wave"
              style={{ animationDelay: `${i * 0.18}s` }}
            />
          ))}
        </g>
      )}

      {/* Watering can cylinder */}
      <IsoCylinder
        cx={pos.x}
        cy={pos.y}
        z={pos.z}
        r={13}
        h={20}
        cam={cam}
        topColor="#7dd3fc"
        sideColor="#0ea5e9"
        highlightColor="#e0f2fe"
        shadow={!pouring}
      />
      {/* Spout */}
      <line
        x1={project({ x: pos.x, y: pos.y - 10, z: pos.z + 10 }, cam).x}
        y1={project({ x: pos.x, y: pos.y - 10, z: pos.z + 10 }, cam).y}
        x2={spout.x}
        y2={spout.y}
        stroke={INK_STROKE}
        strokeWidth={6 * cam.scale}
        strokeLinecap="round"
      />
      <line
        x1={project({ x: pos.x, y: pos.y - 10, z: pos.z + 10 }, cam).x}
        y1={project({ x: pos.x, y: pos.y - 10, z: pos.z + 10 }, cam).y}
        x2={spout.x}
        y2={spout.y}
        stroke="#38bdf8"
        strokeWidth={3.8 * cam.scale}
        strokeLinecap="round"
      />
    </g>
  );
};

/* ==================== LESSON 15: STRENGTH GAUGE + BELL, FSR PAD, GOLD WEIGHTS ==================== */
export const StrengthGaugePart: React.FC<{
  pos: Vec3;
  cam: IsoCamera;
  needleAngle: number; // 0..180
  bellRinging: boolean;
} & CommonHover> = ({ pos, cam, needleAngle, bellRinging, onHover, onLeave }) => {
  const [smoothAng, setSmoothAng] = useState(needleAngle);
  useEffect(() => {
    let raf = 0;
    const step = () => {
      setSmoothAng((prev) => {
        const d = needleAngle - prev;
        if (Math.abs(d) < 0.35) return needleAngle;
        return prev + d * 0.18;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [needleAngle]);

  const center = project({ x: pos.x, y: pos.y, z: pos.z + 24 }, cam);
  const bellPos = { x: center.x, y: center.y - 44 * cam.scale };
  const rad = ((-180 + smoothAng) * Math.PI) / 180;
  const r = 34 * cam.scale;
  const nx = center.x + Math.cos(rad) * r * 0.84;
  const ny = center.y + Math.sin(rad) * r * 0.84;

  return (
    <g onMouseEnter={() => onHover?.(center.x, center.y - 50)} onMouseLeave={onLeave} style={{ cursor: 'pointer' }}>
      {/* Wooden carnival backplate */}
      <rect
        x={center.x - 46 * cam.scale}
        y={center.y - 36 * cam.scale}
        width={92 * cam.scale}
        height={48 * cam.scale}
        rx={8 * cam.scale}
        fill="#fcf6e8"
        stroke={INK_STROKE}
        strokeWidth={2}
      />
      <rect
        x={center.x - 41 * cam.scale}
        y={center.y - 31 * cam.scale}
        width={82 * cam.scale}
        height={38 * cam.scale}
        rx={5 * cam.scale}
        fill="#fffdf8"
        stroke="#dfd2ba"
        strokeWidth={1}
      />

      {/* Green / Yellow / Red dial zones */}
      <path
        d={`M ${(center.x - r).toFixed(1)},${center.y.toFixed(1)} A ${r.toFixed(1)},${r.toFixed(1)} 0 0,1 ${(center.x + r).toFixed(1)},${center.y.toFixed(1)}`}
        fill="none"
        stroke="#22c55e"
        strokeWidth={5.5 * cam.scale}
      />
      <path
        d={`M ${(center.x + r * 0.25).toFixed(1)},${(center.y - r * 0.96).toFixed(1)} A ${r.toFixed(1)},${r.toFixed(1)} 0 0,1 ${(center.x + r * 0.82).toFixed(1)},${(center.y - r * 0.56).toFixed(1)}`}
        fill="none"
        stroke="#f59e0b"
        strokeWidth={5.5 * cam.scale}
      />
      <path
        d={`M ${(center.x + r * 0.82).toFixed(1)},${(center.y - r * 0.56).toFixed(1)} A ${r.toFixed(1)},${r.toFixed(1)} 0 0,1 ${(center.x + r).toFixed(1)},${center.y.toFixed(1)}`}
        fill="none"
        stroke="#ef4444"
        strokeWidth={6 * cam.scale}
      />

      {/* Scale numbers */}
      <text x={center.x - r * 0.85} y={center.y + 8 * cam.scale} fontSize={6.5 * cam.scale} fill="#5d574c" fontFamily="JetBrains Mono, monospace">0</text>
      <text x={center.x} y={center.y - r * 0.55} textAnchor="middle" fontSize={6.5 * cam.scale} fill="#5d574c" fontFamily="JetBrains Mono, monospace">500</text>
      <text x={center.x + r * 0.72} y={center.y + 8 * cam.scale} fontSize={6.5 * cam.scale} fill="#b91c1c" fontWeight={700} fontFamily="JetBrains Mono, monospace">1000</text>

      {/* Needle */}
      <line x1={center.x} y1={center.y} x2={nx} y2={ny} stroke="#dc2626" strokeWidth={2.5 * cam.scale} strokeLinecap="round" />
      <circle cx={center.x} cy={center.y} r={4.5 * cam.scale} fill="#19243b" />

      {/* Brass carnival bell mounted on top */}
      {bellRinging && (
        <circle cx={bellPos.x} cy={bellPos.y} r={20 * cam.scale} fill="#facc15" opacity={0.45} className="sonar-wave" />
      )}
      <circle
        cx={bellPos.x}
        cy={bellPos.y}
        r={11 * cam.scale}
        fill={bellRinging ? '#fde047' : '#d4a33b'}
        stroke={INK_STROKE}
        strokeWidth={1.6}
      />
      <circle cx={bellPos.x - 3 * cam.scale} cy={bellPos.y - 3 * cam.scale} r={3 * cam.scale} fill="#fef9c3" opacity={0.75} />
    </g>
  );
};

export const ForcePadPart: React.FC<{
  pos: Vec3;
  cam: IsoCamera;
  analogVal: number;
  activeWeights: [boolean, boolean, boolean];
  onPressDragStart: (e: React.PointerEvent) => void;
} & CommonHover> = ({ pos, cam, analogVal, activeWeights, onPressDragStart, onHover, onLeave }) => {
  const sp = project({ x: pos.x, y: pos.y, z: pos.z + 2 }, cam);
  const rx = 20 * cam.scale;
  const ry = 12 * cam.scale;
  const pressure = analogVal / 1023;
  const stackedWeights = [100, 200, 500].filter((_, i) => activeWeights[i]);

  return (
    <g
      onPointerDown={(e) => {
        e.stopPropagation();
        onPressDragStart(e);
      }}
      onMouseEnter={() => onHover?.(sp.x, sp.y - 16)}
      onMouseLeave={onLeave}
      style={{ cursor: 'ns-resize' }}
    >
      {/* Outer pressure ring */}
      {pressure > 0.04 && (
        <ellipse
          cx={sp.x}
          cy={sp.y}
          rx={rx * (1.1 + pressure * 0.35)}
          ry={ry * (1.1 + pressure * 0.35)}
          fill="rgba(31, 181, 176, 0.22)"
          stroke="#1fb5b0"
          strokeWidth={1.8}
        />
      )}
      {/* Flat dark FSR circular pad */}
      <ellipse cx={sp.x} cy={sp.y + 2} rx={rx} ry={ry} fill="#182030" stroke={INK_STROKE} strokeWidth={1.5} />
      <ellipse cx={sp.x} cy={sp.y} rx={rx * 0.82} ry={ry * 0.82} fill="#2e384d" stroke="#64748b" strokeWidth={1} />

      {/* Render any gold weights currently resting on the pad */}
      {stackedWeights.map((g, i) => (
        <IsoCylinder
          key={g}
          cx={pos.x + (i - (stackedWeights.length - 1) / 2) * 8}
          cy={pos.y}
          z={pos.z + 3 + i * 2}
          r={g === 500 ? 11 : g === 200 ? 8.5 : 6.5}
          h={g === 500 ? 14 : g === 200 ? 11 : 8}
          cam={cam}
          topColor="#f6d365"
          sideColor="#c9972e"
          highlightColor="#fef08a"
        />
      ))}

      <FloatingBadge x={sp.x} y={sp.y - 26} text={`A0 = ${analogVal}`} />
    </g>
  );
};

export const GoldWeightsPart: React.FC<{
  pos: Vec3;
  cam: IsoCamera;
  activeWeights: [boolean, boolean, boolean];
  onToggleWeight: (idx: 0 | 1 | 2) => void;
} & CommonHover> = ({ pos, cam, activeWeights, onToggleWeight, onHover, onLeave }) => {
  const weights: { idx: 0 | 1 | 2; label: string; r: number; h: number; dy: number }[] = [
    { idx: 0, label: '100g', r: 9, h: 12, dy: -26 },
    { idx: 1, label: '200g', r: 11, h: 15, dy: 0 },
    { idx: 2, label: '500g', r: 13.5, h: 19, dy: 30 },
  ];

  return (
    <g>
      {weights.map((w) => {
        const onPad = activeWeights[w.idx];
        const wx = pos.x;
        const wy = pos.y + w.dy;
        const sp = project({ x: wx, y: wy, z: w.h + 4 }, cam);
        return (
          <g
            key={w.label}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWeight(w.idx);
            }}
            onMouseEnter={() => onHover?.(sp.x, sp.y - 12)}
            onMouseLeave={onLeave}
            style={{ cursor: 'pointer', opacity: onPad ? 0.35 : 1 }}
          >
            <IsoCylinder
              cx={wx}
              cy={wy}
              z={0}
              r={w.r}
              h={w.h}
              cam={cam}
              topColor="#f6d365"
              sideColor="#c9972e"
              highlightColor="#fef08a"
              shadow={!onPad}
            />
            {/* Top knob handle */}
            <IsoCylinder
              cx={wx}
              cy={wy}
              z={w.h}
              r={w.r * 0.36}
              h={4.5}
              cam={cam}
              topColor="#fde68a"
              sideColor="#b4831f"
            />
            <text
              x={sp.x}
              y={sp.y + 15 * cam.scale}
              textAnchor="middle"
              fill="#19243b"
              fontSize={7.5 * cam.scale}
              fontWeight={700}
              fontFamily="JetBrains Mono, monospace"
            >
              {w.label}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/* ==================== LESSON 16: PARKING SENSOR TRAFFIC LIGHT ==================== */
export const TrafficLightPart: React.FC<{
  pos: Vec3;
  cam: IsoCamera;
  redOn: boolean;
  yellowOn: boolean;
  greenOn: boolean;
  onClick?: () => void;
} & CommonHover> = ({ pos, cam, redOn, yellowOn, greenOn, onClick, onHover, onLeave }) => {
  const top = project({ x: pos.x, y: pos.y, z: pos.z + 44 }, cam);
  const lights = [
    { z: pos.z + 36, on: redOn, lit: '#ef4444', dim: '#571919', glow: '#f87171' },
    { z: pos.z + 25, on: yellowOn, lit: '#facc15', dim: '#5c4b14', glow: '#fde047' },
    { z: pos.z + 14, on: greenOn, lit: '#22c55e', dim: '#164d28', glow: '#4ade80' },
  ];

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
      {/* Stand post */}
      <IsoBox
        x={pos.x - 3}
        y={pos.y - 3}
        z={pos.z}
        w={6}
        d={6}
        h={8}
        cam={cam}
        topColor="#475569"
        leftColor="#334155"
        rightColor="#1e293b"
      />
      {/* Vertical dark charcoal traffic light housing */}
      <IsoBox
        x={pos.x - 9}
        y={pos.y - 7}
        z={pos.z + 7}
        w={18}
        d={14}
        h={37}
        cam={cam}
        topColor="#333c4d"
        leftColor="#222836"
        rightColor="#161b26"
        shadow
      />
      {/* 3 recessed lamps facing +y */}
      {lights.map((l, i) => {
        const lp = project({ x: pos.x, y: pos.y + 7.4, z: l.z }, cam);
        return (
          <g key={i}>
            {l.on && <circle cx={lp.x} cy={lp.y} r={14 * cam.scale} fill={l.glow} opacity={0.45} />}
            <circle
              cx={lp.x}
              cy={lp.y}
              r={4.8 * cam.scale}
              fill={l.on ? l.lit : l.dim}
              stroke={INK_STROKE}
              strokeWidth={1.2}
            />
          </g>
        );
      })}
    </g>
  );
};
