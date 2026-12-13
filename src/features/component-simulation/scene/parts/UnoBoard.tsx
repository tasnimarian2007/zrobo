import React from 'react';
import { Vec3 } from '../../data/types';
import { UNO_SIZE } from '../../data/boardCoords';
import { IsoCamera, project, pts } from '../iso';
import { INK_STROKE, IsoBox, IsoCylinder } from '../primitives';

interface UnoBoardProps {
  pos: Vec3;
  cam: IsoCamera;
  /** Pin 13 brightness 0..1 drives the yellow "L" SMD LED */
  builtinLedBrightness: number;
  /** Power ON green LED glow */
  isPowered: boolean;
  /** Flickers briefly during Serial output */
  txActive: boolean;
  /** Hover callback for rich hardware tooltips */
  onHoverPart?: (info: { title: string; body: string; x: number; y: number } | null) => void;
  /** Click callback for Lesson 1 interactive hotspots */
  onInteractHotspot?: (hotspotId: string) => void;
  /** Highlight specific hotspots in Lesson 1 */
  showHotspots?: boolean;
}

export const UnoBoard: React.FC<UnoBoardProps> = ({
  pos,
  cam,
  builtinLedBrightness,
  isPowered,
  txActive,
  onHoverPart,
  onInteractHotspot,
  showHotspots = false,
}) => {
  const { x, y, z } = pos;
  const { w, d, h } = UNO_SIZE;

  const hoverHandlers = (id: string, title: string, body: string, anchor: Vec3) => ({
    onMouseEnter: () => {
      const sp = project(anchor, cam);
      onHoverPart?.({ title, body, x: sp.x, y: sp.y });
    },
    onMouseLeave: () => onHoverPart?.(null),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onInteractHotspot?.(id);
    },
    style: { cursor: 'pointer' } as React.CSSProperties,
  });

  // Mounting hole positions
  const holes: [number, number][] = [
    [16, 102],
    [144, 102],
    [146, 20],
    [40, 12],
  ];

  // Silkscreen matrix helper on top PCB plane (z + h + 0.4)
  const pcbTop = z + h;
  const brandOrigin = project({ x: x + 94, y: y + 40, z: pcbTop + 0.5 }, cam);
  const digitalLabel = project({ x: x + 114, y: y + 20, z: pcbTop + 0.5 }, cam);
  const powerLabel = project({ x: x + 78, y: y + 92, z: pcbTop + 0.5 }, cam);
  const analogLabel = project({ x: x + 124, y: y + 92, z: pcbTop + 0.5 }, cam);
  const ledLPos = project({ x: x + 58, y: y + 34, z: pcbTop + 2 }, cam);
  const ledOnPos = project({ x: x + 132, y: y + 66, z: pcbTop + 2 }, cam);
  const ledTxPos = project({ x: x + 52, y: y + 42, z: pcbTop + 2 }, cam);

  // Subtle decorative PCB trace lines on top surface
  const trace = (coords: [number, number][]) =>
    coords
      .map(([tx, ty], i) => {
        const p = project({ x: x + tx, y: y + ty, z: pcbTop + 0.2 }, cam);
        return `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

  // Text skew angle based on camera rotation step
  const labelAngle = cam.rotStep === 0 ? 30 : cam.rotStep === 1 ? 150 : cam.rotStep === 2 ? -150 : -30;

  return (
    <g>
      {/* Main Blue PCB Slab with cream edge bevel & soft cast shadow */}
      <IsoBox
        x={x}
        y={y}
        z={z}
        w={w}
        d={d}
        h={3.2}
        cam={cam}
        topColor="#d9cca8"
        leftColor="#c2b28b"
        rightColor="#ab9b74"
        shadow
      />
      <IsoBox
        x={x}
        y={y}
        z={z + 3}
        w={w}
        d={d}
        h={h - 3}
        cam={cam}
        topColor="#3555ad"
        leftColor="#233a7a"
        rightColor="#1b2d61"
      />

      {/* Subtle copper PCB traces under soldermask */}
      <g stroke="#4b6bc4" strokeWidth={1.1} fill="none" opacity={0.55}>
        <path d={trace([[38, 28], [58, 28], [68, 38], [68, 56]])} />
        <path d={trace([[38, 34], [54, 34], [62, 42], [62, 60]])} />
        <path d={trace([[96, 18], [96, 30], [108, 42], [108, 58]])} />
        <path d={trace([[116, 18], [116, 32], [122, 38], [122, 62]])} />
        <path d={trace([[76, 84], [76, 96]])} />
        <path d={trace([[118, 84], [118, 96]])} />
      </g>

      {/* Gold-plated mounting holes */}
      {holes.map(([hx, hy], idx) => {
        const hp = project({ x: x + hx, y: y + hy, z: pcbTop + 0.3 }, cam);
        return (
          <g key={idx}>
            <ellipse cx={hp.x} cy={hp.y} rx={5.2 * cam.scale} ry={3.1 * cam.scale} fill="#e0c376" stroke={INK_STROKE} strokeWidth={1} />
            <ellipse cx={hp.x} cy={hp.y} rx={2.5 * cam.scale} ry={1.5 * cam.scale} fill="#f4ecda" stroke={INK_STROKE} strokeWidth={0.8} />
          </g>
        );
      })}

      {/* Original CIRCUITLAB UNO silkscreen emblem */}
      <g transform={`translate(${brandOrigin.x.toFixed(1)}, ${brandOrigin.y.toFixed(1)}) rotate(${labelAngle}) skewX(-30)`} opacity={0.9}>
        {/* Original geometric circuit loop emblem */}
        <rect x={-16} y={-14} width={14} height={10} rx={3} fill="none" stroke="#ffffff" strokeWidth={1.8} />
        <circle cx={-12} cy={-9} r={1.6} fill="#7ef9f3" />
        <circle cx={-6} cy={-9} r={1.6} fill="#ffffff" />
        <line x1={-10} y1={-9} x2={-8} y2={-9} stroke="#ffffff" strokeWidth={1.3} />
        <text x={3} y={-6} fill="#ffffff" fontSize={7.5} fontWeight={700} fontFamily="Chakra Petch, sans-serif" letterSpacing="1">
          CIRCUITLAB
        </text>
        <rect x={4} y={-1} width={28} height={11} rx={5.5} fill="none" stroke="#ffffff" strokeWidth={1.2} />
        <text x={18} y={7.2} textAnchor="middle" fill="#ffffff" fontSize={7.5} fontWeight={700} fontFamily="Chakra Petch, sans-serif">
          UNO
        </text>
      </g>

      {/* Header silkscreen labels */}
      <text
        x={digitalLabel.x}
        y={digitalLabel.y}
        fill="#dbeafe"
        fontSize={6.2 * cam.scale}
        fontWeight={700}
        fontFamily="Chakra Petch, sans-serif"
        transform={`rotate(${labelAngle}, ${digitalLabel.x}, ${digitalLabel.y})`}
        opacity={0.85}
      >
        DIGITAL (PWM~)
      </text>
      <text
        x={powerLabel.x}
        y={powerLabel.y}
        fill="#dbeafe"
        fontSize={5.8 * cam.scale}
        fontWeight={700}
        fontFamily="Chakra Petch, sans-serif"
        transform={`rotate(${labelAngle}, ${powerLabel.x}, ${powerLabel.y})`}
        opacity={0.85}
      >
        POWER
      </text>
      <text
        x={analogLabel.x}
        y={analogLabel.y}
        fill="#dbeafe"
        fontSize={5.8 * cam.scale}
        fontWeight={700}
        fontFamily="Chakra Petch, sans-serif"
        transform={`rotate(${labelAngle}, ${analogLabel.x}, ${analogLabel.y})`}
        opacity={0.85}
      >
        ANALOG IN
      </text>

      {/* USB-B Metallic Port */}
      <g
        {...hoverHandlers(
          'usb',
          'USB-B PORT',
          'Uploads sketches from your computer and supplies regulated 5 V power.',
          { x: x + 12, y: y + 24, z: pcbTop + 18 }
        )}
      >
        <IsoBox
          x={x - 6}
          y={y + 12}
          z={pcbTop}
          w={30}
          d={24}
          h={21}
          cam={cam}
          topColor="#e2e0d4"
          leftColor="#c2bfb1"
          rightColor="#9f9c8e"
        />
        {/* Recessed USB port dark mouth on left face */}
        <polygon
          points={pts([
            project({ x: x - 6.2, y: y + 16, z: pcbTop + 4 }, cam),
            project({ x: x - 6.2, y: y + 32, z: pcbTop + 4 }, cam),
            project({ x: x - 6.2, y: y + 32, z: pcbTop + 16 }, cam),
            project({ x: x - 6.2, y: y + 16, z: pcbTop + 16 }, cam),
          ])}
          fill="#2d3442"
          stroke={INK_STROKE}
          strokeWidth={1}
        />
      </g>

      {/* Red Reset Tactile Button */}
      <g
        {...hoverHandlers(
          'reset',
          'RESET BUTTON',
          'Restarts your sketch from the beginning of setup().',
          { x: x + 28, y: y + 12, z: pcbTop + 11 }
        )}
      >
        <IsoBox
          x={x + 23}
          y={y + 6}
          z={pcbTop}
          w={11}
          d={11}
          h={6}
          cam={cam}
          topColor="#cbd5e1"
          leftColor="#94a3b8"
          rightColor="#64748b"
        />
        <IsoCylinder
          cx={x + 28.5}
          cy={y + 11.5}
          z={pcbTop + 6}
          r={3.4}
          h={3.5}
          cam={cam}
          topColor="#ef4444"
          sideColor="#b91c1c"
          highlightColor="#fca5a5"
        />
      </g>

      {/* DC Barrel Power Jack */}
      <g
        {...hoverHandlers(
          'jack',
          'DC POWER JACK',
          'Accepts 7–12 V from a wall adapter or battery pack.',
          { x: x + 10, y: y + 84, z: pcbTop + 16 }
        )}
      >
        <IsoBox
          x={x - 5}
          y={y + 72}
          z={pcbTop}
          w={28}
          d={20}
          h={19}
          cam={cam}
          topColor="#333c4d"
          leftColor="#222836"
          rightColor="#161b26"
        />
        {/* Barrel circular opening */}
        {(() => {
          const mp = project({ x: x - 5.4, y: y + 82, z: pcbTop + 9.5 }, cam);
          return (
            <g>
              <ellipse cx={mp.x} cy={mp.y} rx={5.2 * cam.scale} ry={6.5 * cam.scale} fill="#111622" stroke={INK_STROKE} strokeWidth={1} />
              <circle cx={mp.x} cy={mp.y} r={1.8 * cam.scale} fill="#94a3b8" />
            </g>
          );
        })()}
      </g>

      {/* Twin 47µF Electrolytic Capacitors */}
      <g
        {...hoverHandlers(
          'caps',
          '47 µF CAPACITORS',
          'Smooth out voltage ripples on the power rail.',
          { x: x + 36, y: y + 84, z: pcbTop + 15 }
        )}
      >
        <IsoCylinder
          cx={x + 33}
          cy={y + 82}
          z={pcbTop}
          r={6}
          h={12}
          cam={cam}
          topColor="#d8dce3"
          sideColor="#9ea7b8"
          highlightColor="#ffffff"
        />
        <IsoCylinder
          cx={x + 47}
          cy={y + 84}
          z={pcbTop}
          r={6}
          h={12}
          cam={cam}
          topColor="#d8dce3"
          sideColor="#9ea7b8"
          highlightColor="#ffffff"
        />
      </g>

      {/* 16 MHz Metal Crystal Oscillator */}
      <g
        {...hoverHandlers(
          'crystal',
          '16 MHz CRYSTAL',
          'Sets the board clock heartbeat at 16 million cycles per second.',
          { x: x + 44, y: y + 54, z: pcbTop + 7 }
        )}
      >
        <IsoBox
          x={x + 34}
          y={y + 46}
          z={pcbTop}
          w={20}
          d={10}
          h={6}
          cam={cam}
          topColor="#e6e2d5"
          leftColor="#bdb8a8"
          rightColor="#9e998a"
        />
      </g>

      {/* USB-Serial ATmega16U2 small QFN chip */}
      <IsoBox
        x={x + 42}
        y={y + 24}
        z={pcbTop}
        w={13}
        d={13}
        h={3.2}
        cam={cam}
        topColor="#2b3344"
        leftColor="#1c2230"
        rightColor="#141824"
      />

      {/* Digital Female Pin Headers (2 blocks along top y=8) */}
      <g
        {...hoverHandlers(
          'digital',
          'DIGITAL PINS 0–13',
          'General-purpose digital I/O pins. Pins ~3, 5, 6, 9, 10, 11 support PWM.',
          { x: x + 98, y: y + 8, z: pcbTop + 14 }
        )}
      >
        <IsoBox
          x={x + 50}
          y={y + 4}
          z={pcbTop}
          w={46}
          d={9}
          h={11}
          cam={cam}
          topColor="#2e3647"
          leftColor="#1f2533"
          rightColor="#151924"
        />
        <IsoBox
          x={x + 98}
          y={y + 4}
          z={pcbTop}
          w={49}
          d={9}
          h={11}
          cam={cam}
          topColor="#2e3647"
          leftColor="#1f2533"
          rightColor="#151924"
        />
        {/* Individual pin holes */}
        {Array.from({ length: 15 }).map((_, i) => {
          const px = i < 7 ? x + 54 + i * 6 : x + 100 + (i - 7) * 6;
          const hp = project({ x: px, y: y + 8.5, z: pcbTop + 11.2 }, cam);
          return <circle key={i} cx={hp.x} cy={hp.y} r={1.6 * cam.scale} fill="#0e131e" />;
        })}
      </g>

      {/* Power Female Pin Header (bottom-left y=104) */}
      <g
        {...hoverHandlers(
          'power-pins',
          'POWER PINS',
          'Provides regulated 5 V, 3.3 V, GND return, and VIN.',
          { x: x + 78, y: y + 104, z: pcbTop + 14 }
        )}
      >
        <IsoBox
          x={x + 58}
          y={y + 99}
          z={pcbTop}
          w={40}
          d={9}
          h={11}
          cam={cam}
          topColor="#2e3647"
          leftColor="#1f2533"
          rightColor="#151924"
        />
        {Array.from({ length: 6 }).map((_, i) => {
          const hp = project({ x: x + 62 + i * 6, y: y + 103.5, z: pcbTop + 11.2 }, cam);
          return <circle key={i} cx={hp.x} cy={hp.y} r={1.6 * cam.scale} fill="#0e131e" />;
        })}
      </g>

      {/* Analog In Female Pin Header (bottom-right y=104) */}
      <g
        {...hoverHandlers(
          'analog-pins',
          'ANALOG PINS A0–A5',
          '6 analog inputs with 10-bit ADC (0–1023 for 0–5 V).',
          { x: x + 124, y: y + 104, z: pcbTop + 14 }
        )}
      >
        <IsoBox
          x={x + 104}
          y={y + 99}
          z={pcbTop}
          w={40}
          d={9}
          h={11}
          cam={cam}
          topColor="#2e3647"
          leftColor="#1f2533"
          rightColor="#151924"
        />
        {Array.from({ length: 6 }).map((_, i) => {
          const hp = project({ x: x + 108 + i * 6, y: y + 103.5, z: pcbTop + 11.2 }, cam);
          return <circle key={i} cx={hp.x} cy={hp.y} r={1.6 * cam.scale} fill="#0e131e" />;
        })}
      </g>

      {/* ATmega328P 28-pin DIP Microcontroller */}
      <g
        {...hoverHandlers(
          'mcu',
          'ATMEGA328P MICROCONTROLLER',
          '8-bit AVR brain running at 16 MHz with 32 KB flash memory.',
          { x: x + 98, y: y + 72, z: pcbTop + 12 }
        )}
      >
        {/* IC Socket */}
        <IsoBox
          x={x + 67}
          y={y + 62}
          z={pcbTop}
          w={66}
          d={20}
          h={3.2}
          cam={cam}
          topColor="#1e2432"
          leftColor="#141822"
          rightColor="#0e1118"
        />
        {/* Metallic legs along front side */}
        {Array.from({ length: 14 }).map((_, i) => {
          const lp = project({ x: x + 70 + i * 4.5, y: y + 81.5, z: pcbTop + 4 }, cam);
          const lb = project({ x: x + 70 + i * 4.5, y: y + 82.4, z: pcbTop + 0.5 }, cam);
          return (
            <line
              key={i}
              x1={lp.x}
              y1={lp.y}
              x2={lb.x}
              y2={lb.y}
              stroke="#cbd5e1"
              strokeWidth={1.6 * cam.scale}
              strokeLinecap="round"
            />
          );
        })}
        {/* Main DIP body */}
        <IsoBox
          x={x + 69}
          y={y + 64}
          z={pcbTop + 3.2}
          w={62}
          d={16}
          h={6.5}
          cam={cam}
          topColor="#2b3242"
          leftColor="#1c212e"
          rightColor="#121620"
        />
        {/* Etched IC text */}
        {(() => {
          const tp = project({ x: x + 86, y: y + 72, z: pcbTop + 10 }, cam);
          return (
            <text
              x={tp.x}
              y={tp.y}
              fill="#94a3b8"
              fontSize={5.4 * cam.scale}
              fontFamily="JetBrains Mono, monospace"
              transform={`rotate(${labelAngle}, ${tp.x}, ${tp.y})`}
            >
              ATMEGA328P-PU
            </text>
          );
        })()}
      </g>

      {/* ICSP 2x3 male header pins on far right */}
      <g>
        <IsoBox
          x={x + 139}
          y={y + 56}
          z={pcbTop}
          w={9}
          d={14}
          h={3.5}
          cam={cam}
          topColor="#222836"
          leftColor="#171b26"
          rightColor="#11141c"
        />
        {[0, 1].map((col) =>
          [0, 1, 2].map((row) => {
            const p0 = project({ x: x + 141.5 + col * 4, y: y + 59 + row * 4, z: pcbTop + 3.5 }, cam);
            const p1 = project({ x: x + 141.5 + col * 4, y: y + 59 + row * 4, z: pcbTop + 11 }, cam);
            return (
              <line
                key={`${col}-${row}`}
                x1={p0.x}
                y1={p0.y}
                x2={p1.x}
                y2={p1.y}
                stroke="#d4af37"
                strokeWidth={1.6 * cam.scale}
                strokeLinecap="round"
              />
            );
          })
        )}
      </g>

      {/* On-board SMD LEDs: L (Pin 13), ON (Power), TX */}
      <g>
        {/* "L" Yellow LED (Pin 13) */}
        {builtinLedBrightness > 0.05 && (
          <>
            <circle
              cx={ledLPos.x}
              cy={ledLPos.y}
              r={14 * cam.scale}
              fill="#facc15"
              opacity={0.35 * builtinLedBrightness}
            />
            <circle
              cx={ledLPos.x}
              cy={ledLPos.y}
              r={7 * cam.scale}
              fill="#fef08a"
              opacity={0.75 * builtinLedBrightness}
            />
          </>
        )}
        <rect
          x={ledLPos.x - 3}
          y={ledLPos.y - 2}
          width={6}
          height={4}
          rx={1}
          fill={builtinLedBrightness > 0.05 ? '#fde047' : '#8a6f2e'}
          stroke={INK_STROKE}
          strokeWidth={0.8}
        />

        {/* TX amber LED */}
        {txActive && (
          <circle cx={ledTxPos.x} cy={ledTxPos.y} r={7 * cam.scale} fill="#fb923c" opacity={0.55} />
        )}
        <rect
          x={ledTxPos.x - 2.5}
          y={ledTxPos.y - 1.8}
          width={5}
          height={3.6}
          rx={0.8}
          fill={txActive ? '#fdba74' : '#785130'}
          stroke={INK_STROKE}
          strokeWidth={0.7}
        />

        {/* ON Green Power LED */}
        {isPowered && (
          <circle cx={ledOnPos.x} cy={ledOnPos.y} r={8 * cam.scale} fill="#22c55e" opacity={0.45} />
        )}
        <rect
          x={ledOnPos.x - 3}
          y={ledOnPos.y - 2}
          width={6}
          height={4}
          rx={1}
          fill={isPowered ? '#4ade80' : '#265c3a'}
          stroke={INK_STROKE}
          strokeWidth={0.8}
        />
      </g>

      {/* Pulsing teal hotspot dots when inspecting the board in Lesson 1 */}
      {showHotspots &&
        [
          { id: 'usb', p: { x: x + 12, y: y + 24, z: pcbTop + 14 } },
          { id: 'mcu', p: { x: x + 96, y: y + 72, z: pcbTop + 10 } },
          { id: 'digital', p: { x: x + 94, y: y + 8, z: pcbTop + 12 } },
          { id: 'jack', p: { x: x + 12, y: y + 84, z: pcbTop + 14 } },
          { id: 'power-pins', p: { x: x + 78, y: y + 104, z: pcbTop + 12 } },
          { id: 'analog-pins', p: { x: x + 124, y: y + 104, z: pcbTop + 12 } },
        ].map((hs) => {
          const sp = project(hs.p, cam);
          return (
            <g
              key={hs.id}
              onClick={(e) => {
                e.stopPropagation();
                onInteractHotspot?.(hs.id);
              }}
              style={{ cursor: 'pointer' }}
            >
              <circle cx={sp.x} cy={sp.y} r={7.5} fill="#1fb5b0" opacity={0.35} className="hotspot-ring" />
              <circle cx={sp.x} cy={sp.y} r={4.2} fill="#1fb5b0" stroke="#ffffff" strokeWidth={1.6} />
            </g>
          );
        })}
    </g>
  );
};
