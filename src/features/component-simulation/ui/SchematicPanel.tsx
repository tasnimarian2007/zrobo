import React from 'react';
import { X } from 'lucide-react';
import { UiStrings } from '../data/i18n';
import { Lesson } from '../data/types';

interface SchematicPanelProps {
  lesson: Lesson;
  strings: UiStrings;
  onClose: () => void;
}

const SchematicDiagram: React.FC<{ lessonId: number }> = ({ lessonId }) => {
  const ink = '#19243b';
  const teal = '#1fb5b0';

  switch (lessonId) {
    case 1:
    case 2:
      return (
        <svg viewBox="0 0 280 96" className="w-full h-24">
          <rect x="12" y="24" width="66" height="44" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="20" y="40" fontSize="9" fontWeight="700" fill={ink} fontFamily="Chakra Petch, sans-serif">UNO</text>
          <text x="53" y="54" fontSize="8.5" fontWeight="600" fill={ink} fontFamily="JetBrains Mono, monospace">D13</text>
          <line x1="78" y1="50" x2="120" y2="50" stroke={ink} strokeWidth="1.6" />
          <polyline points="120,50 125,43 132,57 139,43 146,57 153,43 158,50" fill="none" stroke={ink} strokeWidth="1.6" />
          <text x="138" y="36" textAnchor="middle" fontSize="8.5" fill={ink} fontFamily="JetBrains Mono, monospace">
            {lessonId === 1 ? '1 kΩ' : '220 Ω'}
          </text>
          <line x1="158" y1="50" x2="188" y2="50" stroke={ink} strokeWidth="1.6" />
          <polygon points="188,41 188,59 204,50" fill={lessonId === 1 ? '#facc15' : '#ef4444'} stroke={ink} strokeWidth="1.5" />
          <line x1="204" y1="41" x2="204" y2="59" stroke={ink} strokeWidth="1.8" />
          <line x1="204" y1="50" x2="236" y2="50" stroke={ink} strokeWidth="1.6" />
          <line x1="236" y1="50" x2="236" y2="66" stroke={ink} strokeWidth="1.6" />
          <line x1="226" y1="66" x2="246" y2="66" stroke={ink} strokeWidth="1.6" />
          <line x1="230" y1="71" x2="242" y2="71" stroke={ink} strokeWidth="1.4" />
        </svg>
      );

    case 3:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="10" y="18" width="60" height="62" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="18" y="33" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          <text x="48" y="45" fontSize="8" fill="#dc2626" fontFamily="JetBrains Mono, monospace">5V</text>
          <text x="48" y="62" fontSize="8" fill="#2563eb" fontFamily="JetBrains Mono, monospace">D2</text>
          <text x="44" y="75" fontSize="8" fill="#d97706" fontFamily="JetBrains Mono, monospace">D13</text>
          <line x1="70" y1="42" x2="112" y2="42" stroke="#dc2626" strokeWidth="1.6" />
          <line x1="112" y1="42" x2="132" y2="32" stroke={ink} strokeWidth="1.8" />
          <circle cx="112" cy="42" r="2.2" fill={ink} />
          <circle cx="136" cy="42" r="2.2" fill={ink} />
          <line x1="136" y1="42" x2="162" y2="42" stroke={ink} strokeWidth="1.6" />
          <line x1="162" y1="42" x2="162" y2="59" stroke="#2563eb" strokeWidth="1.6" />
          <line x1="70" y1="59" x2="162" y2="59" stroke="#2563eb" strokeWidth="1.6" />
          <line x1="162" y1="59" x2="162" y2="78" stroke={ink} strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="172" y="72" fontSize="8" fill={ink} fontFamily="JetBrains Mono, monospace">10kΩ → GND</text>
          <line x1="70" y1="73" x2="115" y2="73" stroke="#d97706" strokeWidth="1.5" />
          <polygon points="115,67 115,79 127,73" fill="#ef4444" stroke={ink} strokeWidth="1.3" />
        </svg>
      );

    case 4:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="10" y="16" width="60" height="68" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="18" y="32" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          <text x="48" y="48" fontSize="8" fill="#16a34a" fontFamily="JetBrains Mono, monospace">A0</text>
          <text x="44" y="72" fontSize="8" fill="#d97706" fontFamily="JetBrains Mono, monospace">~D9</text>
          <text x="136" y="16" textAnchor="middle" fontSize="8" fill="#dc2626" fontFamily="JetBrains Mono, monospace">5V</text>
          <line x1="136" y1="20" x2="136" y2="30" stroke="#dc2626" strokeWidth="1.6" />
          <rect x="130" y="30" width="12" height="32" fill="#e7c994" stroke={ink} strokeWidth="1.5" />
          <line x1="136" y1="62" x2="136" y2="76" stroke={ink} strokeWidth="1.6" />
          <text x="136" y="88" textAnchor="middle" fontSize="8" fill={ink} fontFamily="JetBrains Mono, monospace">GND</text>
          <line x1="70" y1="46" x2="128" y2="46" stroke="#16a34a" strokeWidth="1.6" />
          <line x1="70" y1="70" x2="196" y2="70" stroke="#d97706" strokeWidth="1.6" />
          <polygon points="196,62 196,78 210,70" fill="#ef4444" stroke={ink} strokeWidth="1.5" />
          <text x="218" y="73" fontSize="8" fill={ink} fontFamily="JetBrains Mono, monospace">→ GND</text>
        </svg>
      );

    case 5:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="10" y="14" width="58" height="72" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="18" y="29" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          {[
            { y: 38, lbl: '~D9', col: '#dc2626' },
            { y: 54, lbl: '~D10', col: '#16a34a' },
            { y: 70, lbl: '~D11', col: '#2563eb' },
          ].map((ch) => (
            <g key={ch.lbl}>
              <text x="41" y={ch.y + 3} fontSize="7.5" fill={ch.col} fontFamily="JetBrains Mono, monospace">{ch.lbl}</text>
              <line x1="68" y1={ch.y} x2="124" y2={ch.y} stroke={ch.col} strokeWidth="1.6" />
              <rect x="124" y={ch.y - 4} width="26" height="8" rx="2" fill="#e7c994" stroke={ink} strokeWidth="1.2" />
              <line x1="150" y1={ch.y} x2="188" y2={ch.y} stroke={ch.col} strokeWidth="1.6" />
            </g>
          ))}
          <rect x="188" y="26" width="44" height="54" rx="8" fill="#f3e8ff" stroke={ink} strokeWidth="1.6" />
          <text x="210" y="56" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink}>RGB</text>
          <line x1="232" y1="54" x2="256" y2="54" stroke={ink} strokeWidth="1.6" />
          <text x="256" y="68" textAnchor="middle" fontSize="8" fill={ink} fontFamily="JetBrains Mono, monospace">GND</text>
        </svg>
      );

    case 7:
    case 16:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="10" y="14" width="60" height="72" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="18" y="29" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          {[
            { y: 34, l: '5V', r: 'VCC', c: '#dc2626' },
            { y: 48, l: 'D9', r: 'TRIG', c: '#f59e0b' },
            { y: 62, l: 'D10', r: 'ECHO', c: '#16a34a' },
            { y: 76, l: 'D2-4', r: lessonId === 16 ? 'R/Y/G' : 'GND', c: lessonId === 16 ? '#ef4444' : ink },
          ].map((w) => (
            <g key={w.l}>
              <text x="41" y={w.y + 3} fontSize="7.5" fill={w.c} fontFamily="JetBrains Mono, monospace">{w.l}</text>
              <line x1="70" y1={w.y} x2="154" y2={w.y} stroke={w.c} strokeWidth="1.6" />
              <text x="160" y={w.y + 3} fontSize="7.5" fill={ink} fontFamily="JetBrains Mono, monospace">{w.r}</text>
            </g>
          ))}
          <rect x="154" y="20" width="76" height="64" rx="5" fill="#e6f0ff" stroke={ink} strokeWidth="1.6" />
          <text x="204" y="55" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
            {lessonId === 16 ? 'SONAR + LED' : 'HC-SR04'}
          </text>
          <path d="M236 42 Q246 52 236 62" fill="none" stroke={teal} strokeWidth="1.8" />
        </svg>
      );

    case 9:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="10" y="14" width="60" height="72" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="18" y="30" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          <text x="38" y="48" fontSize="7.5" fill="#22c55e" fontFamily="JetBrains Mono, monospace">D2-D6</text>
          <text x="48" y="72" fontSize="7.5" fill="#8b5cf6" fontFamily="JetBrains Mono, monospace">D8</text>
          <line x1="70" y1="45" x2="118" y2="45" stroke="#22c55e" strokeWidth="1.8" />
          <rect x="118" y="28" width="96" height="28" rx="4" fill="#faf5e8" stroke={ink} strokeWidth="1.4" />
          {['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#a855f7'].map((col, i) => (
            <rect key={col} x={124 + i * 17} y={33} width={13} height={18} rx={2} fill={col} stroke={ink} strokeWidth="1" />
          ))}
          <line x1="70" y1="69" x2="160" y2="69" stroke="#8b5cf6" strokeWidth="1.8" />
          <circle cx="176" cy="69" r="12" fill="#ede9fe" stroke={ink} strokeWidth="1.5" />
          <text x="176" y="72" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={ink}>PIEZO</text>
        </svg>
      );

    case 10:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="10" y="16" width="58" height="68" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="18" y="32" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          <text x="43" y="54" fontSize="8" fill="#f59e0b" fontFamily="JetBrains Mono, monospace">~D6</text>
          <line x1="68" y1="51" x2="104" y2="51" stroke="#f59e0b" strokeWidth="1.6" />
          <rect x="104" y="46" width="28" height="10" rx="2" fill="#e7c994" stroke={ink} strokeWidth="1.3" />
          <text x="118" y="42" textAnchor="middle" fontSize="7.5" fill={ink}>1 kΩ</text>
          <line x1="132" y1="51" x2="156" y2="51" stroke={ink} strokeWidth="1.6" />
          <circle cx="172" cy="51" r="15" fill="#e2e8f0" stroke={ink} strokeWidth="1.5" />
          <text x="172" y="54" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={ink}>TIP120</text>
          <line x1="172" y1="36" x2="172" y2="20" stroke="#2563eb" strokeWidth="1.6" />
          <line x1="172" y1="20" x2="218" y2="20" stroke="#2563eb" strokeWidth="1.6" />
          <circle cx="232" cy="30" r="14" fill="#ffedd5" stroke={ink} strokeWidth="1.6" />
          <text x="232" y="33" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>M</text>
          <line x1="172" y1="66" x2="172" y2="84" stroke={ink} strokeWidth="1.6" />
          <text x="188" y="84" fontSize="8" fill={ink}>GND</text>
        </svg>
      );

    case 11:
    case 14:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="10" y="16" width="60" height="68" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="18" y="32" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          <text x="48" y="48" fontSize="8" fill="#16a34a" fontFamily="JetBrains Mono, monospace">A0</text>
          <text x="44" y="72" fontSize="8" fill="#dc2626" fontFamily="JetBrains Mono, monospace">D13</text>
          <line x1="70" y1="45" x2="146" y2="45" stroke="#16a34a" strokeWidth="1.6" />
          <rect x="146" y="28" width="76" height="32" rx="5" fill="#e6f7f6" stroke={ink} strokeWidth="1.5" />
          <text x="184" y="47" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>
            {lessonId === 11 ? 'TMP36 HEAT' : 'SOIL PROBE'}
          </text>
          <line x1="70" y1="70" x2="168" y2="70" stroke="#dc2626" strokeWidth="1.6" />
          <polygon points="168,63 168,77 182,70" fill={lessonId === 11 ? '#ef4444' : '#3b82f6'} stroke={ink} strokeWidth="1.4" />
          <text x="192" y="73" fontSize="8" fill={ink}>ALERT LED</text>
        </svg>
      );

    case 12:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="10" y="16" width="60" height="68" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="18" y="32" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          {[
            { y: 38, l: '5V', c: '#dc2626' },
            { y: 54, l: '~D9', c: '#f59e0b' },
            { y: 70, l: 'GND', c: ink },
          ].map((w) => (
            <g key={w.l}>
              <text x="44" y={w.y + 3} fontSize="7.5" fill={w.c} fontFamily="JetBrains Mono, monospace">{w.l}</text>
              <line x1="70" y1={w.y} x2="154" y2={w.y} stroke={w.c} strokeWidth="1.8" />
            </g>
          ))}
          <rect x="154" y="24" width="84" height="56" rx="6" fill="#dbeafe" stroke={ink} strokeWidth="1.6" />
          <text x="196" y="55" textAnchor="middle" fontSize="9" fontWeight="700" fill={ink}>SG90 SERVO</text>
        </svg>
      );

    case 13:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="8" y="14" width="56" height="72" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="16" y="29" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          <text x="34" y="54" fontSize="7.5" fill="#22c55e" fontFamily="JetBrains Mono, monospace">D8-11</text>
          <line x1="64" y1="44" x2="112" y2="44" stroke="#f59e0b" strokeWidth="1.5" />
          <line x1="64" y1="52" x2="112" y2="52" stroke="#22c55e" strokeWidth="1.5" />
          <line x1="64" y1="60" x2="112" y2="60" stroke="#38bdf8" strokeWidth="1.5" />
          <line x1="64" y1="68" x2="112" y2="68" stroke="#a855f7" strokeWidth="1.5" />
          <rect x="112" y="28" width="66" height="48" rx="4" fill="#dbeafe" stroke={ink} strokeWidth="1.5" />
          <text x="145" y="55" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>ULN2003</text>
          <line x1="178" y1="52" x2="210" y2="52" stroke={ink} strokeWidth="2" />
          <circle cx="232" cy="52" r="20" fill="#fef3c7" stroke={ink} strokeWidth="1.6" />
          <text x="232" y="55" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={ink}>28BYJ</text>
        </svg>
      );

    case 15:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="10" y="14" width="58" height="72" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="18" y="29" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          <text x="44" y="42" fontSize="7.5" fill="#1fb5b0" fontFamily="JetBrains Mono, monospace">A0</text>
          <text x="41" y="58" fontSize="7.5" fill="#f59e0b" fontFamily="JetBrains Mono, monospace">~D9</text>
          <text x="44" y="74" fontSize="7.5" fill="#8b5cf6" fontFamily="JetBrains Mono, monospace">D8</text>
          <line x1="68" y1="40" x2="148" y2="40" stroke="#1fb5b0" strokeWidth="1.6" />
          <rect x="148" y="28" width="90" height="18" rx="4" fill="#e6f7f6" stroke={ink} strokeWidth="1.3" />
          <text x="193" y="40" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={ink}>FSR + 10kΩ</text>
          <line x1="68" y1="56" x2="148" y2="56" stroke="#f59e0b" strokeWidth="1.6" />
          <text x="154" y="59" fontSize="8" fontWeight="700" fill={ink}>GAUGE SERVO</text>
          <line x1="68" y1="72" x2="148" y2="72" stroke="#8b5cf6" strokeWidth="1.6" />
          <text x="154" y="75" fontSize="8" fontWeight="700" fill={ink}>CARNIVAL BELL</text>
        </svg>
      );

    case 8:
    default:
      return (
        <svg viewBox="0 0 280 100" className="w-full h-24">
          <rect x="10" y="16" width="60" height="68" rx="5" fill="#f7f1e3" stroke={ink} strokeWidth="1.6" />
          <text x="18" y="32" fontSize="8.5" fontWeight="700" fill={ink}>UNO</text>
          <text x="48" y="46" fontSize="8" fill="#2563eb" fontFamily="JetBrains Mono, monospace">D2</text>
          <text x="48" y="68" fontSize="8" fill="#8b5cf6" fontFamily="JetBrains Mono, monospace">D8</text>
          <line x1="70" y1="43" x2="128" y2="43" stroke="#2563eb" strokeWidth="1.6" />
          <rect x="128" y="34" width="44" height="18" rx="4" fill="#fee2e2" stroke={ink} strokeWidth="1.4" />
          <text x="150" y="46" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>BTN</text>
          <line x1="70" y1="65" x2="152" y2="65" stroke="#8b5cf6" strokeWidth="1.8" />
          <circle cx="174" cy="65" r="14" fill="#ede9fe" stroke={ink} strokeWidth="1.6" />
          <text x="174" y="68" textAnchor="middle" fontSize="8" fontWeight="700" fill={ink}>PIEZO</text>
          <line x1="188" y1="65" x2="226" y2="65" stroke={ink} strokeWidth="1.6" />
          <text x="236" y="68" fontSize="8" fill={ink} fontFamily="JetBrains Mono, monospace">GND</text>
        </svg>
      );
  }
};

export const SchematicPanel: React.FC<SchematicPanelProps> = ({ lesson, strings, onClose }) => {
  return (
    <div
      className="absolute top-3 left-3 z-20 w-[290px] sm:w-[310px] rounded-xl border p-3.5 select-none callout-enter"
      style={{
        backgroundColor: 'rgba(255, 253, 248, 0.97)',
        borderColor: 'var(--border-tan)',
        boxShadow: 'var(--shadow-float)',
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-display font-bold text-[11px] tracking-[0.07em] text-[#19243b]">
            {strings.schematic}
          </span>
          <span className="text-[10.5px] font-display font-semibold text-[#857d6f] truncate">
            {lesson.title}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-md text-[#6d665a] hover:bg-[#efe6d2] cursor-pointer"
          aria-label="Close schematic"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="rounded-lg bg-white border border-[#ebe0cb] px-2 py-1.5">
        <SchematicDiagram lessonId={lesson.id} />
      </div>

      <p className="text-[11.5px] text-[#5d574c] leading-snug mt-2">{lesson.schematicCaption}</p>
    </div>
  );
};
