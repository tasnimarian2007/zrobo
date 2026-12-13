import React from 'react';
import { ComponentDefinition, ComponentInstance } from '../core/types';

const BAND_COLORS = [
  '#1e293b', // 0 black
  '#78350f', // 1 brown
  '#dc2626', // 2 red
  '#ea580c', // 3 orange
  '#eab308', // 4 yellow
  '#16a34a', // 5 green
  '#2563eb', // 6 blue
  '#7c3aed', // 7 violet
  '#64748b', // 8 grey
  '#f8fafc', // 9 white
];

function getResistorBands(ohms: number): [string, string, string, string] {
  const safe = Math.max(10, Math.round(ohms));
  const str = String(safe);
  const d1 = Number(str[0]) || 1;
  const d2 = Number(str[1] ?? 0);
  const mult = Math.max(0, Math.min(9, str.length - 2));
  return [
    BAND_COLORS[d1] ?? '#78350f',
    BAND_COLORS[d2] ?? '#1e293b',
    BAND_COLORS[mult] ?? '#78350f',
    '#d97706', // 5% gold
  ];
}

const LED_PALETTE: Record<string, { off: string; on: string; glow: string }> = {
  red: { off: '#991b1b', on: '#ff3b3b', glow: 'rgba(239, 68, 68, 0.85)' },
  green: { off: '#166534', on: '#22c55e', glow: 'rgba(34, 197, 94, 0.85)' },
  yellow: { off: '#a16207', on: '#facc15', glow: 'rgba(250, 204, 21, 0.85)' },
  blue: { off: '#1d4ed8', on: '#38bdf8', glow: 'rgba(56, 189, 248, 0.9)' },
  white: { off: '#94a3b8', on: '#f8fafc', glow: 'rgba(248, 250, 252, 0.9)' },
};

interface ArtworkProps {
  def: ComponentDefinition;
  instance?: ComponentInstance;
  visual?: Record<string, number | string | boolean>;
  isRunning?: boolean;
  onInteractiveToggle?: () => void;
}

export const ComponentArtwork: React.FC<ArtworkProps> = ({
  def,
  instance,
  visual = {},
  isRunning = false,
  onInteractiveToggle,
}) => {
  const props = instance?.properties ?? def.defaults;

  switch (def.id) {
    case 'arduino-uno': {
      const powered = isRunning && Boolean(visual.powered);
      const ledL = isRunning && Boolean(visual.ledBuiltin);
      const txActive = isRunning && Boolean(visual.txActive);
      return (
        <g>
          {/* Main PCB */}
          <rect
            x="10"
            y="2"
            width="284"
            height="206"
            rx="6"
            fill="#0e7490"
            stroke="#083344"
            strokeWidth="1.5"
          />
          {/* Right chamfer notch accent */}
          <rect x="14" y="6" width="276" height="198" rx="4" fill="none" stroke="#22d3ee" strokeOpacity="0.18" strokeWidth="1" />

          {/* USB-B Metal Port */}
          <rect x="0" y="34" width="44" height="46" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          <rect x="4" y="40" width="32" height="34" rx="2" fill="#e2e8f0" />
          <line x1="12" y1="40" x2="12" y2="74" stroke="#94a3b8" strokeWidth="1" />

          {/* DC Barrel Jack */}
          <rect x="2" y="148" width="46" height="34" rx="3" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="8" y="154" width="12" height="22" rx="1" fill="#334155" />

          {/* Reset Tactile Button */}
          <rect x="44" y="10" width="18" height="18" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
          <circle cx="53" cy="19" r="5" fill="#dc2626" />

          {/* Top Female Pin Header Block */}
          <rect x="74" y="5" width="204" height="14" rx="2" fill="#0f172a" />
          {/* Bottom Female Pin Header Blocks */}
          <rect x="104" y="191" width="74" height="14" rx="2" fill="#0f172a" />
          <rect x="190" y="191" width="88" height="14" rx="2" fill="#0f172a" />

          {/* ATmega328P DIP-28 Microcontroller */}
          <rect x="116" y="114" width="138" height="36" rx="3" fill="#1e293b" stroke="#020617" strokeWidth="1.5" />
          <path d="M 116 126 A 6 6 0 0 1 116 138" fill="#475569" />
          <text x="185" y="135" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="JetBrains Mono, monospace">
            ATMEGA328P-PU
          </text>
          {/* DIP legs */}
          {Array.from({ length: 14 }).map((_, i) => (
            <React.Fragment key={i}>
              <rect x={122 + i * 9.3} y="109" width="4" height="5" fill="#cbd5e1" />
              <rect x={122 + i * 9.3} y="150" width="4" height="5" fill="#cbd5e1" />
            </React.Fragment>
          ))}

          {/* 16MHz Crystal */}
          <rect x="82" y="92" width="22" height="10" rx="5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />

          {/* Board Branding Silkscreen */}
          <text x="82" y="66" fill="#ecfeff" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            ZRobo UNO R3
          </text>
          <text x="82" y="79" fill="#a5f3fc" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
            DIGITAL (PWM~)
          </text>

          {/* Onboard Status LEDs (ON, L, TX, RX) */}
          <g>
            {/* ON LED */}
            <rect x="244" y="58" width="8" height="5" rx="1" fill={powered ? '#4ade80' : '#14532d'} />
            {powered && <circle cx="248" cy="60.5" r="7" fill="#4ade80" opacity="0.38" />}
            <text x="256" y="63" fill="#cffafe" fontSize="7" fontFamily="JetBrains Mono, monospace">ON</text>

            {/* L (Pin 13) LED */}
            <rect x="192" y="58" width="8" height="5" rx="1" fill={ledL ? '#facc15' : '#713f12'} />
            {ledL && <circle cx="196" cy="60.5" r="8" fill="#facc15" opacity="0.55" />}
            <text x="204" y="63" fill="#cffafe" fontSize="7" fontFamily="JetBrains Mono, monospace">L</text>

            {/* TX LED */}
            <rect x="192" y="70" width="8" height="5" rx="1" fill={txActive ? '#fb923c' : '#7c2d12'} />
            <text x="204" y="75" fill="#cffafe" fontSize="7" fontFamily="JetBrains Mono, monospace">TX</text>
          </g>

          {/* Pin silkscreen labels */}
          {def.pins.map((p) => {
            const isTop = p.position.y < 100;
            const shortLabel = p.id.replace('_TOP', '').replace('GND1', 'GND').replace('GND2', 'GND');
            return (
              <text
                key={p.id}
                x={p.position.x}
                y={isTop ? 31 : 185}
                textAnchor="middle"
                fill="#ecfeff"
                fontSize="6.2"
                fontFamily="JetBrains Mono, monospace"
                transform={`rotate(-90 ${p.position.x} ${isTop ? 31 : 185})`}
              >
                {shortLabel}
              </text>
            );
          })}
        </g>
      );
    }

    case 'resistor': {
      const ohms = Number(props.resistance ?? 220);
      const [b1, b2, b3, b4] = getResistorBands(ohms);
      return (
        <g>
          {/* Axial metal leads */}
          <line x1="0" y1="12" x2="18" y2="12" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="54" y1="12" x2="72" y2="12" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          {/* Ceramic body */}
          <rect x="16" y="4" width="40" height="16" rx="5" fill="#e7d3ad" stroke="#927549" strokeWidth="1.2" />
          {/* 4 Color Bands */}
          <rect x="22" y="4.5" width="4" height="15" fill={b1} />
          <rect x="30" y="4.5" width="4" height="15" fill={b2} />
          <rect x="38" y="4.5" width="4" height="15" fill={b3} />
          <rect x="47" y="4.5" width="3.5" height="15" fill={b4} />
        </g>
      );
    }

    case 'led': {
      const colorKey = String(props.color ?? 'red');
      const pal = LED_PALETTE[colorKey] ?? LED_PALETTE.red;
      const lit = isRunning && Boolean(visual.lit);
      const brightness = Number(visual.brightness ?? 0);
      const overcurrent = isRunning && Boolean(visual.overcurrent);
      return (
        <g>
          {/* Leads: cathode straight left, anode bent right */}
          <line x1="9" y1="30" x2="9" y2="48" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 25 30 L 25 38 L 27 42 L 27 48" fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
          {/* Glow halo when lit */}
          {lit && (
            <circle
              cx="18"
              cy="17"
              r={18 + brightness * 10}
              fill={pal.glow}
              opacity={0.22 + brightness * 0.45}
            />
          )}
          {/* LED Dome */}
          <path
            d="M 7 28 L 7 15 A 11 11 0 0 1 29 15 L 29 28 Z"
            fill={lit ? pal.on : pal.off}
            stroke={overcurrent ? '#fbbf24' : '#1e293b'}
            strokeWidth={overcurrent ? 2 : 1.2}
          />
          {/* Base rim */}
          <rect x="5" y="27" width="26" height="4.5" rx="1.5" fill={lit ? pal.on : pal.off} stroke="#1e293b" strokeWidth="1" />
          {/* Specular highlight */}
          <path d="M 12 11 A 6 6 0 0 1 17 8" fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
          {/* Polarity markers */}
          <text x="4" y="44" fill="#64748b" fontSize="8" fontWeight="700">-</text>
          <text x="29" y="44" fill="#ef4444" fontSize="8" fontWeight="700">+</text>
          {/* Overcurrent warning burst */}
          {overcurrent && (
            <g transform="translate(18, 8)">
              <circle r="8" fill="#fef08a" stroke="#dc2626" strokeWidth="1.5" />
              <text textAnchor="middle" y="3" fill="#dc2626" fontSize="10" fontWeight="700">!</text>
            </g>
          )}
        </g>
      );
    }

    case 'pushbutton': {
      const pressed = Boolean(props.pressed);
      return (
        <g
          onClick={(e) => {
            if (isRunning && onInteractiveToggle) {
              e.stopPropagation();
              onInteractiveToggle();
            }
          }}
          className={isRunning ? 'cursor-pointer' : ''}
        >
          {/* 4 metal legs */}
          <rect x="4" y="2" width="4" height="10" rx="1" fill="#94a3b8" />
          <rect x="40" y="2" width="4" height="10" rx="1" fill="#94a3b8" />
          <rect x="4" y="54" width="4" height="10" rx="1" fill="#94a3b8" />
          <rect x="40" y="54" width="4" height="10" rx="1" fill="#94a3b8" />
          {/* Metallic body */}
          <rect x="3" y="10" width="42" height="46" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
          <rect x="7" y="14" width="34" height="38" rx="3" fill="#334155" />
          {/* Corner rivets */}
          <circle cx="9" cy="16" r="2" fill="#94a3b8" />
          <circle cx="39" cy="16" r="2" fill="#94a3b8" />
          <circle cx="9" cy="50" r="2" fill="#94a3b8" />
          <circle cx="39" cy="50" r="2" fill="#94a3b8" />
          {/* Plunger */}
          <circle
            cx="24"
            cy="33"
            r={pressed ? 10 : 11.5}
            fill={pressed ? '#0284c7' : '#0f172a'}
            stroke={pressed ? '#38bdf8' : '#64748b'}
            strokeWidth="1.8"
          />
          {isRunning && (
            <text x="24" y="36" textAnchor="middle" fill="#e2e8f0" fontSize="6.5" fontWeight="600">
              {pressed ? 'ON' : 'PUSH'}
            </text>
          )}
        </g>
      );
    }

    case 'slide-switch': {
      const right = props.position === 'right';
      return (
        <g
          onClick={(e) => {
            if (isRunning && onInteractiveToggle) {
              e.stopPropagation();
              onInteractiveToggle();
            }
          }}
          className={isRunning ? 'cursor-pointer' : ''}
        >
          <line x1="9" y1="28" x2="9" y2="38" stroke="#94a3b8" strokeWidth="2.4" />
          <line x1="27" y1="28" x2="27" y2="38" stroke="#94a3b8" strokeWidth="2.4" />
          <line x1="45" y1="28" x2="45" y2="38" stroke="#94a3b8" strokeWidth="2.4" />
          <rect x="4" y="10" width="46" height="18" rx="3" fill="#334155" stroke="#0f172a" strokeWidth="1.2" />
          <rect x="10" y="14" width="34" height="10" rx="2" fill="#0f172a" />
          <rect x={right ? 28 : 12} y="4" width="14" height="18" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
        </g>
      );
    }

    case 'potentiometer': {
      const pos = Number(props.wiperPos ?? 50);
      const angleDeg = -135 + (pos / 100) * 270;
      return (
        <g>
          {/* 3 legs */}
          <line x1="9" y1="42" x2="9" y2="54" stroke="#94a3b8" strokeWidth="2.2" />
          <line x1="27" y1="42" x2="27" y2="54" stroke="#94a3b8" strokeWidth="2.2" />
          <line x1="45" y1="42" x2="45" y2="54" stroke="#94a3b8" strokeWidth="2.2" />
          {/* Blue square housing */}
          <rect x="5" y="4" width="44" height="40" rx="6" fill="#0369a1" stroke="#0c4a6e" strokeWidth="1.4" />
          {/* Rotary dial */}
          <circle cx="27" cy="24" r="14" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
          <g transform={`rotate(${angleDeg} 27 24)`}>
            <line x1="27" y1="24" x2="27" y2="12" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
            <circle cx="27" cy="24" r="3" fill="#0f172a" />
          </g>
          <text x="27" y="42" textAnchor="middle" fill="#e0f2fe" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
            {pos}%
          </text>
        </g>
      );
    }

    case 'battery-9v': {
      const v = Number(props.voltage ?? 9);
      return (
        <g>
          {/* Snap terminals */}
          <rect x="19" y="2" width="10" height="10" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
          <circle cx="48" cy="7" r="5" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
          {/* Battery body */}
          <rect x="6" y="12" width="60" height="96" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="6" y="12" width="60" height="32" rx="5" fill="#b45309" />
          <text x="24" y="29" textAnchor="middle" fill="#fef3c7" fontSize="10" fontWeight="700">+</text>
          <text x="48" y="29" textAnchor="middle" fill="#fef3c7" fontSize="10" fontWeight="700">-</text>
          <text x="36" y="74" textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            {v}V
          </text>
          <text x="36" y="90" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="Plus Jakarta Sans, sans-serif">
            ALKALINE
          </text>
        </g>
      );
    }

    case 'dc-supply': {
      const v = Number(props.voltage ?? 5);
      return (
        <g>
          <rect x="2" y="2" width="92" height="58" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          {/* LED display screen */}
          <rect x="10" y="10" width="76" height="24" rx="3" fill="#020617" stroke="#334155" strokeWidth="1" />
          <text x="48" y="27" textAnchor="middle" fill={isRunning ? '#38bdf8' : '#64748b'} fontSize="13" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            {v.toFixed(1)} V
          </text>
          <text x="48" y="45" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="Plus Jakarta Sans, sans-serif">
            DC BENCH SUPPLY
          </text>
          {/* Binding posts */}
          <circle cx="26" cy="64" r="5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
          <circle cx="70" cy="64" r="5" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
        </g>
      );
    }

    case 'hcsr04': {
      const dist = Number(props.distanceCm ?? 42);
      return (
        <g>
          {/* 4 pins */}
          {[20, 38, 56, 74].map((x) => (
            <line key={x} x1={x} y1="42" x2={x} y2="54" stroke="#94a3b8" strokeWidth="2.2" />
          ))}
          <rect x="4" y="4" width="86" height="40" rx="4" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.4" />
          {/* Dual transducers */}
          <circle cx="26" cy="24" r="14" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          <circle cx="26" cy="24" r="10" fill="#64748b" />
          <circle cx="68" cy="24" r="14" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
          <circle cx="68" cy="24" r="10" fill="#64748b" />
          <text x="47" y="14" textAnchor="middle" fill="#dbeafe" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
            HC-SR04
          </text>
          <text x="47" y="38" textAnchor="middle" fill="#bfdbfe" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
            {dist}cm
          </text>
        </g>
      );
    }

    case 'servo': {
      const angle = Number(isRunning ? visual.angle ?? props.angle ?? 90 : props.angle ?? 90);
      return (
        <g>
          {/* 3 wires */}
          <line x1="25" y1="50" x2="25" y2="62" stroke="#78350f" strokeWidth="2.5" />
          <line x1="43" y1="50" x2="43" y2="62" stroke="#dc2626" strokeWidth="2.5" />
          <line x1="61" y1="50" x2="61" y2="62" stroke="#f97316" strokeWidth="2.5" />
          {/* Mounting ears */}
          <rect x="2" y="18" width="82" height="12" rx="2" fill="#0284c7" stroke="#0369a1" strokeWidth="1" />
          {/* Main casing */}
          <rect x="12" y="8" width="62" height="42" rx="4" fill="#0369a1" stroke="#0c4a6e" strokeWidth="1.4" />
          {/* Rotating white servo horn */}
          <g transform={`rotate(${angle - 90} 32 28)`}>
            <rect x="27" y="8" width="10" height="24" rx="5" fill="#f8fafc" stroke="#334155" strokeWidth="1.2" />
            <circle cx="32" cy="28" r="7" fill="#e2e8f0" stroke="#334155" strokeWidth="1.2" />
            <circle cx="32" cy="28" r="2.2" fill="#475569" />
          </g>
          <text x="58" y="32" textAnchor="middle" fill="#e0f2fe" fontSize="7" fontFamily="JetBrains Mono, monospace">
            {angle}°
          </text>
        </g>
      );
    }

    case 'dc-motor': {
      const spinning = isRunning && Boolean(visual.spinning);
      const angle = Number(visual.angle ?? 0);
      return (
        <g>
          <line x1="18" y1="42" x2="18" y2="54" stroke="#dc2626" strokeWidth="2.5" />
          <line x1="54" y1="42" x2="54" y2="54" stroke="#1e293b" strokeWidth="2.5" />
          <rect x="10" y="6" width="52" height="36" rx="10" fill="#94a3b8" stroke="#475569" strokeWidth="1.4" />
          <circle cx="36" cy="24" r="13" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
          <g transform={`rotate(${angle} 36 24)`}>
            <line x1="36" y1="13" x2="36" y2="35" stroke={spinning ? '#0284c7' : '#334155'} strokeWidth="3" strokeLinecap="round" />
            <line x1="25" y1="24" x2="47" y2="24" stroke={spinning ? '#0284c7' : '#334155'} strokeWidth="3" strokeLinecap="round" />
          </g>
          <circle cx="36" cy="24" r="3" fill="#0f172a" />
        </g>
      );
    }

    case 'buzzer': {
      const active = isRunning && Boolean(visual.active);
      return (
        <g>
          <line x1="15" y1="38" x2="15" y2="50" stroke="#94a3b8" strokeWidth="2.2" />
          <line x1="33" y1="38" x2="33" y2="50" stroke="#94a3b8" strokeWidth="2.2" />
          {active && (
            <>
              <circle cx="24" cy="22" r="23" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.8" />
              <circle cx="24" cy="22" r="28" fill="none" stroke="#38bdf8" strokeWidth="1" opacity="0.45" />
            </>
          )}
          <circle cx="24" cy="22" r="18" fill="#1e293b" stroke={active ? '#38bdf8' : '#0f172a'} strokeWidth="1.6" />
          <circle cx="24" cy="22" r="5" fill="#475569" />
          <text x="12" y="16" fill="#e2e8f0" fontSize="8" fontWeight="700">+</text>
        </g>
      );
    }

    case 'capacitor': {
      return (
        <g>
          <line x1="9" y1="32" x2="9" y2="44" stroke="#94a3b8" strokeWidth="2.2" />
          <line x1="27" y1="32" x2="27" y2="44" stroke="#94a3b8" strokeWidth="2.2" />
          <rect x="4" y="4" width="28" height="30" rx="5" fill="#1e3a8a" stroke="#0f172a" strokeWidth="1.3" />
          <rect x="23" y="4" width="6" height="30" rx="2" fill="#93c5fd" />
          <text x="26" y="22" textAnchor="middle" fill="#1e3a8a" fontSize="10" fontWeight="700">-</text>
          <text x="13" y="21" textAnchor="middle" fill="#e0f2fe" fontSize="7" fontFamily="JetBrains Mono, monospace">
            {String(props.capacitanceUf ?? 100)}µ
          </text>
        </g>
      );
    }

    case 'diode': {
      return (
        <g>
          <line x1="0" y1="12" x2="18" y2="12" stroke="#94a3b8" strokeWidth="2.4" />
          <line x1="54" y1="12" x2="72" y2="12" stroke="#94a3b8" strokeWidth="2.4" />
          <rect x="18" y="4" width="36" height="16" rx="3" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
          <rect x="45" y="4.5" width="5" height="15" fill="#cbd5e1" />
        </g>
      );
    }

    case 'npn-transistor': {
      return (
        <g>
          <line x1="9" y1="30" x2="9" y2="44" stroke="#94a3b8" strokeWidth="2.2" />
          <line x1="27" y1="30" x2="27" y2="44" stroke="#94a3b8" strokeWidth="2.2" />
          <line x1="45" y1="30" x2="45" y2="44" stroke="#94a3b8" strokeWidth="2.2" />
          <path d="M 10 30 L 10 14 A 17 12 0 0 1 44 14 L 44 30 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="1.4" />
          <text x="27" y="22" textAnchor="middle" fill="#cbd5e1" fontSize="7" fontFamily="JetBrains Mono, monospace">
            2N2222
          </text>
          <text x="9" y="42" textAnchor="middle" fill="#64748b" fontSize="6">C</text>
          <text x="27" y="42" textAnchor="middle" fill="#64748b" fontSize="6">B</text>
          <text x="45" y="42" textAnchor="middle" fill="#64748b" fontSize="6">E</text>
        </g>
      );
    }

    case 'photoresistor': {
      const light = Number(props.lightPct ?? 50);
      return (
        <g>
          <line x1="9" y1="28" x2="9" y2="40" stroke="#94a3b8" strokeWidth="2.2" />
          <line x1="27" y1="28" x2="27" y2="40" stroke="#94a3b8" strokeWidth="2.2" />
          <ellipse cx="18" cy="17" rx="13" ry="11" fill="#f5deb3" stroke="#92400e" strokeWidth="1.4" />
          <path d="M 10 14 Q 14 10 18 14 T 26 14 M 10 20 Q 14 16 18 20 T 26 20" fill="none" stroke="#b91c1c" strokeWidth="1.5" />
          <circle cx="18" cy="17" r="14" fill="#fde047" opacity={(light / 100) * 0.25} />
        </g>
      );
    }

    case 'esp32-module': {
      return (
        <g>
          {[9, 27, 45, 63].map((x) => (
            <line key={x} x1={x} y1="38" x2={x} y2="48" stroke="#94a3b8" strokeWidth="2.2" />
          ))}
          <rect x="3" y="4" width="66" height="35" rx="4" fill="#6d28d9" stroke="#4c1d95" strokeWidth="1.3" />
          <rect x="26" y="10" width="20" height="14" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
          <text x="36" y="33" textAnchor="middle" fill="#ede9fe" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
            3.3V I²C
          </text>
        </g>
      );
    }

    default:
      return (
        <rect
          x="2"
          y="2"
          width={def.size.w - 4}
          height={def.size.h - 4}
          rx="4"
          fill="#334155"
          stroke="#64748b"
          strokeWidth="1.2"
        />
      );
  }
};

export const ComponentThumbnail: React.FC<{ def: ComponentDefinition }> = ({ def }) => {
  return (
    <svg
      viewBox={`-6 -6 ${def.size.w + 12} ${def.size.h + 12}`}
      className="w-full h-full object-contain"
      aria-hidden="true"
    >
      <ComponentArtwork def={def} />
    </svg>
  );
};
