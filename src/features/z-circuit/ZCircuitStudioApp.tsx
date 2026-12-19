import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { askZCircuitMentor } from '@/lib/circuitMentor.functions';
import { awardZRoboGems } from '@/lib/progress';
import './z-circuit.css';
import {
  Bot,
  Cpu,
  Download,
  Grid,
  Lock,
  Moon,
  PanelLeft,
  PanelRight,
  Pencil,
  Play,
  Redo2,
  RotateCw,
  Square,
  Sun,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  CircuitPatch,
  CircuitProject,
  ComponentInstance,
  DiagnosticResult,
  HighlightSet,
  MentorMessage,
  MentorMode,
  SimulationState,
  Terminal,
} from './core/types';
import { generateBreadboard } from './core/breadboard';
import { getComponentDef } from './core/registry';
import { deriveCircuitGraph, recomputeAttachments } from './core/graph';
import { extractFirmwareFacts } from './core/firmware';
import { runDiagnostics } from './core/diagnostics';
import {
  createInitialSimulationState,
  evaluateSimulationTick,
} from './core/simulation';
import { applyCircuitPatch, buildAIContext } from './core/aiContext';
import { STARTER_PROJECTS } from './core/starters';
import { CircuitCanvas, WIRE_COLORS } from './ui/CircuitCanvas';
import { LibraryPanel } from './ui/LibraryPanel';
import { InspectorPanel } from './ui/InspectorPanel';
import { BottomDrawer, BottomTab } from './ui/BottomDrawer';
import { ZoroMentorPanel } from './ui/ZoroMentorPanel';

const STORAGE_PROJECT_KEY = 'zrobo-circuit-studio:project-v1';
const STORAGE_THEME_KEY = 'zrobo-circuit-studio:theme';

function loadInitialProject(): CircuitProject {
  try {
    const raw = localStorage.getItem(STORAGE_PROJECT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CircuitProject;
      if (parsed && parsed.schemaVersion === 1 && Array.isArray(parsed.components)) {
        return parsed;
      }
    }
  } catch {
    // fallback to starter
  }
  return STARTER_PROJECTS[0].build();
}

export default function App() {
  const callZCircuitMentor = useServerFn(askZCircuitMentor);
  // Dual-theme Light/Dark state scoped to .z-circuit-root
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [darkMode]);

  // Project + Undo/Redo History
  const [project, setProject] = useState<CircuitProject>(loadInitialProject);
  const [past, setPast] = useState<CircuitProject[]>([]);
  const [future, setFuture] = useState<CircuitProject[]>([]);

  // Workspace UI State
  const [isEditMode, setIsEditMode] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [wireColor, setWireColor] = useState('#ef4444');
  const [zoom, setZoom] = useState(0.95);
  const [pan, setPan] = useState({ x: 24, y: 24 });
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [bottomOpen, setBottomOpen] = useState(true);
  const [bottomTab, setBottomTab] = useState<BottomTab>('diagnostics');

  // Selection & Overlays
  const [selectedComponentId, setSelectedComponentId] = useState<string | undefined>();
  const [selectedWireId, setSelectedWireId] = useState<string | undefined>();
  const [selectedNetId, setSelectedNetId] = useState<string | undefined>();
  const [highlightSet, setHighlightSet] = useState<HighlightSet | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  // Simulation State
  const [simulation, setSimulation] = useState<SimulationState>(createInitialSimulationState);
  const simStartTimeRef = useRef<number>(0);
  const lastSerialTickRef = useRef<{ lastBucket: number }>({ lastBucket: -1 });

  // Active Zoro AI Mentor State
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [hintLevels, setHintLevels] = useState<Record<string, 1 | 2 | 3 | 4>>({});

  // Persist draft cleanly to localStorage
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_PROJECT_KEY, JSON.stringify(project));
      } catch {
        // ignore storage errors
      }
    }, 600);
    return () => window.clearTimeout(id);
  }, [project]);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  // Commit state change onto Undo stack
  const commitProject = useCallback((updater: (prev: CircuitProject) => CircuitProject) => {
    setProject((prev) => {
      const next = updater(prev);
      setPast((p) => [...p.slice(-99), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setFuture((f) => [project, ...f.slice(0, 99)]);
      setProject(previous);
      return p.slice(0, -1);
    });
  }, [project]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setPast((p) => [...p.slice(-99), project]);
      setProject(next);
      return f.slice(1);
    });
  }, [project]);

  // Derived Circuit Graph, Firmware Facts, Deterministic Diagnostics, and Live AIContext
  const graph = useMemo(() => deriveCircuitGraph(project), [project]);
  const firmwareFacts = useMemo(
    () => extractFirmwareFacts(project.code.source),
    [project.code.source]
  );
  const diagnostics = useMemo(
    () => runDiagnostics(project, graph, firmwareFacts),
    [project, graph, firmwareFacts]
  );

  const aiContext = useMemo(
    () =>
      buildAIContext(
        project,
        graph,
        diagnostics,
        simulation,
        firmwareFacts,
        {
          componentId: selectedComponentId,
          wireId: selectedWireId,
          netId: selectedNetId,
        },
        hintLevels
      ),
    [
      project,
      graph,
      diagnostics,
      simulation,
      firmwareFacts,
      selectedComponentId,
      selectedWireId,
      selectedNetId,
      hintLevels,
    ]
  );

  // Live Simulation Loop
  const projectRef = useRef(project);
  const graphRef = useRef(graph);
  projectRef.current = project;
  graphRef.current = graph;

  useEffect(() => {
    if (simulation.status !== 'running') return;
    const timer = window.setInterval(() => {
      const elapsedSec = (Date.now() - simStartTimeRef.current) / 1000;
      setSimulation((prev) =>
        evaluateSimulationTick(
          projectRef.current,
          graphRef.current,
          elapsedSec,
          prev,
          lastSerialTickRef.current
        )
      );
    }, 120);
    return () => window.clearInterval(timer);
  }, [simulation.status]);

  const toggleSimulation = useCallback(() => {
    setSimulation((prev) => {
      if (prev.status === 'running') {
        return createInitialSimulationState();
      }
      simStartTimeRef.current = Date.now();
      lastSerialTickRef.current = { lastBucket: -1 };
      if (
        projectRef.current.components.length >= 2 &&
        diagnostics.every((d) => d.severity !== 'error')
      ) {
        const key = `zcircuit:${projectRef.current.metadata.starterId || projectRef.current.id}`;
        if (awardZRoboGems(15, key)) {
          toast.success('+15 Gems — Clean Z Circuit simulation!');
        }
      }
      return evaluateSimulationTick(
        projectRef.current,
        graphRef.current,
        0,
        { ...createInitialSimulationState(), status: 'running' },
        lastSerialTickRef.current
      );
    });
  }, []);

  // Component Operations
  const addComponentAt = useCallback(
    (defId: string, worldX?: number, worldY?: number) => {
      const def = getComponentDef(defId);
      if (!def) return;
      commitProject((prev) => {
        const existingCount = prev.components.filter((c) => c.definitionId === defId).length;
        const label = `${def.shortPrefix}${existingCount + 1}`;
        const id = `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
        const x = Math.round((worldX ?? 500 + (existingCount % 5) * 32) - def.size.w / 2);
        const y = Math.round((worldY ?? 220 + (existingCount % 4) * 24) - def.size.h / 2);
        const instance: ComponentInstance = {
          id,
          definitionId: defId,
          label,
          placement: { x, y, rotation: 0 },
          properties: { ...def.defaults },
        };
        const components = [...prev.components, instance];
        const boards = prev.breadboards.map(generateBreadboard);
        const attachments = recomputeAttachments(components, boards);
        setSelectedComponentId(id);
        setSelectedWireId(undefined);
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          components,
          attachments,
        };
      });
    },
    [commitProject]
  );

  const handleMoveComponent = useCallback(
    (id: string, x: number, y: number, commit: boolean) => {
      const updateFn = (prev: CircuitProject): CircuitProject => {
        const components = prev.components.map((c) =>
          c.id === id ? { ...c, placement: { ...c.placement, x, y } } : c
        );
        const boards = prev.breadboards.map(generateBreadboard);
        const attachments = commit
          ? recomputeAttachments(components, boards)
          : prev.attachments;
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          components,
          attachments,
        };
      };

      if (commit) {
        commitProject(updateFn);
      } else {
        setProject(updateFn);
      }
    },
    [commitProject]
  );

  const handleRotateComponent = useCallback(
    (id: string) => {
      commitProject((prev) => {
        const components = prev.components.map((c) =>
          c.id === id
            ? {
                ...c,
                placement: {
                  ...c.placement,
                  rotation: ((c.placement.rotation + 90) % 360) as 0 | 90 | 180 | 270,
                },
              }
            : c
        );
        const boards = prev.breadboards.map(generateBreadboard);
        const attachments = recomputeAttachments(components, boards);
        return { ...prev, updatedAt: new Date().toISOString(), components, attachments };
      });
    },
    [commitProject]
  );

  const handleDeleteComponent = useCallback(
    (id: string) => {
      commitProject((prev) => {
        const components = prev.components.filter((c) => c.id !== id);
        const wires = prev.wires.filter(
          (w) =>
            !(w.a.kind === 'pin' && w.a.componentId === id) &&
            !(w.b.kind === 'pin' && w.b.componentId === id)
        );
        const boards = prev.breadboards.map(generateBreadboard);
        const attachments = recomputeAttachments(components, boards);
        return { ...prev, updatedAt: new Date().toISOString(), components, wires, attachments };
      });
      setSelectedComponentId(undefined);
    },
    [commitProject]
  );

  const handleUpdateProperty = useCallback(
    (compId: string, key: string, value: string | number | boolean) => {
      setProject((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        components: prev.components.map((c) =>
          c.id === compId ? { ...c, properties: { ...c.properties, [key]: value } } : c
        ),
      }));
    },
    []
  );

  const handleRenameComponent = useCallback((compId: string, label: string) => {
    setProject((prev) => ({
      ...prev,
      components: prev.components.map((c) => (c.id === compId ? { ...c, label } : c)),
    }));
  }, []);

  const handleInteractiveToggle = useCallback((compId: string) => {
    setProject((prev) => ({
      ...prev,
      components: prev.components.map((c) => {
        if (c.id !== compId) return c;
        if (c.definitionId === 'pushbutton') {
          return { ...c, properties: { ...c.properties, pressed: !c.properties.pressed } };
        }
        if (c.definitionId === 'slide-switch') {
          return {
            ...c,
            properties: {
              ...c.properties,
              position: c.properties.position === 'right' ? 'left' : 'right',
            },
          };
        }
        return c;
      }),
    }));
  }, []);

  // Wire Operations
  const handleAddWire = useCallback(
    (a: Terminal, b: Terminal) => {
      const id = `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
      commitProject((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        wires: [...prev.wires, { id, a, b, color: wireColor }],
      }));
    },
    [commitProject, wireColor]
  );

  const handleDeleteWire = useCallback(
    (wireId: string) => {
      commitProject((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        wires: prev.wires.filter((w) => w.id !== wireId),
      }));
      setSelectedWireId(undefined);
    },
    [commitProject]
  );

  const handleUpdateWireColor = useCallback(
    (wireId: string, color: string) => {
      commitProject((prev) => ({
        ...prev,
        wires: prev.wires.map((w) => (w.id === wireId ? { ...w, color } : w)),
      }));
    },
    [commitProject]
  );

  // Apply Guided Repair Patch through Undoable Command Bus
  const handleApplyFix = useCallback(
    (patch: CircuitPatch, label: string) => {
      commitProject((prev) => applyCircuitPatch(prev, patch));
      setHighlightSet(null);
      showToast(`Applied repair: ${label} (Ctrl+Z to undo)`);
    },
    [commitProject, showToast]
  );

  // Load Starter Preset
  const handleLoadStarter = useCallback(
    (starterId: string) => {
      const preset = STARTER_PROJECTS.find((s) => s.id === starterId);
      if (!preset) return;
      setSimulation(createInitialSimulationState());
      setPast([]);
      setFuture([]);
      setProject(preset.build());
      setSelectedComponentId(undefined);
      setSelectedWireId(undefined);
      setSelectedNetId(undefined);
      setHighlightSet(null);
      setMessages([]);
      setHintLevels({});
      setZoom(0.95);
      setPan({ x: 24, y: 24 });
      showToast(`Loaded "${preset.name}"`);
    },
    [showToast]
  );

  // Export Project JSON
  const handleExportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.zrobo-circuit.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported circuit JSON');
  }, [project, showToast]);

  // Keyboard Shortcuts (disabled while editing text/code)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (!isEditMode) return;
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        toggleSimulation();
      } else if (e.key.toLowerCase() === 'r' && selectedComponentId) {
        if (!isEditMode) return;
        e.preventDefault();
        handleRotateComponent(selectedComponentId);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && (selectedComponentId || selectedWireId)) {
        if (!isEditMode) return;
        e.preventDefault();
        if (selectedComponentId) handleDeleteComponent(selectedComponentId);
        else if (selectedWireId) handleDeleteWire(selectedWireId);
      } else if (e.key.toLowerCase() === 'g') {
        setShowGrid((g) => !g);
      } else if (e.key.toLowerCase() === 'f') {
        setZoom(0.95);
        setPan({ x: 24, y: 24 });
      } else if (e.key === 'Escape') {
        setSelectedComponentId(undefined);
        setSelectedWireId(undefined);
        setSelectedNetId(undefined);
        setHighlightSet(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isEditMode,
    handleUndo,
    handleRedo,
    toggleSimulation,
    selectedComponentId,
    selectedWireId,
    handleRotateComponent,
    handleDeleteComponent,
    handleDeleteWire,
  ]);

  // Active Zoro AI Mentor Request (always sends latest live aiContext automatically!)
  const handleSendMentorPrompt = useCallback(
    async (mode: MentorMode, prompt: string, diagnosticId?: string) => {
      if (aiLoading) return;
      if (!rightOpen) setRightOpen(true);

      let nextHintLevels = hintLevels;
      if (mode === 'hint') {
        const targetId = diagnosticId ?? diagnostics[0]?.id ?? 'general';
        const curr = hintLevels[targetId] ?? 0;
        const nextLevel = Math.min(4, curr + 1) as 1 | 2 | 3 | 4;
        nextHintLevels = { ...hintLevels, [targetId]: nextLevel };
        setHintLevels(nextHintLevels);
      }

      const userMsg: MentorMessage = {
        id: `m_${Date.now()}_u`,
        role: 'user',
        mode,
        content: prompt,
        timestamp: Date.now(),
        revision: aiContext.revision,
      };
      setMessages((prev) => [...prev, userMsg]);
      setAiLoading(true);

      try {
        const livePayload = {
          ...aiContext,
          hintLevels: nextHintLevels,
        };
        const data = await callZCircuitMentor({
          data: {
            mode,
            prompt,
            aiContext: livePayload as unknown as Record<string, unknown>,
            history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          },
        });
        const assistantMsg: MentorMessage = {
          id: `m_${Date.now()}_a`,
          role: 'assistant',
          mode,
          content: data.reply,
          timestamp: Date.now(),
          revision: data.revision ?? aiContext.revision,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unable to reach Zoro Mentor.';
        setMessages((prev) => [
          ...prev,
          {
            id: `m_${Date.now()}_err`,
            role: 'assistant',
            content: msg,
            timestamp: Date.now(),
            revision: aiContext.revision,
            error: true,
          },
        ]);
      } finally {
        setAiLoading(false);
      }
    },
    [aiLoading, rightOpen, hintLevels, diagnostics, aiContext, messages]
  );

  // Highlight a component/net/wire from Diagnostics or Zoro AI links
  const handleSelectDiagnostic = useCallback((diag: DiagnosticResult) => {
    const items: HighlightSet['items'] = [];
    if (diag.componentId) {
      items.push({
        kind: 'component',
        id: diag.componentId,
        style: diag.severity === 'error' ? 'error' : 'warn',
      });
      setSelectedComponentId(diag.componentId);
    }
    if (diag.wireId) {
      items.push({
        kind: 'wire',
        id: diag.wireId,
        style: diag.severity === 'error' ? 'error' : 'warn',
      });
      setSelectedWireId(diag.wireId);
    }
    if (diag.netId) {
      items.push({ kind: 'net', id: diag.netId, style: 'warn' });
      setSelectedNetId(diag.netId);
    }
    setHighlightSet({ source: 'diagnostic', items });
  }, []);

  const handleHighlightEntity = useCallback(
    (labelOrId: string) => {
      const comp = project.components.find(
        (c) => c.label === labelOrId || c.id === labelOrId
      );
      if (comp) {
        setSelectedComponentId(comp.id);
        setSelectedWireId(undefined);
        setHighlightSet({
          source: 'mentor',
          items: [{ kind: 'component', id: comp.id, style: 'focus' }],
        });
      }
    },
    [project.components]
  );

  const selectedComponent = useMemo(
    () => project.components.find((c) => c.id === selectedComponentId),
    [project.components, selectedComponentId]
  );
  const selectedWire = useMemo(
    () => project.wires.find((w) => w.id === selectedWireId),
    [project.wires, selectedWireId]
  );

  const isRunning = simulation.status === 'running';

  return (
    <div
      className={`z-circuit-root ${
        darkMode ? 'dark' : ''
      } h-[calc(100vh-5.5rem)] w-full rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100`}
    >
      {/* Top Studio Header */}
      <header className="h-13 px-3 sm:px-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 z-30">
        {/* Left: Brand & Project Selector */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-sky-600 dark:bg-sky-500 text-white flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
              ZRobo Circuit Studio
            </span>
          </div>

          <div className="hidden md:block w-px h-5 bg-slate-200 dark:bg-slate-800" />

          {/* Starter / Circuit Picker */}
          <select
            aria-label="Load starter circuit"
            value={project.metadata.starterId ?? ''}
            onChange={(e) => {
              if (e.target.value) handleLoadStarter(e.target.value);
            }}
            className="hidden sm:block max-w-[210px] px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer truncate"
          >
            {STARTER_PROJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Center: Tinkercad-style Edit & Wiring Controls */}
        <div className="hidden lg:flex items-center gap-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!isEditMode || past.length === 0}
            title={isEditMode ? 'Undo (Ctrl+Z)' : 'Unlock EDIT to undo'}
            className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!isEditMode || future.length === 0}
            title={isEditMode ? 'Redo (Ctrl+Shift+Z)' : 'Unlock EDIT to redo'}
            className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-slate-200 dark:bg-slate-800 mx-1" />

          <button
            type="button"
            disabled={!isEditMode || !selectedComponentId}
            onClick={() => selectedComponentId && handleRotateComponent(selectedComponentId)}
            title={isEditMode ? 'Rotate selected part 90° (R)' : 'Unlock EDIT to rotate'}
            className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!isEditMode || (!selectedComponentId && !selectedWireId)}
            onClick={() => {
              if (selectedComponentId) handleDeleteComponent(selectedComponentId);
              else if (selectedWireId) handleDeleteWire(selectedWireId);
            }}
            title={isEditMode ? 'Delete selected item (Del)' : 'Unlock EDIT to delete'}
            className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-slate-200 dark:bg-slate-800 mx-1" />

          {/* Active Jumper Wire Color Swatches */}
          <div
            className={`flex items-center gap-1 px-1.5 ${!isEditMode ? 'opacity-40 pointer-events-none' : ''}`}
            title="Default jumper wire color"
          >
            {WIRE_COLORS.slice(0, 6).map((c) => (
              <button
                key={c.hex}
                type="button"
                disabled={!isEditMode}
                aria-label={`Wire color ${c.name}`}
                title={`Wire color: ${c.name}`}
                onClick={() => setWireColor(c.hex)}
                className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                  wireColor === c.hex
                    ? 'border-sky-500 scale-125 ring-2 ring-sky-500/30'
                    : 'border-slate-300 dark:border-slate-700 hover:scale-110'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <div className="w-px h-5 bg-slate-200 dark:bg-slate-800 mx-1" />

          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            title="Toggle dot grid (G)"
            className={`p-2 rounded-md transition-colors cursor-pointer ${
              showGrid
                ? 'bg-slate-100 dark:bg-slate-800 text-sky-700 dark:text-sky-400'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            title="Export circuit JSON"
            className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>

        {/* Right: EDIT Lock Toggle, Panel Toggles, Light/Dark Switch, Start Simulation CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {/* EDIT / Viewer Lock Toggle */}
          <button
            type="button"
            aria-pressed={isEditMode}
            onClick={() => {
              setIsEditMode((prev) => {
                const next = !prev;
                showToast(
                  next
                    ? 'EDIT unlocked — you can now build, wire, and modify the circuit'
                    : 'EDIT locked — switched to Viewer mode'
                );
                return next;
              });
            }}
            title={
              isEditMode
                ? 'Editing is unlocked — click EDIT to lock into Viewer mode'
                : 'Viewer mode (locked) — click EDIT to modify circuit'
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isEditMode
                ? 'bg-sky-600 hover:bg-sky-700 border-sky-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500 dark:hover:border-sky-400'
            }`}
          >
            {isEditMode ? (
              <>
                <Pencil className="w-3.5 h-3.5" />
                <span>EDIT</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>EDIT</span>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  · Viewer
                </span>
              </>
            )}
          </button>
          {/* Panel Toggles */}
          <button
            type="button"
            onClick={() => setLeftOpen((o) => !o)}
            title={leftOpen ? 'Hide Components panel' : 'Show Components panel'}
            className={`p-1.5 rounded-md border text-xs transition-colors cursor-pointer ${
              leftOpen
                ? 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setRightOpen((o) => !o)}
            title={rightOpen ? 'Hide Inspector & Zoro AI panel' : 'Show Inspector & Zoro AI panel'}
            className={`p-1.5 rounded-md border text-xs transition-colors cursor-pointer ${
              rightOpen
                ? 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <PanelRight className="w-4 h-4" />
          </button>

          {/* Accessible Light / Dark Mode Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={darkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => setDarkMode((d) => !d)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500 dark:hover:border-sky-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {darkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-600" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          {/* Primary Simulation Action */}
          <button
            type="button"
            onClick={toggleSimulation}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs ${
              isRunning
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {isRunning ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Simulation</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Simulation</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Responsive Workbench Area */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* Left: Component Library */}
        {leftOpen && (
          <div className="w-60 xl:w-64 shrink-0 h-full z-20 absolute md:static inset-y-0 left-0 shadow-lg md:shadow-none">
            <LibraryPanel
              isEditMode={isEditMode}
              onAddComponent={(defId) => {
                if (isEditMode) addComponentAt(defId);
              }}
            />
          </div>
        )}

        {/* Center Column: Interactive Breadboard Canvas + Collapsible Bottom Drawer */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 relative">
          {/* Subtle toast feedback */}
          {toastText && (
            <div className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-md">
              {toastText}
            </div>
          )}

          {/* Interactive Tinkercad-feel Canvas */}
          <div className="flex-1 min-h-0 relative">
            <CircuitCanvas
              project={project}
              graph={graph}
              simulation={simulation}
              darkMode={darkMode}
              isEditMode={isEditMode}
              showGrid={showGrid}
              wireColor={wireColor}
              selectedComponentId={selectedComponentId}
              selectedWireId={selectedWireId}
              selectedNetId={selectedNetId}
              highlightSet={highlightSet}
              zoom={zoom}
              pan={pan}
              onZoomChange={setZoom}
              onPanChange={setPan}
              onSelectComponent={(id) => {
                setSelectedComponentId(id);
                if (id) setSelectedWireId(undefined);
              }}
              onSelectWire={(id) => {
                setSelectedWireId(id);
                if (id) setSelectedComponentId(undefined);
              }}
              onSelectNet={setSelectedNetId}
              onMoveComponent={handleMoveComponent}
              onAddWire={handleAddWire}
              onDropNewComponent={(defId, wx, wy) => addComponentAt(defId, wx, wy)}
              onInteractiveToggle={handleInteractiveToggle}
            />
          </div>

          {/* Bottom Drawer: Diagnostics, Arduino Code, Serial Monitor, Derived Schematic */}
          <BottomDrawer
            isEditMode={isEditMode}
            open={bottomOpen}
            activeTab={bottomTab}
            onToggleOpen={() => setBottomOpen((o) => !o)}
            onTabChange={setBottomTab}
            project={project}
            graph={graph}
            diagnostics={diagnostics}
            simulation={simulation}
            onCodeChange={(source) =>
              setProject((prev) => ({
                ...prev,
                updatedAt: new Date().toISOString(),
                code: { ...prev.code, source },
              }))
            }
            onSelectDiagnostic={handleSelectDiagnostic}
            onApplyFix={handleApplyFix}
            onAskZoroDiagnostic={(diag) => {
              handleSelectDiagnostic(diag);
              handleSendMentorPrompt(
                'diagnose',
                `Explain ${diag.ruleId} (${diag.title}) and how to resolve it in my current circuit.`,
                diag.id
              );
            }}
            onClearSerial={() =>
              setSimulation((prev) => ({ ...prev, serial: [] }))
            }
          />
        </main>

        {/* Right: Inspector + Active Zoro AI Mentor */}
        {rightOpen ? (
          <aside className="w-80 xl:w-[348px] shrink-0 h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col z-20 absolute md:static inset-y-0 right-0 shadow-lg md:shadow-none">
            <InspectorPanel
              isEditMode={isEditMode}
              selectedComponent={selectedComponent}
              selectedWire={selectedWire}
              graph={graph}
              simulation={simulation}
              onUpdateProperty={handleUpdateProperty}
              onRenameComponent={handleRenameComponent}
              onRotateComponent={handleRotateComponent}
              onDeleteComponent={handleDeleteComponent}
              onUpdateWireColor={handleUpdateWireColor}
              onDeleteWire={handleDeleteWire}
              onAskZoroAboutPart={(compId) => {
                const c = project.components.find((x) => x.id === compId);
                if (c) {
                  handleSendMentorPrompt(
                    'explain_component',
                    `Explain ${c.label} (${getComponentDef(c.definitionId)?.displayName ?? c.definitionId}) and how it is wired in my circuit.`
                  );
                }
              }}
            />

            <ZoroMentorPanel
              isEditMode={isEditMode}
              aiContext={aiContext}
              messages={messages}
              isLoading={aiLoading}
              onSendPrompt={handleSendMentorPrompt}
              onHighlightEntity={handleHighlightEntity}
              onApplyFix={handleApplyFix}
            />
          </aside>
        ) : (
          /* 40px collapsed Zoro rail per §5.1 */
          <div className="hidden md:flex w-10 shrink-0 flex-col items-center py-3 gap-3 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setRightOpen(true)}
              title="Open Inspector & Zoro Active Mentor"
              className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sky-600 dark:text-sky-400 cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              {diagnostics.some((d) => d.severity === 'error') && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {diagnostics.filter((d) => d.severity === 'error').length}
                </span>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
