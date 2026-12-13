import React, { useMemo, useRef, useState } from 'react';
import {
  CircuitGraph,
  CircuitProject,
  ComponentInstance,
  HighlightSet,
  SimulationState,
  Terminal,
  WireConnection,
} from '../core/types';
import { generateBreadboard, holeWorldPosition, PITCH_PX } from '../core/breadboard';
import { getComponentDef } from '../core/registry';
import {
  getConnectedHoleIdsForNet,
  getTerminalWorldPosition,
  terminalKey,
} from '../core/graph';
import { ComponentArtwork } from './ComponentArtwork';

export const WIRE_COLORS = [
  { hex: '#ef4444', name: 'Red (+V)' },
  { hex: '#1e293b', name: 'Black (GND)' },
  { hex: '#10b981', name: 'Green' },
  { hex: '#3b82f6', name: 'Blue' },
  { hex: '#f59e0b', name: 'Amber' },
  { hex: '#8b5cf6', name: 'Violet' },
  { hex: '#06b6d4', name: 'Cyan' },
  { hex: '#f97316', name: 'Orange' },
];

interface CircuitCanvasProps {
  project: CircuitProject;
  graph: CircuitGraph;
  simulation: SimulationState;
  darkMode: boolean;
  isEditMode: boolean;
  showGrid: boolean;
  wireColor: string;
  selectedComponentId?: string;
  selectedWireId?: string;
  selectedNetId?: string;
  highlightSet: HighlightSet | null;
  zoom: number;
  pan: { x: number; y: number };
  onZoomChange: (zoom: number) => void;
  onPanChange: (pan: { x: number; y: number }) => void;
  onSelectComponent: (id?: string) => void;
  onSelectWire: (id?: string) => void;
  onSelectNet: (id?: string) => void;
  onMoveComponent: (id: string, x: number, y: number, commit: boolean) => void;
  onAddWire: (a: Terminal, b: Terminal) => void;
  onDropNewComponent: (defId: string, worldX: number, worldY: number) => void;
  onInteractiveToggle: (compId: string) => void;
}

function makeWirePath(a: { x: number; y: number }, b: { x: number; y: number }): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  const arch = Math.min(72, Math.max(18, dist * 0.22));
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2;
  // Gentle jumper arch curve
  const cx1 = a.x + dx * 0.25;
  const cy1 = a.y - arch * 0.45;
  const cx2 = b.x - dx * 0.25;
  const cy2 = b.y - arch * 0.45;
  if (Math.abs(dy) < 28 && dist < 140) {
    return `M ${a.x} ${a.y} Q ${midX} ${midY - arch * 0.65} ${b.x} ${b.y}`;
  }
  return `M ${a.x} ${a.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${b.x} ${b.y}`;
}

export const CircuitCanvas: React.FC<CircuitCanvasProps> = ({
  project,
  graph,
  simulation,
  darkMode,
  isEditMode,
  showGrid,
  wireColor,
  selectedComponentId,
  selectedWireId,
  selectedNetId,
  highlightSet,
  zoom,
  pan,
  onZoomChange,
  onPanChange,
  onSelectComponent,
  onSelectWire,
  onSelectNet,
  onMoveComponent,
  onAddWire,
  onDropNewComponent,
  onInteractiveToggle,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [wireStart, setWireStart] = useState<{ terminal: Terminal; pos: { x: number; y: number } } | null>(null);
  const [cursorWorld, setCursorWorld] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredHoleId, setHoveredHoleId] = useState<string | null>(null);

  // Cancel any armed wire if Edit mode is locked or Escape is pressed
  React.useEffect(() => {
    if (!isEditMode) {
      setWireStart(null);
    }
  }, [isEditMode]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWireStart(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const [hoveredPin, setHoveredPin] = useState<{
    comp: ComponentInstance;
    pinId: string;
    pinName: string;
    pinType: string;
    x: number;
    y: number;
  } | null>(null);

  const [dragState, setDragState] = useState<
    | { kind: 'pan'; startX: number; startY: number; origPanX: number; origPanY: number }
    | { kind: 'comp'; compId: string; offsetX: number; offsetY: number; moved: boolean }
    | null
  >(null);

  const boards = useMemo(
    () => project.breadboards.map(generateBreadboard),
    [project.breadboards]
  );

  // Convert client screen coordinates to SVG world coordinates
  const clientToWorld = (clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    };
  };

  // Compute highlighted holes from hovered hole, hovered pin, or selected/diagnostic net
  const highlightedHoles = useMemo(() => {
    const set = new Set<string>();

    // Highlight same breadboard strip when hovering any hole
    if (hoveredHoleId) {
      for (const board of boards) {
        const hole = board.holeMap[hoveredHoleId];
        if (hole) {
          for (const siblingId of board.nodeToHoles[hole.nodeId] ?? []) {
            set.add(siblingId);
          }
          const netId = graph.netOfTerminal[terminalKey({ kind: 'hole', breadboardId: board.placement.id, holeId: hole.holeId })];
          if (netId) {
            for (const hid of getConnectedHoleIdsForNet(boards, graph, netId)) {
              set.add(hid);
            }
          }
        }
      }
    }

    if (hoveredPin) {
      const netId = graph.componentPins[hoveredPin.comp.id]?.[hoveredPin.pinId];
      if (netId) {
        for (const hid of getConnectedHoleIdsForNet(boards, graph, netId)) {
          set.add(hid);
        }
      }
    }

    if (selectedNetId) {
      for (const hid of getConnectedHoleIdsForNet(boards, graph, selectedNetId)) {
        set.add(hid);
      }
    }

    if (highlightSet) {
      for (const item of highlightSet.items) {
        if (item.kind === 'net') {
          for (const hid of getConnectedHoleIdsForNet(boards, graph, item.id)) {
            set.add(hid);
          }
        }
      }
    }

    return set;
  }, [boards, graph, hoveredHoleId, hoveredPin, selectedNetId, highlightSet]);

  const highlightedCompIds = useMemo(() => {
    const map = new Map<string, 'error' | 'warn' | 'focus' | 'fix'>();
    if (highlightSet) {
      for (const item of highlightSet.items) {
        if (item.kind === 'component') map.set(item.id, item.style);
      }
    }
    return map;
  }, [highlightSet]);

  const highlightedWireIds = useMemo(() => {
    const map = new Map<string, 'error' | 'warn' | 'focus' | 'fix'>();
    if (highlightSet) {
      for (const item of highlightSet.items) {
        if (item.kind === 'wire') map.set(item.id, item.style);
      }
    }
    return map;
  }, [highlightSet]);

  const handleTerminalClick = (terminal: Terminal, worldPos: { x: number; y: number }, e: React.MouseEvent) => {
    e.stopPropagation();
    const netId = graph.netOfTerminal[terminalKey(terminal)];
    if (netId) onSelectNet(netId);

    if (!isEditMode) return;

    if (!wireStart) {
      setWireStart({ terminal, pos: worldPos });
      setCursorWorld(worldPos);
    } else {
      if (terminalKey(wireStart.terminal) !== terminalKey(terminal)) {
        onAddWire(wireStart.terminal, terminal);
      }
      setWireStart(null);
    }
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const delta = e.deltaY < 0 ? 1.1 : 0.91;
    const nextZoom = Math.min(2.2, Math.max(0.42, Number((zoom * delta).toFixed(3))));
    const worldX = (mouseX - pan.x) / zoom;
    const worldY = (mouseY - pan.y) / zoom;
    onZoomChange(nextZoom);
    onPanChange({
      x: mouseX - worldX * nextZoom,
      y: mouseY - worldY * nextZoom,
    });
  };

  const handlePointerDownCanvas = (e: React.MouseEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.button !== 1) return;
    if (wireStart) {
      setWireStart(null);
      return;
    }
    onSelectComponent(undefined);
    onSelectWire(undefined);
    onSelectNet(undefined);
    setDragState({
      kind: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    });
  };

  const handlePointerMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const world = clientToWorld(e.clientX, e.clientY);
    setCursorWorld(world);

    if (!dragState) return;
    if (dragState.kind === 'pan') {
      onPanChange({
        x: dragState.origPanX + (e.clientX - dragState.startX),
        y: dragState.origPanY + (e.clientY - dragState.startY),
      });
    } else if (dragState.kind === 'comp') {
      const nextX = Math.round((world.x - dragState.offsetX) / 2) * 2;
      const nextY = Math.round((world.y - dragState.offsetY) / 2) * 2;
      setDragState({ ...dragState, moved: true });
      onMoveComponent(dragState.compId, nextX, nextY, false);
    }
  };

  const handlePointerUp = (e: React.MouseEvent<SVGSVGElement>) => {
    if (dragState?.kind === 'comp' && dragState.moved) {
      const world = clientToWorld(e.clientX, e.clientY);
      const comp = project.components.find((c) => c.id === dragState.compId);
      const def = comp ? getComponentDef(comp.definitionId) : undefined;
      let finalX = Math.round((world.x - dragState.offsetX) / 2) * 2;
      let finalY = Math.round((world.y - dragState.offsetY) / 2) * 2;

      // Snap breadboard-compatible parts cleanly to nearest hole pitch
      if (comp && def?.snapsToBreadboard && def.pins.length > 0) {
        const firstPin = def.pins[0];
        const pinX = finalX + firstPin.position.x;
        const pinY = finalY + firstPin.position.y;
        let bestDist = PITCH_PX * 0.7;
        let snapDx = 0;
        let snapDy = 0;
        for (const board of boards) {
          for (const hole of board.holes) {
            const hp = holeWorldPosition(board, hole);
            const d = Math.hypot(hp.x - pinX, hp.y - pinY);
            if (d < bestDist) {
              bestDist = d;
              snapDx = hp.x - pinX;
              snapDy = hp.y - pinY;
            }
          }
        }
        finalX = Math.round(finalX + snapDx);
        finalY = Math.round(finalY + snapDy);
      }

      onMoveComponent(dragState.compId, finalX, finalY, true);
    }
    setDragState(null);
  };

  const handleDragOver = (e: React.DragEvent<SVGSVGElement>) => {
    if (!isEditMode) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent<SVGSVGElement>) => {
    if (!isEditMode) return;
    e.preventDefault();
    const defId = e.dataTransfer.getData('application/x-zrobo-part');
    if (!defId) return;
    const world = clientToWorld(e.clientX, e.clientY);
    onDropNewComponent(defId, world.x, world.y);
  };

  // Tooltip details for hovered pin
  const hoveredTooltip = useMemo(() => {
    if (!hoveredPin) return null;
    const netId = graph.componentPins[hoveredPin.comp.id]?.[hoveredPin.pinId];
    const net = graph.nets.find((n) => n.id === netId);
    const liveV = netId ? simulation.netVoltages[netId] : undefined;
    return {
      title: `${hoveredPin.comp.label} · ${hoveredPin.pinName}`,
      netLabel: net ? net.label : 'Unconnected',
      voltage: liveV ? `${liveV.v.toFixed(2)} V` : undefined,
      x: hoveredPin.x,
      y: hoveredPin.y,
    };
  }, [hoveredPin, graph, simulation.netVoltages]);

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${
        showGrid
          ? darkMode
            ? 'canvas-grid-dark'
            : 'canvas-grid-light'
          : darkMode
          ? 'bg-slate-950'
          : 'bg-slate-100'
      }`}
    >
      {/* Active wiring banner or Viewer mode indicator */}
      {wireStart ? (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-lg bg-slate-900/90 dark:bg-slate-100/95 text-white dark:text-slate-900 text-xs font-medium shadow-md flex items-center gap-3">
          <span>Click any breadboard hole or component pin to finish wire</span>
          <button
            type="button"
            onClick={() => setWireStart(null)}
            className="text-sky-300 dark:text-sky-700 hover:underline font-semibold cursor-pointer"
          >
            Cancel (Esc)
          </button>
        </div>
      ) : !isEditMode ? (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium shadow-sm">
          Viewer mode — circuit editing is locked. Click EDIT in the top bar to modify.
        </div>
      ) : null}

      <svg
        ref={svgRef}
        className={`w-full h-full ${
          dragState?.kind === 'pan'
            ? 'cursor-grabbing'
            : wireStart
            ? 'cursor-crosshair'
            : 'cursor-default'
        }`}
        onWheel={handleWheel}
        onMouseDown={handlePointerDownCanvas}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={() => setDragState(null)}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* 1. Breadboard Layer */}
          {boards.map((board) => {
            const { x, y } = board.placement.placement;
            return (
              <g key={board.placement.id} transform={`translate(${x}, ${y})`}>
                {/* Breadboard matte casing */}
                <rect
                  x="0"
                  y="0"
                  width={board.width}
                  height={board.height}
                  rx="10"
                  fill={darkMode ? '#e2e8f0' : '#ffffff'}
                  stroke={darkMode ? '#475569' : '#cbd5e1'}
                  strokeWidth="2"
                />
                {/* Top & bottom rail dividers */}
                <line x1="12" y1="56" x2={board.width - 12} y2="56" stroke="#cbd5e1" strokeWidth="1" />
                <line x1="12" y1="284" x2={board.width - 12} y2="284" stroke="#cbd5e1" strokeWidth="1" />

                {/* Power rail colored guide lines */}
                <line x1="22" y1="14" x2={board.width - 22} y2="14" stroke="#2563eb" strokeWidth="2" opacity="0.85" />
                <line x1="22" y1="51" x2={board.width - 22} y2="51" stroke="#dc2626" strokeWidth="2" opacity="0.85" />
                <line x1="22" y1="289" x2={board.width - 22} y2="289" stroke="#dc2626" strokeWidth="2" opacity="0.85" />
                <line x1="22" y1="326" x2={board.width - 22} y2="326" stroke="#2563eb" strokeWidth="2" opacity="0.85" />

                {/* Rail +/- signs */}
                <text x="11" y="27" fill="#2563eb" fontSize="11" fontWeight="700">-</text>
                <text x="10" y="45" fill="#dc2626" fontSize="11" fontWeight="700">+</text>
                <text x="10" y="301" fill="#dc2626" fontSize="11" fontWeight="700">+</text>
                <text x="11" y="319" fill="#2563eb" fontSize="11" fontWeight="700">-</text>

                {/* Center DIP trough */}
                <rect
                  x="16"
                  y="165"
                  width={board.width - 32}
                  height="20"
                  rx="3"
                  fill="#cbd5e1"
                  opacity="0.7"
                />

                {/* Row letters a..e and f..j */}
                {['a', 'b', 'c', 'd', 'e'].map((r, idx) => (
                  <React.Fragment key={r}>
                    <text x="10" y={79 + idx * PITCH_PX} fill="#64748b" fontSize="8" fontFamily="JetBrains Mono, monospace">
                      {r}
                    </text>
                    <text x={board.width - 14} y={79 + idx * PITCH_PX} fill="#64748b" fontSize="8" fontFamily="JetBrains Mono, monospace">
                      {r}
                    </text>
                  </React.Fragment>
                ))}
                {['f', 'g', 'h', 'i', 'j'].map((r, idx) => (
                  <React.Fragment key={r}>
                    <text x="10" y={205 + idx * PITCH_PX} fill="#64748b" fontSize="8" fontFamily="JetBrains Mono, monospace">
                      {r}
                    </text>
                    <text x={board.width - 14} y={205 + idx * PITCH_PX} fill="#64748b" fontSize="8" fontFamily="JetBrains Mono, monospace">
                      {r}
                    </text>
                  </React.Fragment>
                ))}

                {/* Column numbers (1, 5, 10, 15, 20, 25, 30) */}
                {Array.from({ length: board.spec.columns }).map((_, idx) => {
                  const col = idx + 1;
                  if (col !== 1 && col % 5 !== 0) return null;
                  const cx = 28 + idx * PITCH_PX;
                  return (
                    <React.Fragment key={col}>
                      <text x={cx} y="67" textAnchor="middle" fill="#64748b" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
                        {col}
                      </text>
                      <text x={cx} y="281" textAnchor="middle" fill="#64748b" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
                        {col}
                      </text>
                    </React.Fragment>
                  );
                })}

                {/* Interactive Holes */}
                {board.holes.map((hole) => {
                  const isHl = highlightedHoles.has(hole.holeId);
                  const worldPos = holeWorldPosition(board, hole);
                  return (
                    <g
                      key={hole.holeId}
                      transform={`translate(${hole.localX}, ${hole.localY})`}
                      className={isEditMode ? 'cursor-crosshair' : 'cursor-pointer'}
                      onMouseDown={(e) => e.stopPropagation()}
                      onMouseEnter={() => setHoveredHoleId(hole.holeId)}
                      onMouseLeave={() => setHoveredHoleId((prev) => (prev === hole.holeId ? null : prev))}
                      onClick={(e) =>
                        handleTerminalClick(
                          { kind: 'hole', breadboardId: board.placement.id, holeId: hole.holeId },
                          worldPos,
                          e
                        )
                      }
                    >
                      {/* Invisible larger hit target */}
                      <circle r="7.5" fill="transparent" />
                      {/* Highlight ring for connected strip/net */}
                      {isHl && (
                        <circle
                          r="6.2"
                          fill="rgba(16, 185, 129, 0.25)"
                          stroke="#10b981"
                          strokeWidth="1.5"
                        />
                      )}
                      {/* Square breadboard pin socket */}
                      <rect
                        x="-3.2"
                        y="-3.2"
                        width="6.4"
                        height="6.4"
                        rx="1"
                        fill={isHl ? '#059669' : '#334155'}
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* 2. Component Layer */}
          {project.components.map((comp) => {
            const def = getComponentDef(comp.definitionId);
            if (!def) return null;
            const isSelected = selectedComponentId === comp.id;
            const hlStyle = highlightedCompIds.get(comp.id);
            const visual = simulation.componentVisuals[comp.id];

            const cx = def.size.w / 2;
            const cy = def.size.h / 2;

            return (
              <g
                key={comp.id}
                transform={`translate(${comp.placement.x}, ${comp.placement.y})`}
                onMouseDown={(e) => {
                  if (e.button !== 0 || wireStart) return;
                  e.stopPropagation();
                  onSelectComponent(comp.id);
                  if (!isEditMode) return;
                  const world = clientToWorld(e.clientX, e.clientY);
                  setDragState({
                    kind: 'comp',
                    compId: comp.id,
                    offsetX: world.x - comp.placement.x,
                    offsetY: world.y - comp.placement.y,
                    moved: false,
                  });
                }}
                className={isEditMode ? 'cursor-move' : 'cursor-pointer'}
              >
                <g transform={`rotate(${comp.placement.rotation} ${cx} ${cy})`}>
                  {/* Selection or Diagnostic highlight ring */}
                  {(isSelected || hlStyle) && (
                    <rect
                      x="-5"
                      y="-5"
                      width={def.size.w + 10}
                      height={def.size.h + 10}
                      rx="8"
                      fill="none"
                      stroke={
                        hlStyle === 'error'
                          ? '#dc2626'
                          : hlStyle === 'warn'
                          ? '#d97706'
                          : hlStyle === 'fix'
                          ? '#10b981'
                          : '#0284c7'
                      }
                      strokeWidth="2.2"
                      strokeDasharray={hlStyle ? '5 3' : undefined}
                    />
                  )}

                  <ComponentArtwork
                    def={def}
                    instance={comp}
                    visual={visual}
                    isRunning={simulation.status === 'running'}
                    onInteractiveToggle={() => onInteractiveToggle(comp.id)}
                  />

                  {/* Interactive Pin Terminals */}
                  {def.pins.map((pin) => {
                    const pinWorld = getTerminalWorldPosition(project, boards, {
                      kind: 'pin',
                      componentId: comp.id,
                      pinId: pin.id,
                    });
                    const pinNetId = graph.componentPins[comp.id]?.[pin.id];
                    const isNetActive = selectedNetId && pinNetId === selectedNetId;
                    return (
                      <g
                        key={pin.id}
                        transform={`translate(${pin.position.x}, ${pin.position.y})`}
                        className="cursor-crosshair"
                        onMouseDown={(e) => e.stopPropagation()}
                        onMouseEnter={() => {
                          if (pinWorld) {
                            setHoveredPin({
                              comp,
                              pinId: pin.id,
                              pinName: pin.name,
                              pinType: pin.type,
                              x: pinWorld.x,
                              y: pinWorld.y,
                            });
                          }
                        }}
                        onMouseLeave={() => setHoveredPin(null)}
                        onClick={(e) => {
                          if (pinWorld) {
                            handleTerminalClick(
                              { kind: 'pin', componentId: comp.id, pinId: pin.id },
                              pinWorld,
                              e
                            );
                          }
                        }}
                      >
                        <circle r="7.5" fill="transparent" />
                        <circle
                          r={isNetActive ? 4.8 : 3.4}
                          fill={isNetActive ? '#10b981' : '#f8fafc'}
                          stroke={isNetActive ? '#047857' : '#0284c7'}
                          strokeWidth="1.5"
                          opacity={hoveredPin?.comp.id === comp.id && hoveredPin?.pinId === pin.id ? 1 : 0.72}
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Crisp component designator label */}
                <text
                  x={def.size.w / 2}
                  y={-8}
                  textAnchor="middle"
                  fill={darkMode ? '#cbd5e1' : '#334155'}
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {comp.label}
                </text>
              </g>
            );
          })}

          {/* 3. Wire Layer */}
          {project.wires.map((wire: WireConnection) => {
            const pA = getTerminalWorldPosition(project, boards, wire.a);
            const pB = getTerminalWorldPosition(project, boards, wire.b);
            if (!pA || !pB) return null;
            const pathD = makeWirePath(pA, pB);
            const isSelected = selectedWireId === wire.id;
            const hlStyle = highlightedWireIds.get(wire.id);
            const wireNetId = graph.netOfTerminal[terminalKey(wire.a)];
            const isNetSelected = selectedNetId && wireNetId === selectedNetId;

            return (
              <g
                key={wire.id}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectWire(wire.id);
                  if (wireNetId) onSelectNet(wireNetId);
                }}
              >
                {/* Wide invisible click hit path */}
                <path d={pathD} fill="none" stroke="transparent" strokeWidth="14" />

                {/* Selection / Net / Error glow underlay */}
                {(isSelected || isNetSelected || hlStyle) && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke={
                      hlStyle === 'error'
                        ? '#ef4444'
                        : isNetSelected
                        ? '#10b981'
                        : '#0284c7'
                    }
                    strokeWidth="8"
                    strokeLinecap="round"
                    opacity="0.4"
                  />
                )}

                {/* Subtle drop shadow */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#020617"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                  opacity="0.22"
                  transform="translate(0, 2)"
                />

                {/* Insulated Jumper Wire */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={wire.color}
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />

                {/* Exposed metal wire tips */}
                <circle cx={pA.x} cy={pA.y} r="3.4" fill="#e2e8f0" stroke="#334155" strokeWidth="1.2" />
                <circle cx={pB.x} cy={pB.y} r="3.4" fill="#e2e8f0" stroke="#334155" strokeWidth="1.2" />
              </g>
            );
          })}

          {/* 4. Live Rubber-band Wire Preview */}
          {wireStart && (
            <path
              d={makeWirePath(wireStart.pos, cursorWorld)}
              fill="none"
              stroke={wireColor}
              strokeWidth="3.2"
              strokeDasharray="6 4"
              strokeLinecap="round"
              pointerEvents="none"
            />
          )}

          {/* 5. Hovered Pin Live Inspection Tooltip */}
          {hoveredTooltip && (
            <g
              transform={`translate(${hoveredTooltip.x + 12}, ${hoveredTooltip.y - 36})`}
              pointerEvents="none"
            >
              <rect
                x="0"
                y="0"
                width={Math.max(150, hoveredTooltip.title.length * 7.2 + 24)}
                height={hoveredTooltip.voltage ? 42 : 30}
                rx="6"
                fill={darkMode ? '#0f172a' : '#1e293b'}
                stroke="#38bdf8"
                strokeWidth="1"
              />
              <text x="10" y="14" fill="#f8fafc" fontSize="10" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                {hoveredTooltip.title}
              </text>
              <text x="10" y="25" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">
                {hoveredTooltip.netLabel}
              </text>
              {hoveredTooltip.voltage && (
                <text x="10" y="37" fill="#38bdf8" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                  Live: {hoveredTooltip.voltage}
                </text>
              )}
            </g>
          )}
        </g>
      </svg>

      {/* Bottom-left subtle floating canvas zoom & fit toolbar */}
      <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 px-1.5 py-1 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-sm text-xs">
        <button
          type="button"
          onClick={() => onZoomChange(Math.max(0.45, Number((zoom - 0.12).toFixed(2))))}
          className="px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
          title="Zoom out"
        >
          −
        </button>
        <span className="px-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums min-w-[44px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => onZoomChange(Math.min(2.0, Number((zoom + 0.12).toFixed(2))))}
          className="px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
          title="Zoom in"
        >
          +
        </button>
        <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
        <button
          type="button"
          onClick={() => {
            onZoomChange(0.95);
            onPanChange({ x: 24, y: 24 });
          }}
          className="px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium cursor-pointer whitespace-nowrap"
          title="Fit circuit to viewport (F)"
        >
          Fit
        </button>
      </div>
    </div>
  );
};
