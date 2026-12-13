import React from 'react';
import {
  Maximize2,
  Minimize2,
  OctagonAlert,
  PanelBottom,
  PanelLeft,
  PanelRight,
  Pause,
  Play,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import { SPEED_MULTIPLIERS, type SpeedMultiplier } from '../config/defaults';
import type { PlaygroundController } from '../controller/PlaygroundController';
import type { QualityLevel } from '../render/materials';
import { usePlaygroundUI } from './useTelemetry';

interface ToolbarProps {
  controller: PlaygroundController;
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  onToggleFullscreen: () => void;
  leftOpen: boolean;
  rightOpen: boolean;
  bottomOpen: boolean;
  onToggleLeft: () => void;
  onToggleRight: () => void;
  onToggleBottom: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  controller,
  isFullscreen,
  fullscreenSupported,
  onToggleFullscreen,
  leftOpen,
  rightOpen,
  bottomOpen,
  onToggleLeft,
  onToggleRight,
  onToggleBottom,
}) => {
  const ui = usePlaygroundUI(controller);
  const { status, estop } = ui.snapshot;
  const isRunning = status === 'RUNNING';

  const statusColor =
    status === 'RUNNING'
      ? 'text-emerald-400'
      : status === 'PAUSED'
        ? 'text-amber-400'
        : 'text-[#94a3b8]';

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#232b3b] bg-[#121620] px-3 text-sm select-none">
      {/* Left zone: Drawer toggle + Brand title + Status text */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleLeft}
          aria-label={leftOpen ? 'Collapse left panel' : 'Expand left panel'}
          aria-expanded={leftOpen}
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
            leftOpen
              ? 'border-[#33415c] bg-[#1b2232] text-[#e8ecf3]'
              : 'border-transparent text-[#94a3b8] hover:bg-[#1a202e] hover:text-white'
          }`}
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <span className="font-semibold tracking-tight text-[#f1f5f9] whitespace-nowrap shrink-0">
          ZRobo Playground
        </span>

        <span className="hidden sm:inline text-[#364156]" aria-hidden="true">
          |
        </span>

        <div className="hidden sm:flex items-center gap-2 text-xs font-mono whitespace-nowrap shrink-0">
          <span className={`font-medium ${statusColor}`}>{status}</span>
          {estop && (
            <span className="inline-flex items-center gap-1 text-red-400 font-semibold">
              <OctagonAlert className="h-3.5 w-3.5" />
              E-STOP
            </span>
          )}
        </div>
      </div>

      {/* Center zone: Primary simulation transport controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => controller.togglePlayPause()}
          aria-label={isRunning ? 'Pause simulation' : status === 'PAUSED' ? 'Resume simulation' : 'Start simulation'}
          className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3b82f6] ${
            isRunning
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
              : 'bg-[#3b82f6] text-white hover:bg-[#2563eb]'
          }`}
        >
          {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{isRunning ? 'Pause' : status === 'PAUSED' ? 'Resume' : 'Play'}</span>
        </button>

        <button
          type="button"
          onClick={() => controller.reset()}
          aria-label="Reset simulation"
          title="Reset simulation"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#2a3346] bg-[#181e2c] px-2.5 text-xs font-medium text-[#d6deeb] hover:bg-[#222a3d] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Reset</span>
        </button>

        {ui.activeMission && (
          <button
            type="button"
            onClick={() => controller.restartMission()}
            aria-label="Restart mission"
            title="Restart mission"
            className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-md border border-[#2a3346] bg-[#181e2c] px-2.5 text-xs font-medium text-[#d6deeb] hover:bg-[#222a3d] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Restart Mission</span>
          </button>
        )}

        {/* Speed multiplier */}
        <label className="hidden sm:flex items-center gap-1.5 ml-1 text-xs text-[#94a3b8] whitespace-nowrap shrink-0">
          <span className="hidden lg:inline">Speed</span>
          <select
            aria-label="Simulation speed multiplier"
            value={ui.speedMultiplier}
            onChange={(e) =>
              controller.setSpeedMultiplier(Number(e.target.value) as SpeedMultiplier)
            }
            className="h-8 rounded-md border border-[#2a3346] bg-[#181e2c] px-2 font-mono text-xs text-[#e8ecf3] focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            {SPEED_MULTIPLIERS.map((m) => (
              <option key={m} value={m}>
                {m}×
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Right zone: Quality, panel toggles, fullscreen */}
      <div className="flex items-center gap-1.5 shrink-0">
        <label className="hidden xl:flex items-center gap-1.5 text-xs text-[#94a3b8] whitespace-nowrap shrink-0">
          <span>Quality</span>
          <select
            aria-label="Rendering quality"
            value={ui.quality}
            onChange={(e) => controller.setQuality(e.target.value as QualityLevel)}
            className="h-8 rounded-md border border-[#2a3346] bg-[#181e2c] px-2 text-xs text-[#e8ecf3] focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>

        <button
          type="button"
          onClick={onToggleBottom}
          aria-label={bottomOpen ? 'Collapse console panel' : 'Expand console panel'}
          aria-expanded={bottomOpen}
          title="Console & Sensor Readings"
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
            bottomOpen
              ? 'border-[#33415c] bg-[#1b2232] text-[#e8ecf3]'
              : 'border-transparent text-[#94a3b8] hover:bg-[#1a202e] hover:text-white'
          }`}
        >
          <PanelBottom className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleRight}
          aria-label={rightOpen ? 'Collapse right inspector' : 'Expand right inspector'}
          aria-expanded={rightOpen}
          title="Controls & Telemetry"
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
            rightOpen
              ? 'border-[#33415c] bg-[#1b2232] text-[#e8ecf3]'
              : 'border-transparent text-[#94a3b8] hover:bg-[#1a202e] hover:text-white'
          }`}
        >
          <PanelRight className="h-4 w-4" />
        </button>

        {fullscreenSupported && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="hidden sm:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent text-[#94a3b8] hover:bg-[#1a202e] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        )}
      </div>
    </header>
  );
};
