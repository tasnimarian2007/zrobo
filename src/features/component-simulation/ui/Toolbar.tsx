import React from 'react';
import {
  Activity,
  GitBranch,
  Info,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { UiStrings } from '../data/i18n';

interface ToolbarProps {
  strings: UiStrings;
  showCallouts: boolean;
  showLiveOverlay: boolean;
  showSchematic: boolean;
  zoom: number;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onToggleCallouts: () => void;
  onToggleLiveOverlay: () => void;
  onToggleSchematic: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  strings,
  showCallouts,
  showLiveOverlay,
  showSchematic,
  zoom,
  onRotateLeft,
  onRotateRight,
  onZoomOut,
  onZoomIn,
  onToggleCallouts,
  onToggleLiveOverlay,
  onToggleSchematic,
}) => {
  const btnBase =
    'w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1fb5b0]';

  return (
    <div
      className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 px-2 py-1.5 rounded-xl border select-none"
      style={{
        backgroundColor: 'rgba(252, 249, 242, 0.96)',
        borderColor: 'var(--border-tan)',
        boxShadow: 'var(--shadow-float)',
      }}
      role="toolbar"
      aria-label="Stage controls"
    >
      {/* Rotate 90° left/right (guessed behavior per plan) */}
      <button
        type="button"
        onClick={onRotateLeft}
        className={`${btnBase} text-[#19243b] hover:bg-[#efe6d2]`}
        title={strings.toolbar.rotateLeft}
        aria-label={strings.toolbar.rotateLeft}
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={onRotateRight}
        className={`${btnBase} text-[#19243b] hover:bg-[#efe6d2]`}
        title={strings.toolbar.rotateRight}
        aria-label={strings.toolbar.rotateRight}
      >
        <RotateCw className="w-3.5 h-3.5" />
      </button>

      <div className="w-px h-4 bg-[#ded2bc] mx-0.5" />

      {/* Zoom controls */}
      <button
        type="button"
        onClick={onZoomOut}
        disabled={zoom <= 0.6}
        className={`${btnBase} text-[#19243b] hover:bg-[#efe6d2] disabled:opacity-40`}
        title={strings.toolbar.zoomOut}
        aria-label={strings.toolbar.zoomOut}
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={onZoomIn}
        disabled={zoom >= 2.0}
        className={`${btnBase} text-[#19243b] hover:bg-[#efe6d2] disabled:opacity-40`}
        title={strings.toolbar.zoomIn}
        aria-label={strings.toolbar.zoomIn}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>

      <div className="w-px h-4 bg-[#ded2bc] mx-0.5" />

      {/* Toggle Callouts */}
      <button
        type="button"
        onClick={onToggleCallouts}
        className={`${btnBase} ${
          showCallouts
            ? 'bg-[#e6f7f6] text-[#127c78] border border-[#b5e6e3]'
            : 'text-[#5d574c] hover:bg-[#efe6d2]'
        }`}
        title={strings.toolbar.toggleCallouts}
        aria-label={strings.toolbar.toggleCallouts}
        aria-pressed={showCallouts}
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {/* Toggle Live Wire Signal Overlay */}
      <button
        type="button"
        onClick={onToggleLiveOverlay}
        className={`${btnBase} ${
          showLiveOverlay
            ? 'bg-[#d5f3f1] text-[#0f7470] border border-[#96ded9]'
            : 'text-[#5d574c] hover:bg-[#efe6d2]'
        }`}
        title={strings.toolbar.toggleLiveSignals}
        aria-label={strings.toolbar.toggleLiveSignals}
        aria-pressed={showLiveOverlay}
      >
        <Activity className="w-3.5 h-3.5" />
      </button>

      {/* Toggle Schematic Panel (guessed last toolbar icon per plan) */}
      <button
        type="button"
        onClick={onToggleSchematic}
        className={`${btnBase} ${
          showSchematic
            ? 'bg-[#d5f3f1] text-[#0f7470] border border-[#96ded9]'
            : 'text-[#5d574c] hover:bg-[#efe6d2]'
        }`}
        title={strings.toolbar.toggleSchematic}
        aria-label={strings.toolbar.toggleSchematic}
        aria-pressed={showSchematic}
      >
        <GitBranch className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
