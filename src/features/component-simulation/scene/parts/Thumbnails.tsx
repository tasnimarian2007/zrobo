import React from 'react';

interface ThumbnailProps {
  thumbKey: string;
  muted?: boolean;
}

/** Crisp custom isometric SVG icons for all 16 lessons in the carousel */
export const LessonThumbnail: React.FC<ThumbnailProps> = ({ thumbKey, muted = false }) => {
  const op = muted ? 0.52 : 1;

  switch (thumbKey) {
    case 'meet':
      return (
        <svg viewBox="0 0 64 48" className="w-12 h-10 shrink-0" style={{ opacity: op }}>
          <polygon points="8,24 34,11 58,23 32,37" fill="#3555ad" stroke="#17213a" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="8,24 32,37 32,41 8,28" fill="#1e3470" stroke="#17213a" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="32,37 58,23 58,27 32,41" fill="#182959" stroke="#17213a" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="15,17 24,12 29,15 20,20" fill="#d9d7cc" stroke="#17213a" strokeWidth="1.4" />
          <polygon points="28,23 44,15 49,18 33,26" fill="#232b3b" stroke="#17213a" strokeWidth="1.2" />
          <circle cx="38" cy="28" r="2.2" fill="#facc15" />
        </svg>
      );

    case 'blink':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" style={{ opacity: op }}>
          <line x1="21" y1="28" x2="21" y2="43" stroke="#17213a" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="27" y1="28" x2="27" y2="41" stroke="#17213a" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16 26 V16 A8 8 0 0 1 32 16 V26 Z" fill="#ef4444" stroke="#17213a" strokeWidth="2" />
          <ellipse cx="24" cy="26" rx="9.5" ry="3" fill="#dc2626" stroke="#17213a" strokeWidth="1.8" />
          <path d="M20 14 Q20 11 23 11" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'button':
      return (
        <svg viewBox="0 0 56 48" className="w-11 h-10 shrink-0" style={{ opacity: op }}>
          <polygon points="10,27 28,18 46,27 28,36" fill="#333c4d" stroke="#17213a" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="10,27 28,36 28,41 10,32" fill="#1e2433" stroke="#17213a" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="28,36 46,27 46,32 28,41" fill="#151924" stroke="#17213a" strokeWidth="1.6" strokeLinejoin="round" />
          <ellipse cx="28" cy="24" rx="10" ry="5.5" fill="#b91c1c" stroke="#17213a" strokeWidth="1.6" />
          <ellipse cx="28" cy="19" rx="10" ry="5.5" fill="#ef4444" stroke="#17213a" strokeWidth="1.6" />
        </svg>
      );

    case 'knob':
      return (
        <svg viewBox="0 0 52 48" className="w-10 h-10 shrink-0" style={{ opacity: op }}>
          <polygon points="13,31 26,24 39,31 26,38" fill="#3b67c4" stroke="#17213a" strokeWidth="1.7" />
          <polygon points="13,31 26,38 26,44 13,37" fill="#294a96" stroke="#17213a" strokeWidth="1.6" />
          <polygon points="26,38 39,31 39,37 26,44" fill="#1d356e" stroke="#17213a" strokeWidth="1.6" />
          <path d="M16 28 V14 A10 5.5 0 0 1 36 14 V28 A10 5.5 0 0 1 16 28 Z" fill="#232b3b" stroke="#17213a" strokeWidth="1.8" />
          <ellipse cx="26" cy="14" rx="10" ry="5.5" fill="#333f54" stroke="#17213a" strokeWidth="1.7" />
          <line x1="26" y1="14" x2="32" y2="12" stroke="#7ef9f3" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'rgb':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" style={{ opacity: op }}>
          {[18, 22, 26, 30].map((lx, i) => (
            <line key={i} x1={lx} y1="27" x2={lx} y2={i === 1 ? 43 : 40} stroke="#17213a" strokeWidth="1.9" strokeLinecap="round" />
          ))}
          <path d="M15 26 V15 A9 9 0 0 1 33 15 V26 Z" fill="#c084fc" stroke="#17213a" strokeWidth="1.9" />
          <ellipse cx="24" cy="26" rx="10" ry="3.2" fill="#a855f7" stroke="#17213a" strokeWidth="1.8" />
        </svg>
      );

    case 'sonar':
      return (
        <svg viewBox="0 0 60 48" className="w-12 h-10 shrink-0" style={{ opacity: op }}>
          <rect x="7" y="13" width="46" height="22" rx="3" fill="#3555ad" stroke="#17213a" strokeWidth="1.8" />
          <circle cx="19" cy="24" r="7.5" fill="#dbe1ea" stroke="#17213a" strokeWidth="1.7" />
          <circle cx="19" cy="24" r="4.5" fill="#475569" />
          <circle cx="41" cy="24" r="7.5" fill="#dbe1ea" stroke="#17213a" strokeWidth="1.7" />
          <circle cx="41" cy="24" r="4.5" fill="#475569" />
          <rect x="27" y="17" width="6" height="3.5" rx="1" fill="#e2e8f0" />
        </svg>
      );

    case 'sound':
      return (
        <svg viewBox="0 0 54 48" className="w-10 h-10 shrink-0" style={{ opacity: op }}>
          <path d="M13 31 V20 A14 7.5 0 0 1 41 20 V31 A14 7.5 0 0 1 13 31 Z" fill="#232b3b" stroke="#17213a" strokeWidth="1.8" />
          <ellipse cx="27" cy="20" rx="14" ry="7.5" fill="#333f54" stroke="#17213a" strokeWidth="1.8" />
          <ellipse cx="27" cy="20" rx="4" ry="2.2" fill="#8b5cf6" stroke="#17213a" strokeWidth="1.2" />
          <path d="M21 9 Q27 5 33 9" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'piano':
      return (
        <svg viewBox="0 0 60 48" className="w-12 h-10 shrink-0" style={{ opacity: op }}>
          {['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#a855f7'].map((col, i) => (
            <rect key={col} x={5 + i * 10} y={14} width={9} height={22} rx={2} fill={col} stroke="#17213a" strokeWidth="1.5" />
          ))}
        </svg>
      );

    case 'motor':
      return (
        <svg viewBox="0 0 60 48" className="w-12 h-10 shrink-0" style={{ opacity: op }}>
          <rect x="22" y="14" width="28" height="20" rx="6" fill="#94a3b8" stroke="#17213a" strokeWidth="1.8" />
          <circle cx="48" cy="24" r="9" fill="#d9a84e" stroke="#17213a" strokeWidth="1.6" />
          <line x1="12" y1="24" x2="22" y2="24" stroke="#17213a" strokeWidth="3" />
          <ellipse cx="13" cy="14" rx="4" ry="10" fill="#f97316" stroke="#17213a" strokeWidth="1.5" />
          <ellipse cx="13" cy="34" rx="4" ry="10" fill="#f97316" stroke="#17213a" strokeWidth="1.5" />
          <circle cx="13" cy="24" r="3.5" fill="#ea580c" stroke="#17213a" strokeWidth="1.5" />
        </svg>
      );

    case 'heat':
      return (
        <svg viewBox="0 0 56 48" className="w-11 h-10 shrink-0" style={{ opacity: op }}>
          <rect x="20" y="11" width="24" height="14" rx="6" fill="#38bdf8" stroke="#17213a" strokeWidth="1.8" />
          <rect x="12" y="13" width="9" height="10" rx="2" fill="#334155" stroke="#17213a" strokeWidth="1.6" />
          <rect x="30" y="25" width="9" height="14" rx="3" fill="#0284c7" stroke="#17213a" strokeWidth="1.7" />
          <path d="M7 14 q -3,3 0,6" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'servo':
      return (
        <svg viewBox="0 0 56 48" className="w-11 h-10 shrink-0" style={{ opacity: op }}>
          <rect x="15" y="18" width="26" height="20" rx="3" fill="#2563eb" stroke="#17213a" strokeWidth="1.8" />
          <rect x="10" y="22" width="36" height="5" rx="1.5" fill="#60a5fa" stroke="#17213a" strokeWidth="1.5" />
          <line x1="25" y1="15" x2="42" y2="11" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" />
          <line x1="25" y1="15" x2="42" y2="11" stroke="#17213a" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="25" cy="15" r="4.5" fill="#e2e8f0" stroke="#17213a" strokeWidth="1.6" />
        </svg>
      );

    case 'wheel':
      return (
        <svg viewBox="0 0 56 48" className="w-11 h-10 shrink-0" style={{ opacity: op }}>
          <circle cx="28" cy="25" r="16" fill="#f59e0b" stroke="#17213a" strokeWidth="1.8" />
          <path d="M28 25 L28 9 A16 16 0 0 1 44 25 Z" fill="#ef4444" stroke="#17213a" strokeWidth="1.2" />
          <path d="M28 25 L44 25 A16 16 0 0 1 28 41 Z" fill="#22c55e" stroke="#17213a" strokeWidth="1.2" />
          <path d="M28 25 L28 41 A16 16 0 0 1 12 25 Z" fill="#38bdf8" stroke="#17213a" strokeWidth="1.2" />
          <circle cx="28" cy="25" r="4.5" fill="#faf6ec" stroke="#17213a" strokeWidth="1.5" />
          <polygon points="28,12 24,5 32,5" fill="#facc15" stroke="#17213a" strokeWidth="1.3" />
        </svg>
      );

    case 'plant':
      return (
        <svg viewBox="0 0 54 48" className="w-10 h-10 shrink-0" style={{ opacity: op }}>
          <polygon points="16,26 38,26 34,42 20,42" fill="#c2633c" stroke="#17213a" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="14" y="23" width="26" height="5" rx="1.5" fill="#d9754c" stroke="#17213a" strokeWidth="1.6" />
          <line x1="27" y1="23" x2="27" y2="11" stroke="#15803d" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="20" cy="15" rx="7" ry="4" transform="rotate(-24 20 15)" fill="#22c55e" stroke="#17213a" strokeWidth="1.4" />
          <ellipse cx="34" cy="14" rx="7" ry="4" transform="rotate(24 34 14)" fill="#22c55e" stroke="#17213a" strokeWidth="1.4" />
        </svg>
      );

    case 'force':
      return (
        <svg viewBox="0 0 56 48" className="w-11 h-10 shrink-0" style={{ opacity: op }}>
          <rect x="10" y="13" width="36" height="24" rx="5" fill="#fffdf8" stroke="#17213a" strokeWidth="1.8" />
          <path d="M16 31 A12 12 0 0 1 40 31" fill="none" stroke="#22c55e" strokeWidth="3.2" />
          <path d="M34 21 A12 12 0 0 1 40 31" fill="none" stroke="#ef4444" strokeWidth="3.4" />
          <line x1="28" y1="31" x2="36" y2="21" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="28" cy="31" r="2.6" fill="#17213a" />
          <circle cx="28" cy="9" r="4.5" fill="#facc15" stroke="#17213a" strokeWidth="1.5" />
        </svg>
      );

    case 'project':
      return (
        <svg viewBox="0 0 54 48" className="w-10 h-10 shrink-0" style={{ opacity: op }}>
          <rect x="17" y="6" width="20" height="36" rx="4" fill="#232b3b" stroke="#17213a" strokeWidth="1.8" />
          <circle cx="27" cy="14" r="4" fill="#ef4444" stroke="#17213a" strokeWidth="1.2" />
          <circle cx="27" cy="24" r="4" fill="#facc15" stroke="#17213a" strokeWidth="1.2" />
          <circle cx="27" cy="34" r="4" fill="#22c55e" stroke="#17213a" strokeWidth="1.2" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" style={{ opacity: op }}>
          <rect x="13" y="13" width="22" height="22" rx="4" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.8" />
          <rect x="18" y="18" width="12" height="12" rx="2" fill="#94a3b8" />
        </svg>
      );
  }
};
