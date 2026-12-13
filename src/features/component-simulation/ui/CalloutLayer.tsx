import React from 'react';
import { CalloutSpec } from '../data/types';
import { ProjectedAnchor } from '../scene/Scene';
import { FeatureIcon } from './Icons';

interface CalloutLayerProps {
  lessonId: number;
  callouts: CalloutSpec[];
  anchors: Record<string, ProjectedAnchor>;
  visible: boolean;
  /** Hide top-left callouts when Schematic or Obstacle panel is open to prevent overlap */
  hideTopLeft?: boolean;
}

export const CalloutLayer: React.FC<CalloutLayerProps> = ({
  lessonId,
  callouts,
  anchors,
  visible,
  hideTopLeft = false,
}) => {
  if (!visible) return null;

  const filtered = callouts.filter((c) => !(hideTopLeft && c.card.x < 34 && c.card.y < 38));

  return (
    <div key={lessonId} className="absolute inset-0 pointer-events-none overflow-hidden z-10 callout-enter">
      {/* Dashed SVG leader lines + hollow teal dots connecting each card to its 3D anchor */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {filtered.map((c) => {
          const anchor = anchors[c.id];
          if (!anchor) return null;

          // Choose a clean elbow point between card center and 3D anchor
          const cx = c.card.x;
          const cy = c.card.y < 50 ? c.card.y + 6.5 : c.card.y - 6.5;
          const ax = Math.max(3, Math.min(97, anchor.xPct));
          const ay = Math.max(4, Math.min(95, anchor.yPct));
          const midY = (cy + ay) * 0.5;

          const pathD = `M ${cx.toFixed(2)},${cy.toFixed(2)} L ${cx.toFixed(2)},${midY.toFixed(2)} L ${ax.toFixed(2)},${ay.toFixed(2)}`;

          return (
            <g key={c.id}>
              <path
                d={pathD}
                fill="none"
                stroke="#2c3a54"
                strokeWidth="0.22"
                strokeDasharray="0.9 0.7"
                opacity="0.72"
              />
            </g>
          );
        })}
      </svg>

      {/* Crisp circular anchor dots in normal aspect ratio (not stretched by SVG preserveAspectRatio="none") */}
      {filtered.map((c) => {
        const anchor = anchors[c.id];
        if (!anchor) return null;
        const ax = Math.max(3, Math.min(97, anchor.xPct));
        const ay = Math.max(4, Math.min(95, anchor.yPct));
        return (
          <div
            key={`dot-${c.id}`}
            className="absolute w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#1fb5b0] bg-[#fcf9f2]"
            style={{ left: `${ax}%`, top: `${ay}%` }}
          />
        );
      })}

      {/* Floating Callout Cards */}
      {filtered.map((c) => (
        <div
          key={c.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex items-start gap-2.5 px-3 py-2 rounded-xl border max-w-[188px] sm:max-w-[205px]"
          style={{
            left: `${c.card.x}%`,
            top: `${c.card.y}%`,
            backgroundColor: 'rgba(255, 253, 248, 0.94)',
            borderColor: 'var(--border-tan)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="w-6 h-6 rounded-lg bg-[#f3ecdc] border border-[#e3d7c0] flex items-center justify-center text-[#19243b] shrink-0 mt-0.5">
            <FeatureIcon name={c.icon} className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0 leading-snug">
            <div className="font-display text-[11px] font-bold tracking-[0.04em] text-[#19243b]">
              {c.title}
            </div>
            <div className="text-[11px] text-[#5d574c] leading-[1.3] mt-0.5">
              {c.text}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
