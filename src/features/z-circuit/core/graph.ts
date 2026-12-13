import {
  CircuitGraph,
  CircuitProject,
  ComponentInstance,
  Net,
  NetRole,
  PinAttachment,
  Terminal,
} from './types';
import {
  findNearestHole,
  generateBreadboard,
  GeneratedBreadboard,
  holeWorldPosition,
} from './breadboard';
import { getComponentDef } from './registry';

export function terminalKey(t: Terminal): string {
  if (t.kind === 'pin') return `pin:${t.componentId}:${t.pinId}`;
  return `hole:${t.breadboardId}:${t.holeId}`;
}

export function parseTerminalKey(key: string): Terminal {
  if (key.startsWith('pin:')) {
    const [, componentId, pinId] = key.split(':');
    return { kind: 'pin', componentId, pinId };
  }
  const rest = key.slice('hole:'.length);
  const idx = rest.indexOf(':');
  const breadboardId = rest.slice(0, idx);
  const holeId = rest.slice(idx + 1);
  return { kind: 'hole', breadboardId, holeId };
}

class UnionFind {
  private parent = new Map<string, string>();

  add(x: string) {
    if (!this.parent.has(x)) this.parent.set(x, x);
  }

  find(x: string): string {
    this.add(x);
    let root = x;
    while (this.parent.get(root) !== root) {
      root = this.parent.get(root)!;
    }
    let curr = x;
    while (curr !== root) {
      const next = this.parent.get(curr)!;
      this.parent.set(curr, root);
      curr = next;
    }
    return root;
  }

  union(a: string, b: string) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return;
    // Deterministic lexicographical root so net IDs remain stable
    if (ra < rb) this.parent.set(rb, ra);
    else this.parent.set(ra, rb);
  }
}

export function rotateLocalPoint(
  x: number,
  y: number,
  w: number,
  h: number,
  rotation: 0 | 90 | 180 | 270
): { x: number; y: number } {
  const cx = w / 2;
  const cy = h / 2;
  const dx = x - cx;
  const dy = y - cy;
  switch (rotation) {
    case 90:
      return { x: cx - dy, y: cy + dx };
    case 180:
      return { x: cx - dx, y: cy - dy };
    case 270:
      return { x: cx + dy, y: cy - dx };
    default:
      return { x, y };
  }
}

export function getPinWorldPosition(
  comp: ComponentInstance,
  pinId: string
): { x: number; y: number } | null {
  const def = getComponentDef(comp.definitionId);
  if (!def) return null;
  const pin = def.pins.find((p) => p.id === pinId);
  if (!pin) return null;
  const local = rotateLocalPoint(
    pin.position.x,
    pin.position.y,
    def.size.w,
    def.size.h,
    comp.placement.rotation
  );
  return {
    x: comp.placement.x + local.x,
    y: comp.placement.y + local.y,
  };
}

export function getTerminalWorldPosition(
  project: CircuitProject,
  boards: GeneratedBreadboard[],
  terminal: Terminal
): { x: number; y: number } | null {
  if (terminal.kind === 'pin') {
    const comp = project.components.find((c) => c.id === terminal.componentId);
    if (!comp) return null;
    return getPinWorldPosition(comp, terminal.pinId);
  }
  const board = boards.find((b) => b.placement.id === terminal.breadboardId);
  if (!board) return null;
  const hole = board.holeMap[terminal.holeId];
  if (!hole) return null;
  return holeWorldPosition(board, hole);
}

/**
 * Re-derives pin-to-hole breadboard attachments from final component positions.
 * Enforces one lead per hole deterministically.
 */
export function recomputeAttachments(
  components: ComponentInstance[],
  boards: GeneratedBreadboard[]
): PinAttachment[] {
  const attachments: PinAttachment[] = [];
  const occupied = new Set<string>();

  for (const comp of components) {
    const def = getComponentDef(comp.definitionId);
    if (!def || !def.snapsToBreadboard) continue;

    for (const pin of def.pins) {
      const pos = getPinWorldPosition(comp, pin.id);
      if (!pos) continue;
      const hit = findNearestHole(boards, pos.x, pos.y);
      if (hit && !occupied.has(hit.hole.holeId)) {
        occupied.add(hit.hole.holeId);
        attachments.push({
          componentId: comp.id,
          pinId: pin.id,
          breadboardId: hit.board.placement.id,
          holeId: hit.hole.holeId,
        });
      }
    }
  }

  return attachments;
}

function stableHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * Pure deterministic circuit graph derivation using Union-Find.
 * Merges:
 * 1. Breadboard internal strips & rails
 * 2. Pin <-> breadboard hole attachments
 * 3. Wires (a <-> b)
 * 4. Closed internal switches (pushbutton sides always paired + closed when pressed; slide switch active throw; Uno GND pins internally joined)
 */
export function deriveCircuitGraph(
  project: CircuitProject,
  runtimeOverrides?: { pressedButtons?: Record<string, boolean> }
): CircuitGraph {
  const uf = new UnionFind();
  const boards = project.breadboards.map(generateBreadboard);

  // 1. Add all breadboard holes and join them to their strip/rail node
  for (const board of boards) {
    for (const hole of board.holes) {
      const hKey = terminalKey({ kind: 'hole', breadboardId: board.placement.id, holeId: hole.holeId });
      uf.add(hKey);
      uf.union(hKey, `node:${hole.nodeId}`);
    }
  }

  // 2. Add all component pins & internal shorts
  for (const comp of project.components) {
    const def = getComponentDef(comp.definitionId);
    if (!def) continue;
    for (const pin of def.pins) {
      uf.add(terminalKey({ kind: 'pin', componentId: comp.id, pinId: pin.id }));
    }

    // Arduino Uno internal GND pins are connected together on the PCB
    if (comp.definitionId === 'arduino-uno') {
      const g1 = terminalKey({ kind: 'pin', componentId: comp.id, pinId: 'GND1' });
      const g2 = terminalKey({ kind: 'pin', componentId: comp.id, pinId: 'GND2' });
      const gt = terminalKey({ kind: 'pin', componentId: comp.id, pinId: 'GND_TOP' });
      uf.union(g1, g2);
      uf.union(g1, gt);
    }

    // Tactile pushbutton: side A (t1a-t1b) always shorted, side B (t2a-t2b) always shorted;
    // when pressed, side A shorts to side B
    if (comp.definitionId === 'pushbutton') {
      const t1a = terminalKey({ kind: 'pin', componentId: comp.id, pinId: 't1a' });
      const t1b = terminalKey({ kind: 'pin', componentId: comp.id, pinId: 't1b' });
      const t2a = terminalKey({ kind: 'pin', componentId: comp.id, pinId: 't2a' });
      const t2b = terminalKey({ kind: 'pin', componentId: comp.id, pinId: 't2b' });
      uf.union(t1a, t1b);
      uf.union(t2a, t2b);
      const isPressed =
        runtimeOverrides?.pressedButtons?.[comp.id] ?? Boolean(comp.properties.pressed);
      if (isPressed) {
        uf.union(t1a, t2a);
      }
    }

    // Slide switch: common connects to t1 (left) or t2 (right)
    if (comp.definitionId === 'slide-switch') {
      const com = terminalKey({ kind: 'pin', componentId: comp.id, pinId: 'common' });
      const target = comp.properties.position === 'right' ? 't2' : 't1';
      uf.union(com, terminalKey({ kind: 'pin', componentId: comp.id, pinId: target }));
    }
  }

  // 3. Pin <-> breadboard hole attachments
  for (const att of project.attachments) {
    const pKey = terminalKey({ kind: 'pin', componentId: att.componentId, pinId: att.pinId });
    const hKey = terminalKey({ kind: 'hole', breadboardId: att.breadboardId, holeId: att.holeId });
    uf.union(pKey, hKey);
  }

  // 4. Wires
  for (const wire of project.wires) {
    uf.union(terminalKey(wire.a), terminalKey(wire.b));
  }

  // Group real terminals (exclude synthetic node:* keys)
  const groups = new Map<string, string[]>();
  const allRealKeys = new Set<string>();

  for (const comp of project.components) {
    const def = getComponentDef(comp.definitionId);
    if (!def) continue;
    for (const pin of def.pins) {
      allRealKeys.add(terminalKey({ kind: 'pin', componentId: comp.id, pinId: pin.id }));
    }
  }
  for (const wire of project.wires) {
    allRealKeys.add(terminalKey(wire.a));
    allRealKeys.add(terminalKey(wire.b));
  }
  for (const att of project.attachments) {
    allRealKeys.add(terminalKey({ kind: 'hole', breadboardId: att.breadboardId, holeId: att.holeId }));
  }

  // Also include every hole on any breadboard strip that has at least one pin or wire attached
  const activeRoots = new Set<string>();
  for (const key of allRealKeys) {
    activeRoots.add(uf.find(key));
  }

  for (const key of allRealKeys) {
    const root = uf.find(key);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root)!.push(key);
  }

  const nets: Net[] = [];
  const netOfTerminal: Record<string, string> = {};
  const componentPins: Record<string, Record<string, string>> = {};

  // Build stable nets sorted by minimal terminal key
  const sortedGroups = Array.from(groups.values())
    .map((keys) => keys.sort())
    .sort((a, b) => a[0].localeCompare(b[0]));

  const compMap = Object.fromEntries(project.components.map((c) => [c.id, c]));

  let signalCounter = 1;

  for (const keys of sortedGroups) {
    const terminals = keys.map(parseTerminalKey);
    const id = `net_${stableHash(keys[0]).slice(0, 6)}`;

    let role: NetRole = 'unknown';
    let nominalV: number | undefined;
    const evidence: string[] = [];

    // Infer net role from power/ground/analog/digital sources on this net
    for (const t of terminals) {
      if (t.kind !== 'pin') continue;
      const comp = compMap[t.componentId];
      if (!comp) continue;
      const def = getComponentDef(comp.definitionId);
      const pin = def?.pins.find((p) => p.id === t.pinId);
      if (!def || !pin) continue;

      if (pin.type === 'ground') {
        // Only treat power sources / MCU GND as defining ground reference
        if (def.category === 'boards' || def.category === 'power') {
          role = 'gnd';
          nominalV = 0;
          evidence.push(`${comp.label}.${pin.name}`);
        }
      } else if (pin.type === 'power' && (def.category === 'boards' || def.category === 'power')) {
        const v =
          def.category === 'power' && typeof comp.properties.voltage === 'number'
            ? comp.properties.voltage
            : pin.electrical?.nominalV;
        if (v !== undefined) {
          if (role !== 'gnd') {
            role = 'supply';
            nominalV = v;
          }
          evidence.push(`${comp.label}.${pin.name} (${v}V)`);
        }
      } else if (pin.type === 'analog' && def.category === 'boards' && role === 'unknown') {
        role = 'analog';
        evidence.push(`${comp.label}.${pin.name}`);
      } else if (pin.type === 'io' && def.category === 'boards' && role === 'unknown') {
        role = 'signal';
        evidence.push(`${comp.label}.${pin.name}`);
      }
    }

    let label = `Net ${signalCounter++}`;
    if (role === 'gnd') label = 'GND (0V)';
    else if (role === 'supply' && nominalV !== undefined) label = `${nominalV}V Supply`;
    else if (evidence.length > 0) label = evidence[0];

    nets.push({ id, label, terminals, role, nominalV, evidence });

    for (const k of keys) {
      netOfTerminal[k] = id;
    }
    for (const t of terminals) {
      if (t.kind === 'pin') {
        if (!componentPins[t.componentId]) componentPins[t.componentId] = {};
        componentPins[t.componentId][t.pinId] = id;
      }
    }
  }

  // Also map all breadboard holes whose strip root belongs to an active net
  const rootToNetId = new Map<string, string>();
  for (const net of nets) {
    if (net.terminals.length > 0) {
      rootToNetId.set(uf.find(terminalKey(net.terminals[0])), net.id);
    }
  }
  for (const board of boards) {
    for (const hole of board.holes) {
      const hKey = terminalKey({ kind: 'hole', breadboardId: board.placement.id, holeId: hole.holeId });
      const r = uf.find(hKey);
      const existingNet = rootToNetId.get(r);
      if (existingNet) {
        netOfTerminal[hKey] = existingNet;
      }
    }
  }

  // Deterministic structural hash of the electrical topology + component values
  const hashPayload = JSON.stringify({
    nets: nets.map((n) => ({ id: n.id, role: n.role, v: n.nominalV, t: n.terminals.map(terminalKey) })),
    props: project.components
      .map((c) => ({ id: c.id, def: c.definitionId, p: c.properties }))
      .sort((a, b) => a.id.localeCompare(b.id)),
  });

  return {
    hash: stableHash(hashPayload),
    nets,
    netOfTerminal,
    componentPins,
  };
}

export function getConnectedHoleIdsForNet(
  boards: GeneratedBreadboard[],
  graph: CircuitGraph,
  netId: string
): Set<string> {
  const result = new Set<string>();
  for (const board of boards) {
    for (const hole of board.holes) {
      const hKey = terminalKey({ kind: 'hole', breadboardId: board.placement.id, holeId: hole.holeId });
      if (graph.netOfTerminal[hKey] === netId) {
        result.add(hole.holeId);
      }
    }
  }
  return result;
}
