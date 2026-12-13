import React from 'react';
import { RotateCcw } from 'lucide-react';
import { ViewState } from '../state/store';

interface MinimapProps {
  view: ViewState;
  hasBreadboard: boolean;
  onReset: () => void;
}

/** Bottom-left minimap shown automatically whenever zoom > 1.2x */
export const Minimap: React.FC<MinimapProps> = ({ view, hasBreadboard, onReset }) => {
  if (view.zoom <= 1.2) return null;

  const boxW = Math.max(22, Math.min(92, 92 / view.zoom));
  const boxH = Math.max(16, Math.min(58, 58 / view.zoom));
  const cx = 56 - view.panX * 0.11;
  const cy = 34 - view.panY * 0.11;

  return (
    <div
      className="absolute bottom-3 left-3 z-20 rounded-xl border p-2 select-none callout-enter"
      style={{
        backgroundColor: 'rgba(252, 249, 242, 0.96)',
        borderColor: 'var(--border-tan)',
        boxShadow: 'var(--shadow-float)',
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-mono-code text-[10px] font-semibold text-[#5d574c]">
          {Math.round(view.zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#158f8b] hover:underline cursor-pointer"
        >
          <RotateCcw className="w-2.5 h-2.5" />
          Reset
        </button>
      </div>

      <svg viewBox="0 0 112 68" className="w-28 h-16 rounded-md bg-[#f4ecda] border border-[#e3d7c0]">
        {/* Miniature schematic outline of board + breadboard */}
        <polygon points="18,36 46,21 70,33 42,48" fill="#3555ad" opacity={0.78} />
        {hasBreadboard && <polygon points="58,28 84,15 102,25 76,38" fill="#e5dcc6" stroke="#8b8272" strokeWidth="0.9" />}
        {/* Active viewport frame */}
        <rect
          x={Math.max(2, Math.min(110 - boxW, cx - boxW / 2))}
          y={Math.max(2, Math.min(66 - boxH, cy - boxH / 2))}
          width={boxW}
          height={boxH}
          rx={2}
          fill="rgba(31, 181, 176, 0.12)"
          stroke="#1fb5b0"
          strokeWidth={1.5}
        />
      </svg>
    </div>
  );
};
