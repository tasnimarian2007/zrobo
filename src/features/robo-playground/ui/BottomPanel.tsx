import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import type { PlaygroundController } from '../controller/PlaygroundController';
import { usePlaygroundUI, useTelemetrySnapshot } from './useTelemetry';

type BottomTab = 'console' | 'sensor' | 'events';

interface BottomPanelProps {
  controller: PlaygroundController;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const SensorSparklinePanel: React.FC<{ controller: PlaygroundController }> = ({ controller }) => {
  const ui = usePlaygroundUI(controller);
  const snap = useTelemetrySnapshot(controller);
  const reading = snap.sensors['us1'];
  const maxRange = ui.sensorConfig?.maxRange ?? 2.0;

  const history = ui.sensorHistory;
  const width = 440;
  const height = 68;
  const padX = 6;
  const padY = 6;

  // Build SVG polyline path across the last 10 seconds
  const points: string[] = [];
  if (history.length >= 2) {
    const tEnd = history[history.length - 1].simTime;
    const tStart = Math.max(0, tEnd - 10);
    const span = Math.max(0.001, tEnd - tStart);

    for (const pt of history) {
      if (pt.distanceM === null) continue;
      const x = padX + ((pt.simTime - tStart) / span) * (width - padX * 2);
      const norm = Math.max(0, Math.min(1, pt.distanceM / maxRange));
      const y = height - padY - norm * (height - padY * 2);
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
  }

  let statusLabel = 'DISABLED';
  let valueText = '—';
  let statusColor = 'text-[#64748b]';

  if (reading) {
    statusLabel = reading.status;
    if (reading.status === 'OK' && reading.distanceM !== null) {
      valueText = `${reading.distanceM.toFixed(3)} m`;
      statusColor = 'text-[#60a5fa]';
    } else if (reading.status === 'OUT_OF_RANGE') {
      valueText = '— out of range —';
      statusColor = 'text-[#94a3b8]';
    } else if (reading.status === 'TOO_CLOSE') {
      valueText = '— too close —';
      statusColor = 'text-amber-400';
    }
  }

  return (
    <div className="flex h-full flex-col sm:flex-row items-start sm:items-center gap-4 px-3.5 py-2.5 overflow-y-auto">
      <div className="shrink-0 space-y-1 min-w-[190px]">
        <div className="flex items-center gap-2 text-[11px] text-[#94a3b8]">
          <span>Ultrasonic (us1)</span>
          <span className="rounded border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
            SIMULATED
          </span>
        </div>
        <div className={`font-mono text-lg font-semibold tabular-nums ${statusColor}`}>
          {valueText}
        </div>
        <div className="text-[11px] font-mono text-[#7c8ba3]">
          Status: {statusLabel}
          {reading?.hitObjectId ? ` · Hit: ${reading.hitObjectId}` : ''}
        </div>
      </div>

      <div className="flex-1 w-full min-w-0">
        <div className="flex items-center justify-between text-[10px] text-[#64748b] mb-1 font-mono">
          <span>Last 10 s history (0 – {maxRange.toFixed(1)} m)</span>
          <span>SIM</span>
        </div>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[68px] w-full rounded border border-[#1f2737] bg-[#0e121a]"
          role="img"
          aria-label="Simulated ultrasonic distance history sparkline"
        >
          <line
            x1={padX}
            y1={height / 2}
            x2={width - padX}
            y2={height / 2}
            stroke="#1e2738"
            strokeDasharray="3 3"
          />
          {points.length >= 2 ? (
            <polyline
              fill="none"
              stroke="#3b82f6"
              strokeWidth="1.75"
              points={points.join(' ')}
            />
          ) : (
            <text
              x={width / 2}
              y={height / 2 + 4}
              textAnchor="middle"
              fill="#64748b"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Drive or run simulation to plot readings
            </text>
          )}
        </svg>
      </div>
    </div>
  );
};

export const BottomPanel: React.FC<BottomPanelProps> = ({
  controller,
  collapsed,
  onToggleCollapse,
}) => {
  const ui = usePlaygroundUI(controller);
  const [tab, setTab] = useState<BottomTab>('console');

  const tabs: Array<{ id: BottomTab; label: string; count?: number }> = [
    { id: 'console', label: 'Console', count: ui.logs.length },
    { id: 'sensor', label: 'Sensor Readings' },
    { id: 'events', label: 'Events / Collisions', count: ui.collisionEvents.length },
  ];

  return (
    <div className="flex h-full flex-col border-t border-[#232b3b] bg-[#121620] text-xs">
      {/* Tab Header Bar */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#1f2636] px-2 select-none">
        <div className="flex items-center gap-1" role="tablist" aria-label="Bottom panel views">
          {tabs.map((t) => {
            const active = tab === t.id && !collapsed;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(t.id);
                  if (collapsed) onToggleCollapse();
                }}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1d2536] text-white'
                    : 'text-[#8d9cb5] hover:text-[#d6deeb]'
                }`}
              >
                <span>{t.label}</span>
                {t.count !== undefined && t.count > 0 && (
                  <span className="font-mono text-[10px] text-[#7c8ba3]">({t.count})</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {tab === 'console' && !collapsed && ui.logs.length > 0 && (
            <button
              type="button"
              onClick={() => controller.clearLogs()}
              aria-label="Clear console logs"
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-[#7c8ba3] hover:bg-[#1a202e] hover:text-white"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand bottom panel' : 'Collapse bottom panel'}
            className="inline-flex h-7 w-7 items-center justify-center rounded text-[#8d9cb5] hover:bg-[#1a202e] hover:text-white"
          >
            {collapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Tab Body */}
      {!collapsed && (
        <div className="flex-1 min-h-0 overflow-hidden">
          {tab === 'console' && (
            <div className="h-full overflow-y-auto px-3 py-2 font-mono text-[11px] space-y-1">
              {ui.logs.length === 0 ? (
                <div className="text-[#64748b] py-2">No console entries yet.</div>
              ) : (
                ui.logs.map((entry) => (
                  <div key={entry.id} className="flex items-baseline gap-2.5 leading-snug">
                    <span className="shrink-0 text-[#64748b] tabular-nums">
                      [{entry.simTime.toFixed(2)}s]
                    </span>
                    <span
                      className={
                        entry.level === 'error'
                          ? 'text-red-400'
                          : entry.level === 'warn'
                            ? 'text-amber-300'
                            : 'text-[#cbd5e1]'
                      }
                    >
                      {entry.message}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'sensor' && <SensorSparklinePanel controller={controller} />}

          {tab === 'events' && (
            <div className="h-full overflow-y-auto px-3 py-2 font-mono text-[11px] space-y-1">
              {ui.collisionEvents.length === 0 ? (
                <div className="text-[#64748b] py-2">No collisions recorded in this run.</div>
              ) : (
                ui.collisionEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="flex items-center gap-2 rounded border border-red-500/20 bg-red-500/5 px-2.5 py-1 text-red-300"
                  >
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                    <span className="tabular-nums text-[#94a3b8]">[{evt.simTime.toFixed(2)}s]</span>
                    <span>
                      Collision #{evt.collisionCount} with <strong>{evt.objectId}</strong> (tick{' '}
                      {evt.tick})
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
