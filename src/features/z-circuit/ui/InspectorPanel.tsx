import React from 'react';
import { RotateCw, Trash2, Sparkles } from 'lucide-react';
import {
  CircuitGraph,
  ComponentInstance,
  SimulationState,
  WireConnection,
} from '../core/types';
import { getComponentDef } from '../core/registry';
import { WIRE_COLORS } from './CircuitCanvas';

interface InspectorPanelProps {
  isEditMode: boolean;
  selectedComponent?: ComponentInstance;
  selectedWire?: WireConnection;
  graph: CircuitGraph;
  simulation: SimulationState;
  onUpdateProperty: (compId: string, key: string, value: string | number | boolean) => void;
  onRenameComponent: (compId: string, label: string) => void;
  onRotateComponent: (compId: string) => void;
  onDeleteComponent: (compId: string) => void;
  onUpdateWireColor: (wireId: string, color: string) => void;
  onDeleteWire: (wireId: string) => void;
  onAskZoroAboutPart: (compId: string) => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  isEditMode,
  selectedComponent,
  selectedWire,
  graph,
  simulation,
  onUpdateProperty,
  onRenameComponent,
  onRotateComponent,
  onDeleteComponent,
  onUpdateWireColor,
  onDeleteWire,
  onAskZoroAboutPart,
}) => {
  if (selectedWire) {
    return (
      <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Jumper Wire
            </h3>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {selectedWire.id}
            </p>
          </div>
          <button
            type="button"
            disabled={!isEditMode}
            onClick={() => onDeleteWire(selectedWire.id)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Wire Insulation Color
          </label>
          <div className="flex flex-wrap gap-1.5">
            {WIRE_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                disabled={!isEditMode}
                title={isEditMode ? c.name : 'Unlock EDIT to recolor wire'}
                onClick={() => onUpdateWireColor(selectedWire.id, c.hex)}
                className={`w-6 h-6 rounded-full border-2 transition-transform disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${
                  selectedWire.color === c.hex
                    ? 'border-sky-500 scale-110'
                    : 'border-white dark:border-slate-800 hover:scale-105'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!selectedComponent) {
    return (
      <div className="px-3.5 py-3 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
        Select a component or wire on the workbench to inspect properties, edit values, or inspect live pin voltages.
      </div>
    );
  }

  const def = getComponentDef(selectedComponent.definitionId);
  if (!def) return null;

  const pinNets = graph.componentPins[selectedComponent.id] ?? {};
  const visual = simulation.componentVisuals[selectedComponent.id] ?? {};
  const currentReading = simulation.branchCurrents[selectedComponent.id];

  return (
    <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 space-y-3 max-h-[44vh] overflow-y-auto">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
            {def.displayName}
          </h3>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {def.fidelityLabel}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={!isEditMode}
            onClick={() => onRotateComponent(selectedComponent.id)}
            title={isEditMode ? 'Rotate 90° (R)' : 'Unlock EDIT to rotate'}
            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!isEditMode}
            onClick={() => onDeleteComponent(selectedComponent.id)}
            title={isEditMode ? 'Delete component (Del)' : 'Unlock EDIT to delete'}
            className="p-1.5 rounded-md text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Label + Ask Zoro button */}
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
            Designator
          </label>
          <input
            type="text"
            disabled={!isEditMode}
            value={selectedComponent.label}
            onChange={(e) => onRenameComponent(selectedComponent.id, e.target.value)}
            maxLength={12}
            className="w-full px-2 py-1 text-xs font-mono rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500 disabled:opacity-60 disabled:cursor-not-allowed"
          />
        </div>
        <div className="pt-4">
          <button
            type="button"
            onClick={() => onAskZoroAboutPart(selectedComponent.id)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-sky-500 dark:hover:border-sky-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            Explain part
          </button>
        </div>
      </div>

      {/* Editable Properties */}
      {def.properties.length > 0 && (
        <div className="space-y-2.5 pt-1">
          {def.properties.map((prop) => {
            const val = selectedComponent.properties[prop.key] ?? def.defaults[prop.key];
            return (
              <div key={prop.key} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <label className="font-medium text-slate-700 dark:text-slate-300">
                    {prop.label}
                  </label>
                  {prop.kind === 'range' && (
                    <span className="font-mono text-sky-700 dark:text-sky-400 tabular-nums font-semibold">
                      {String(val)} {prop.unit ?? ''}
                    </span>
                  )}
                </div>

                {prop.kind === 'select' && (
                  <select
                    disabled={!isEditMode}
                    value={String(val)}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const num = Number(raw);
                      onUpdateProperty(
                        selectedComponent.id,
                        prop.key,
                        !Number.isNaN(num) && raw.trim() !== '' ? num : raw
                      );
                    }}
                    className="w-full px-2 py-1.5 text-xs rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {prop.options?.map((o) => (
                      <option key={String(o.value)} value={String(o.value)}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                )}

                {prop.kind === 'range' && (
                  <input
                    type="range"
                    disabled={!isEditMode && simulation.status !== 'running'}
                    min={prop.min}
                    max={prop.max}
                    step={prop.step ?? 1}
                    value={Number(val)}
                    onChange={(e) =>
                      onUpdateProperty(selectedComponent.id, prop.key, Number(e.target.value))
                    }
                    className="w-full accent-sky-600 dark:accent-sky-400 disabled:opacity-50 cursor-pointer"
                  />
                )}

                {prop.kind === 'number' && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      disabled={!isEditMode}
                      min={prop.min}
                      max={prop.max}
                      step={prop.step ?? 1}
                      value={Number(val)}
                      onChange={(e) =>
                        onUpdateProperty(selectedComponent.id, prop.key, Number(e.target.value))
                      }
                      className="w-full px-2 py-1 text-xs font-mono rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500 disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                    {prop.unit && (
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {prop.unit}
                      </span>
                    )}
                  </div>
                )}

                {prop.kind === 'boolean' && (
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={!isEditMode && simulation.status !== 'running'}
                      checked={Boolean(val)}
                      onChange={(e) =>
                        onUpdateProperty(selectedComponent.id, prop.key, e.target.checked)
                      }
                      className="rounded border-slate-300 dark:border-slate-700 accent-sky-600 disabled:opacity-50 cursor-pointer"
                    />
                    <span>{Boolean(val) ? 'Active' : 'Inactive'}</span>
                  </label>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Live Measured Telemetry (when running) */}
      {simulation.status === 'running' && (currentReading || visual.currentMa !== undefined || visual.echoUs !== undefined) && (
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono space-y-1 text-slate-700 dark:text-slate-300">
          {visual.currentMa !== undefined && (
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">LED Current</span>
              <span className={visual.overcurrent ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-emerald-600 dark:text-emerald-400 font-semibold'}>
                {String(visual.currentMa)} mA {visual.overcurrent ? '(OVERLOAD)' : ''}
              </span>
            </div>
          )}
          {visual.echoUs !== undefined && (
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Echo Pulse</span>
              <span>{String(visual.echoUs)} µs</span>
            </div>
          )}
        </div>
      )}

      {/* Pin-to-Net Connection Summary (compact, tabular) */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
        <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Pins ({def.pins.length})
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800/70 text-[11px] max-h-28 overflow-y-auto">
          {def.pins.slice(0, 8).map((pin) => {
            const netId = pinNets[pin.id];
            const net = graph.nets.find((n) => n.id === netId);
            const liveV = netId ? simulation.netVoltages[netId] : undefined;
            return (
              <div key={pin.id} className="py-1 flex items-center justify-between gap-2">
                <span className="font-mono text-slate-800 dark:text-slate-200 truncate">
                  {pin.name}
                </span>
                <span className="font-mono text-slate-500 dark:text-slate-400 truncate text-right">
                  {liveV ? `${liveV.v.toFixed(2)}V · ` : ''}
                  {net ? net.label : 'Open'}
                </span>
              </div>
            );
          })}
          {def.pins.length > 8 && (
            <div className="py-1 text-[10px] text-slate-400">
              +{def.pins.length - 8} more pins (hover on board to inspect)
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
