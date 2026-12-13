import {
  AIContext,
  CircuitGraph,
  CircuitPatch,
  CircuitProject,
  DiagnosticResult,
  FirmwareFacts,
  SimulationState,
} from './types';
import { getComponentDef } from './registry';
import { generateBreadboard } from './breadboard';
import { recomputeAttachments } from './graph';

/**
 * Builds the live structured AIContext digest automatically from the current
 * CircuitProject, derived CircuitGraph, deterministic Diagnostics, and SimulationState.
 * Never relies on screenshots or stale user snapshots.
 */
export function buildAIContext(
  project: CircuitProject,
  graph: CircuitGraph,
  diagnostics: DiagnosticResult[],
  simulation: SimulationState,
  firmwareFacts: FirmwareFacts,
  selection: { componentId?: string; wireId?: string; netId?: string },
  hintLevels: Record<string, 1 | 2 | 3 | 4>
): AIContext {
  const compMap = new Map(project.components.map((c) => [c.id, c]));

  const inventory = project.components.map((comp) => {
    const def = getComponentDef(comp.definitionId);
    return {
      id: comp.id,
      label: comp.label,
      type: comp.definitionId,
      displayName: def?.displayName ?? comp.definitionId,
      fidelity: def?.fidelityLabel ?? 'Wiring only',
      properties: comp.properties,
      pinNets: graph.componentPins[comp.id] ?? {},
    };
  });

  const nets = graph.nets
    .filter((n) => n.terminals.some((t) => t.kind === 'pin'))
    .map((n) => ({
      id: n.id,
      label: n.label,
      role: n.role,
      nominalV: n.nominalV,
      members: n.terminals
        .map((t) => {
          if (t.kind === 'pin') {
            const c = compMap.get(t.componentId);
            return `${c?.label ?? t.componentId}.${t.pinId}`;
          }
          return t.holeId;
        })
        .slice(0, 14),
    }));

  return {
    circuitId: project.id,
    projectName: project.name,
    revision: graph.hash,
    inventory,
    nets,
    diagnostics,
    simulation: {
      status: simulation.status,
      tSim: simulation.tSim,
      measuredVoltages: simulation.netVoltages,
      measuredCurrents: simulation.branchCurrents,
    },
    code: {
      source: project.code.source.slice(0, 2200),
      facts: firmwareFacts,
    },
    task: project.metadata.task,
    selection,
    hintLevels,
  };
}

/**
 * Applies a deterministic CircuitPatch cleanly to produce a new CircuitProject,
 * recomputing breadboard pin attachments so connectivity stays exact.
 * Executed only when the student explicitly clicks Apply (undoable via editor history).
 */
export function applyCircuitPatch(project: CircuitProject, patch: CircuitPatch): CircuitProject {
  let components = [...project.components];
  let wires = [...project.wires];

  for (const op of patch.ops) {
    switch (op.op) {
      case 'addComponent':
        components.push(op.instance);
        break;
      case 'removeComponent':
        components = components.filter((c) => c.id !== op.id);
        wires = wires.filter(
          (w) =>
            !(w.a.kind === 'pin' && w.a.componentId === op.id) &&
            !(w.b.kind === 'pin' && w.b.componentId === op.id)
        );
        break;
      case 'moveComponent':
        components = components.map((c) =>
          c.id === op.id ? { ...c, placement: { ...op.to } } : c
        );
        break;
      case 'setProperty':
        components = components.map((c) =>
          c.id === op.id
            ? { ...c, properties: { ...c.properties, [op.key]: op.value } }
            : c
        );
        break;
      case 'addWire':
        wires.push(op.wire);
        break;
      case 'removeWire':
        wires = wires.filter((w) => w.id !== op.id);
        break;
    }
  }

  const boards = project.breadboards.map(generateBreadboard);
  const attachments = recomputeAttachments(components, boards);

  return {
    ...project,
    updatedAt: new Date().toISOString(),
    components,
    wires,
    attachments,
  };
}
