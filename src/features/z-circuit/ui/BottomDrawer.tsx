import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Cpu,
  Info,
  Terminal,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  CircuitGraph,
  CircuitPatch,
  CircuitProject,
  DiagnosticResult,
  SimulationState,
} from '../core/types';
import { getComponentDef } from '../core/registry';

export type BottomTab = 'diagnostics' | 'code' | 'serial' | 'schematic';

interface BottomDrawerProps {
  isEditMode: boolean;
  open: boolean;
  activeTab: BottomTab;
  onToggleOpen: () => void;
  onTabChange: (tab: BottomTab) => void;
  project: CircuitProject;
  graph: CircuitGraph;
  diagnostics: DiagnosticResult[];
  simulation: SimulationState;
  onCodeChange: (source: string) => void;
  onSelectDiagnostic: (diag: DiagnosticResult) => void;
  onApplyFix: (patch: CircuitPatch, label: string) => void;
  onAskZoroDiagnostic: (diag: DiagnosticResult) => void;
  onClearSerial: () => void;
}

export const BottomDrawer: React.FC<BottomDrawerProps> = ({
  isEditMode,
  open,
  activeTab,
  onToggleOpen,
  onTabChange,
  project,
  graph,
  diagnostics,
  simulation,
  onCodeChange,
  onSelectDiagnostic,
  onApplyFix,
  onAskZoroDiagnostic,
  onClearSerial,
}) => {
  const errCount = diagnostics.filter((d) => d.severity === 'error').length;
  const warnCount = diagnostics.filter((d) => d.severity === 'warning').length;

  return (
    <section
      aria-label="Diagnostics, Code, Serial Monitor, and Schematic Drawer"
      className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-col shrink-0"
    >
      {/* Drawer Header Bar */}
      <div className="h-9 px-3 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              onTabChange('diagnostics');
              if (!open) onToggleOpen();
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'diagnostics' && open
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {errCount > 0 ? (
              <XCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
            ) : warnCount > 0 ? (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            )}
            <span>Diagnostics</span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {diagnostics.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onTabChange('code');
              if (!open) onToggleOpen();
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'code' && open
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Arduino Code</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onTabChange('serial');
              if (!open) onToggleOpen();
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'serial' && open
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Serial Monitor</span>
            {simulation.serial.length > 0 && (
              <span className="font-mono text-[11px] text-sky-600 dark:text-sky-400 tabular-nums">
                {simulation.serial.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onTabChange('schematic');
              if (!open) onToggleOpen();
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'schematic' && open
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Derived Schematic</span>
          </button>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden md:inline text-[11px] text-slate-500 dark:text-slate-400">
            Simulation is a learning tool — verify ratings before physical builds
          </span>
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={open ? 'Collapse bottom panel' : 'Expand bottom panel'}
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-pointer"
          >
            {open ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Drawer Content */}
      {open && (
        <div className="h-52 overflow-y-auto">
          {/* 1. Deterministic Diagnostics Tab */}
          {activeTab === 'diagnostics' && (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {diagnostics.length === 0 ? (
                <div className="p-5 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      No electrical rule violations detected
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Graph hash <span className="font-mono">{graph.hash}</span> verified across {graph.nets.length} nets.
                    </p>
                  </div>
                </div>
              ) : (
                diagnostics.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => onSelectDiagnostic(d)}
                    className="px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 text-xs">
                        {d.severity === 'error' ? (
                          <XCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                        ) : d.severity === 'warning' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        ) : (
                          <Info className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                        )}
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {d.title}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {d.ruleId} · {d.certainty}
                        </span>
                        {d.safetyWarning && (
                          <span className="text-[11px] font-medium text-red-600 dark:text-red-400">
                            · Hardware risk
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 pl-5">
                        {d.explanation}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-5">
                        Fix: {d.recommendation}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pl-5 sm:pl-0 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAskZoroDiagnostic(d);
                        }}
                        className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500 dark:hover:border-sky-400 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Ask Zoro
                      </button>
                      {d.fix && (
                        <button
                          type="button"
                          disabled={!isEditMode}
                          title={isEditMode ? d.fix.summary : 'Unlock EDIT in top bar to apply fixes'}
                          onClick={(e) => {
                            e.stopPropagation();
                            onApplyFix(d.fix!.patch, d.fix!.summary);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Wrench className="w-3 h-3" />
                          Apply Fix
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 2. Arduino Code Editor Tab */}
          {activeTab === 'code' && (
            <div className="h-full flex flex-col">
              <textarea
                aria-label="Arduino C++ Sketch Editor"
                spellCheck={false}
                readOnly={!isEditMode}
                value={project.code.source}
                onChange={(e) => {
                  if (isEditMode) onCodeChange(e.target.value);
                }}
                className="flex-1 w-full p-3.5 font-mono text-xs leading-relaxed bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none resize-none read-only:opacity-80"
              />
            </div>
          )}

          {/* 3. Serial Monitor Tab */}
          {activeTab === 'serial' && (
            <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950">
              <div className="px-3.5 py-1.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span className="font-mono">Baud: 9600 · Sim time: {simulation.tSim.toFixed(2)}s</span>
                <button
                  type="button"
                  onClick={onClearSerial}
                  className="text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Clear output
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-1">
                {simulation.serial.length === 0 ? (
                  <p className="text-slate-400">
                    Start Simulation to stream Serial.println() messages from your sketch.
                  </p>
                ) : (
                  simulation.serial.map((entry) => (
                    <div key={entry.id} className="flex items-baseline gap-3 text-slate-800 dark:text-slate-200">
                      <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                        [{entry.t.toFixed(2)}s]
                      </span>
                      <span>{entry.text}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 4. Derived Schematic Netlist View (read-only derived from CircuitGraph) */}
          {activeTab === 'schematic' && (
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  Derived Electrical Nets ({graph.nets.filter((n) => n.terminals.some((t) => t.kind === 'pin')).length})
                </h4>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
                  {graph.nets
                    .filter((n) => n.terminals.some((t) => t.kind === 'pin'))
                    .map((net) => {
                      const liveV = simulation.netVoltages[net.id];
                      const pinMembers = net.terminals
                        .filter((t): t is { kind: 'pin'; componentId: string; pinId: string } => t.kind === 'pin')
                        .map((t) => {
                          const c = project.components.find((x) => x.id === t.componentId);
                          return `${c?.label ?? t.componentId}.${t.pinId}`;
                        });
                      return (
                        <div key={net.id} className="px-3 py-1.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {net.label}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400 ml-2 font-mono text-[11px]">
                              {pinMembers.join(' ↔ ')}
                            </span>
                          </div>
                          {liveV && (
                            <span className="font-mono text-sky-700 dark:text-sky-400 tabular-nums shrink-0">
                              {liveV.v.toFixed(2)} V
                            </span>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  Bill of Materials ({project.components.length})
                </h4>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
                  {project.components.map((comp) => {
                    const def = getComponentDef(comp.definitionId);
                    return (
                      <div key={comp.id} className="px-3 py-1.5 flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {comp.label}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 truncate">
                          {def?.displayName}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                          {comp.properties.resistance
                            ? `${comp.properties.resistance} Ω`
                            : comp.properties.color
                            ? String(comp.properties.color)
                            : comp.properties.voltage
                            ? `${comp.properties.voltage} V`
                            : def?.fidelityLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
