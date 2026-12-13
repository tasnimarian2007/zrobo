import React, { useRef, useState } from 'react';
import {
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Cylinder,
  Download,
  Flag,
  HelpCircle,
  Lock,
  Navigation,
  RefreshCw,
  Square,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { ARENA_DEFAULTS, OBJECT_DEFAULTS } from '../config/defaults';
import type { PlaygroundController } from '../controller/PlaygroundController';
import { degToRad, radToDeg } from '../core/math/angles';
import { ALL_MISSIONS } from '../core/missions/MissionRunner';
import type { SceneObject, SceneObjectType } from '../core/scene/sceneSchema';
import { usePlaygroundUI, useTelemetrySnapshot } from './useTelemetry';

interface LeftPanelProps {
  controller: PlaygroundController;
}

const MissionTimer: React.FC<{ controller: PlaygroundController }> = ({ controller }) => {
  const snap = useTelemetrySnapshot(controller);
  return <span className="font-mono tabular-nums text-[#cbd5e1]">{snap.simTime.toFixed(1)} s</span>;
};

interface SectionProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const AccordionSection: React.FC<SectionProps> = ({
  title,
  defaultOpen = true,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-[#222a3a]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#d6deeb] hover:bg-[#19202e] transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3b82f6]"
      >
        <span>{title}</span>
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 text-[#64748b]" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-[#64748b]" />
        )}
      </button>
      {open && <div className="px-3.5 pb-3.5 pt-1 space-y-3">{children}</div>}
    </section>
  );
};

export const LeftPanel: React.FC<LeftPanelProps> = ({ controller }) => {
  const ui = usePlaygroundUI(controller);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const canEdit = controller.canEditScene();
  const isMissionLockedEdit = Boolean(ui.activeMission && !ui.activeMission.constraints.editable);
  const selectedObj: SceneObject | undefined = ui.scene.objects.find(
    (o) => o.id === ui.selectedObjectId
  );

  const handleExportJSON = () => {
    const json = controller.exportSceneJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zrobo-arena-scene.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        controller.importSceneJSON(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const objectTypes: Array<{ type: SceneObjectType; label: string; icon: React.ReactNode }> = [
    { type: 'cuboid', label: 'Cuboid', icon: <Box className="h-3.5 w-3.5" /> },
    { type: 'wall', label: 'Wall', icon: <Square className="h-3.5 w-3.5" /> },
    { type: 'cylinder', label: 'Cylinder', icon: <Cylinder className="h-3.5 w-3.5" /> },
    { type: 'sphere', label: 'Sphere', icon: <Circle className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#131822] text-xs text-[#cbd5e1]">
      {/* 1. MISSION SECTION */}
      <AccordionSection title="Missions" defaultOpen={true}>
        <div className="space-y-1.5">
          {ALL_MISSIONS.map((m) => {
            const active = ui.activeMission?.id === m.id;
            const prog = ui.missionProgressMap[m.id];
            const completedBefore = Boolean(prog?.bestResult?.completed);
            const locked = m.status === 'locked';
            return (
              <button
                key={m.id}
                type="button"
                disabled={locked}
                onClick={() => {
                  setRevealedHints(0);
                  controller.loadMission(m);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
                  active
                    ? 'border-[#3b82f6] bg-[#1a253b] text-white'
                    : locked
                      ? 'border-[#1f2636] bg-[#11151f] text-[#64748b] cursor-not-allowed'
                      : 'border-[#222a3a] bg-[#171d29] text-[#cbd5e1] hover:border-[#33415c]'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate font-medium">{m.title}</div>
                  <div className="text-[11px] text-[#7c8ba3]">
                    {m.status === 'playable'
                      ? 'Playable'
                      : m.status === 'defined'
                        ? 'Preview mission'
                        : 'Locked · Needs code mode'}
                  </div>
                </div>
                {locked ? (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#64748b]" />
                ) : completedBefore ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : null}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setRevealedHints(0);
              controller.enterFreeSandbox();
            }}
            className={`flex w-full items-center justify-between rounded-md border px-2.5 py-2 text-left transition-colors ${
              !ui.activeMission
                ? 'border-[#3b82f6] bg-[#1a253b] text-white'
                : 'border-[#222a3a] bg-[#171d29] text-[#cbd5e1] hover:border-[#33415c]'
            }`}
          >
            <div>
              <div className="font-medium">Free Sandbox</div>
              <div className="text-[11px] text-[#7c8ba3]">Build & test custom arenas</div>
            </div>
          </button>
        </div>

        {/* Active Mission Brief & Live Objectives */}
        {ui.activeMission && (
          <div className="rounded-md border border-[#242e42] bg-[#10151f] p-2.5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-[#94a3b8]">
              <span>Simulated time</span>
              <MissionTimer controller={controller} />
            </div>

            <p className="text-[11px] leading-relaxed text-[#a6b3c9]">
              {ui.activeMission.briefMarkdown}
            </p>

            {isMissionLockedEdit && (
              <div className="flex items-center gap-1.5 text-[11px] text-[#8d9cb5]">
                <Lock className="h-3 w-3 shrink-0" />
                <span>Arena locked during mission. Switch to Free Sandbox to edit.</span>
              </div>
            )}

            {/* Objectives Checklist */}
            <div className="space-y-2 pt-1">
              {ui.missionState.objectives.map((obj, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="flex items-center gap-1.5 text-[#d6deeb]">
                      {obj.failed ? (
                        <XCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                      ) : obj.done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : (
                        <span className="h-3 w-3 shrink-0 rounded-full border border-[#475569]" />
                      )}
                      <span>{obj.label}</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1e2636]">
                    <div
                      className={`h-full transition-all ${
                        obj.failed
                          ? 'bg-red-500'
                          : obj.done
                            ? 'bg-emerald-500'
                            : 'bg-[#3b82f6]'
                      }`}
                      style={{ width: `${Math.round(obj.progress * 100)}%` }}
                    />
                  </div>
                  {obj.message && (
                    <div className="text-[10px] font-mono text-[#7c8ba3]">{obj.message}</div>
                  )}
                </div>
              ))}
            </div>

            {/* Outcome Summary */}
            {ui.missionState.status === 'completed' && (
              <div className="rounded border border-emerald-500/40 bg-emerald-500/10 p-2 text-[11px] text-emerald-300 space-y-1">
                <div className="font-semibold">Mission Complete</div>
                <div className="font-mono text-[10px] text-emerald-200/90">
                  Time: {ui.missionState.metrics.simTime.toFixed(2)} s · Collisions:{' '}
                  {ui.missionState.metrics.collisionCount} · Path:{' '}
                  {ui.missionState.metrics.pathLengthM.toFixed(2)} m
                </div>
              </div>
            )}

            {ui.missionState.status === 'failed' && (
              <div className="rounded border border-red-500/40 bg-red-500/10 p-2 text-[11px] text-red-300">
                <div className="font-semibold">Mission Failed</div>
                <div className="text-[10px] mt-0.5">{ui.missionState.failReason}</div>
              </div>
            )}

            {/* Hints & Restart */}
            <div className="flex items-center justify-between gap-2 pt-1">
              {ui.activeMission.hints.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setRevealedHints((n) =>
                      Math.min(ui.activeMission!.hints.length, n + 1)
                    )
                  }
                  disabled={revealedHints >= ui.activeMission.hints.length}
                  className="inline-flex items-center gap-1 text-[11px] text-[#60a5fa] hover:text-[#93c5fd] disabled:text-[#475569]"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>
                    Hint ({revealedHints}/{ui.activeMission.hints.length})
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => controller.restartMission()}
                className="inline-flex items-center gap-1 rounded border border-[#2a3346] bg-[#181f2e] px-2 py-1 text-[11px] font-medium text-[#d6deeb] hover:bg-[#232c40]"
              >
                <RefreshCw className="h-3 w-3" />
                Restart
              </button>
            </div>

            {revealedHints > 0 && (
              <ul className="space-y-1 border-t border-[#1e2636] pt-2 text-[11px] text-[#9fb0cc]">
                {ui.activeMission.hints.slice(0, revealedHints).map((h, i) => (
                  <li key={i}>• {h}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </AccordionSection>

      {/* 2. OBJECT LIBRARY & INSPECTOR */}
      <AccordionSection title="Objects" defaultOpen={true}>
        {!canEdit && (
          <div className="text-[11px] text-[#8d9cb5]">
            {ui.snapshot.status === 'RUNNING'
              ? 'Pause simulation to add or move objects.'
              : 'Switch to Free Sandbox to customize arena objects.'}
          </div>
        )}

        <div className="grid grid-cols-2 gap-1.5">
          {objectTypes.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => controller.addObject(item.type)}
              className="flex items-center gap-2 rounded-md border border-[#252e40] bg-[#181e2c] px-2.5 py-2 text-xs font-medium text-[#d6deeb] hover:border-[#3b82f6] hover:text-white transition-colors"
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Markers & Object List */}
        <div className="space-y-1 pt-1">
          <div className="flex items-center justify-between text-[11px] text-[#7c8ba3]">
            <span>Scene items</span>
            <span className="font-mono">
              {ui.scene.objects.length} / {ARENA_DEFAULTS.maxObjects}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => controller.selectObject('__start__')}
              className={`flex items-center gap-1.5 rounded border px-2 py-1.5 text-[11px] ${
                ui.selectedObjectId === '__start__'
                  ? 'border-[#3b82f6] bg-[#1a253b] text-white'
                  : 'border-[#222a3a] bg-[#151b26] text-[#9fb0cc] hover:border-[#33415c]'
              }`}
            >
              <Navigation className="h-3 w-3 text-[#60a5fa]" />
              Start Marker
            </button>
            <button
              type="button"
              onClick={() => controller.selectObject('__goal__')}
              className={`flex items-center gap-1.5 rounded border px-2 py-1.5 text-[11px] ${
                ui.selectedObjectId === '__goal__'
                  ? 'border-[#3b82f6] bg-[#1a253b] text-white'
                  : 'border-[#222a3a] bg-[#151b26] text-[#9fb0cc] hover:border-[#33415c]'
              }`}
            >
              <Flag className="h-3 w-3 text-emerald-400" />
              Goal Marker
            </button>
          </div>

          {ui.scene.objects.length > 0 && (
            <div className="max-h-28 space-y-1 overflow-y-auto pt-1">
              {ui.scene.objects.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => controller.selectObject(o.id)}
                  className={`flex w-full items-center justify-between rounded border px-2 py-1 text-[11px] font-mono ${
                    ui.selectedObjectId === o.id
                      ? 'border-[#3b82f6] bg-[#1a253b] text-white'
                      : 'border-[#222a3a] bg-[#151b26] text-[#9fb0cc] hover:border-[#33415c]'
                  }`}
                >
                  <span className="truncate">{o.id}</span>
                  <span className="text-[10px] text-[#64748b] font-sans capitalize">
                    {o.type}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected Object / Marker Numeric Editor */}
        {selectedObj && (
          <div className="rounded-md border border-[#263147] bg-[#10151f] p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-white">
                {selectedObj.id} ({selectedObj.type})
              </span>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => controller.deleteSelectedObject()}
                  aria-label="Delete selected object"
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-red-400 hover:bg-red-500/15"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <NumericField
                label="X (m)"
                value={selectedObj.x}
                step={0.05}
                disabled={!canEdit}
                onChange={(v) => controller.updateObject(selectedObj.id, { x: v })}
              />
              <NumericField
                label="Y (m)"
                value={selectedObj.y}
                step={0.05}
                disabled={!canEdit}
                onChange={(v) => controller.updateObject(selectedObj.id, { y: v })}
              />

              {(selectedObj.type === 'cuboid' || selectedObj.type === 'wall') && (
                <NumericField
                  label="Yaw (°)"
                  value={Math.round(radToDeg(selectedObj.theta))}
                  step={5}
                  disabled={!canEdit}
                  onChange={(v) =>
                    controller.updateObject(selectedObj.id, { theta: degToRad(v) })
                  }
                />
              )}

              {selectedObj.type === 'cuboid' && (
                <>
                  <NumericField
                    label="Width (m)"
                    value={selectedObj.w}
                    min={OBJECT_DEFAULTS.minDim}
                    step={0.05}
                    disabled={!canEdit}
                    onChange={(v) => controller.updateObject(selectedObj.id, { w: v })}
                  />
                  <NumericField
                    label="Depth (m)"
                    value={selectedObj.d}
                    min={OBJECT_DEFAULTS.minDim}
                    step={0.05}
                    disabled={!canEdit}
                    onChange={(v) => controller.updateObject(selectedObj.id, { d: v })}
                  />
                  <NumericField
                    label="Height (m)"
                    value={selectedObj.h}
                    min={OBJECT_DEFAULTS.minDim}
                    step={0.05}
                    disabled={!canEdit}
                    onChange={(v) => controller.updateObject(selectedObj.id, { h: v })}
                  />
                </>
              )}

              {selectedObj.type === 'wall' && (
                <>
                  <NumericField
                    label="Length (m)"
                    value={selectedObj.length}
                    min={OBJECT_DEFAULTS.minDim}
                    step={0.05}
                    disabled={!canEdit}
                    onChange={(v) => controller.updateObject(selectedObj.id, { length: v })}
                  />
                  <NumericField
                    label="Thick (m)"
                    value={selectedObj.thickness}
                    min={OBJECT_DEFAULTS.minDim}
                    step={0.01}
                    disabled={!canEdit}
                    onChange={(v) => controller.updateObject(selectedObj.id, { thickness: v })}
                  />
                  <NumericField
                    label="Height (m)"
                    value={selectedObj.h}
                    min={OBJECT_DEFAULTS.minDim}
                    step={0.05}
                    disabled={!canEdit}
                    onChange={(v) => controller.updateObject(selectedObj.id, { h: v })}
                  />
                </>
              )}

              {selectedObj.type === 'cylinder' && (
                <>
                  <NumericField
                    label="Radius (m)"
                    value={selectedObj.r}
                    min={OBJECT_DEFAULTS.minDim * 0.5}
                    step={0.02}
                    disabled={!canEdit}
                    onChange={(v) => controller.updateObject(selectedObj.id, { r: v })}
                  />
                  <NumericField
                    label="Height (m)"
                    value={selectedObj.h}
                    min={OBJECT_DEFAULTS.minDim}
                    step={0.05}
                    disabled={!canEdit}
                    onChange={(v) => controller.updateObject(selectedObj.id, { h: v })}
                  />
                </>
              )}

              {selectedObj.type === 'sphere' && (
                <NumericField
                  label="Radius (m)"
                  value={selectedObj.r}
                  min={OBJECT_DEFAULTS.minDim * 0.5}
                  step={0.02}
                  disabled={!canEdit}
                  onChange={(v) => controller.updateObject(selectedObj.id, { r: v })}
                />
              )}
            </div>
          </div>
        )}

        {ui.selectedObjectId === '__start__' && (
          <div className="rounded-md border border-[#263147] bg-[#10151f] p-2.5 space-y-2">
            <div className="font-semibold text-[11px] text-[#60a5fa]">Start Marker</div>
            <div className="grid grid-cols-3 gap-1.5">
              <NumericField
                label="X (m)"
                value={ui.scene.start.x}
                step={0.1}
                disabled={!canEdit}
                onChange={(v) =>
                  controller.updateStartMarker(v, ui.scene.start.y, ui.scene.start.theta)
                }
              />
              <NumericField
                label="Y (m)"
                value={ui.scene.start.y}
                step={0.1}
                disabled={!canEdit}
                onChange={(v) =>
                  controller.updateStartMarker(ui.scene.start.x, v, ui.scene.start.theta)
                }
              />
              <NumericField
                label="θ (°)"
                value={Math.round(radToDeg(ui.scene.start.theta))}
                step={15}
                disabled={!canEdit}
                onChange={(v) =>
                  controller.updateStartMarker(ui.scene.start.x, ui.scene.start.y, degToRad(v))
                }
              />
            </div>
          </div>
        )}

        {ui.selectedObjectId === '__goal__' && (
          <div className="rounded-md border border-[#263147] bg-[#10151f] p-2.5 space-y-2">
            <div className="font-semibold text-[11px] text-emerald-400">Goal Marker</div>
            <div className="grid grid-cols-3 gap-1.5">
              <NumericField
                label="X (m)"
                value={ui.scene.goal.x}
                step={0.1}
                disabled={!canEdit}
                onChange={(v) =>
                  controller.updateGoalMarker(v, ui.scene.goal.y, ui.scene.goal.radius)
                }
              />
              <NumericField
                label="Y (m)"
                value={ui.scene.goal.y}
                step={0.1}
                disabled={!canEdit}
                onChange={(v) =>
                  controller.updateGoalMarker(ui.scene.goal.x, v, ui.scene.goal.radius)
                }
              />
              <NumericField
                label="Rad (m)"
                value={ui.scene.goal.radius}
                min={OBJECT_DEFAULTS.goalMarker.minRadius}
                max={OBJECT_DEFAULTS.goalMarker.maxRadius}
                step={0.05}
                disabled={!canEdit}
                onChange={(v) =>
                  controller.updateGoalMarker(ui.scene.goal.x, ui.scene.goal.y, v)
                }
              />
            </div>
          </div>
        )}
      </AccordionSection>

      {/* 3. ENVIRONMENT TOOLS */}
      <AccordionSection title="Environment Tools" defaultOpen={false}>
        <div className="grid grid-cols-2 gap-2">
          <NumericField
            label="Width (m)"
            value={ui.scene.arena.width}
            min={ARENA_DEFAULTS.minSize}
            max={ARENA_DEFAULTS.maxSize}
            step={ARENA_DEFAULTS.sizeStep}
            disabled={!canEdit}
            onChange={(v) => controller.setArenaSize(v, ui.scene.arena.depth)}
          />
          <NumericField
            label="Depth (m)"
            value={ui.scene.arena.depth}
            min={ARENA_DEFAULTS.minSize}
            max={ARENA_DEFAULTS.maxSize}
            step={ARENA_DEFAULTS.sizeStep}
            disabled={!canEdit}
            onChange={(v) => controller.setArenaSize(ui.scene.arena.width, v)}
          />
        </div>

        <div className="space-y-1.5 pt-1">
          <ToggleRow
            label="Show floor grid"
            checked={ui.gridVisible}
            onChange={(v) => controller.setGridVisible(v)}
          />
          <ToggleRow
            label="Snap to 0.05 m grid"
            checked={ui.snapEnabled}
            onChange={(v) => controller.setSnapEnabled(v)}
          />
          <ToggleRow
            label="Show axes helper"
            checked={ui.axesVisible}
            onChange={(v) => controller.setAxesVisible(v)}
          />
        </div>

        <div className="space-y-1">
          <div className="text-[11px] text-[#94a3b8]">Collision response</div>
          <div className="grid grid-cols-2 gap-1 rounded-md border border-[#222a3a] bg-[#0f131c] p-0.5">
            {(['slide', 'stop'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => controller.setCollisionMode(mode)}
                className={`rounded py-1 text-[11px] font-medium capitalize transition-colors ${
                  ui.collisionMode === mode
                    ? 'bg-[#3b82f6] text-white'
                    : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#252e40] bg-[#181e2c] px-2 py-1.5 text-[11px] font-medium text-[#d6deeb] hover:bg-[#222a3d]"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#252e40] bg-[#181e2c] px-2 py-1.5 text-[11px] font-medium text-[#d6deeb] hover:bg-[#222a3d]"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        <button
          type="button"
          onClick={() => controller.clearAllObjects()}
          disabled={!canEdit || ui.scene.objects.length === 0}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-red-500/30 bg-red-500/10 py-1.5 text-[11px] font-medium text-red-300 hover:bg-red-500/20 disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear All Objects
        </button>
      </AccordionSection>

      {/* 4. ROBOT PLATFORM SELECTION */}
      <AccordionSection title="Robot Platform" defaultOpen={false}>
        <div className="space-y-1.5">
          <div className="rounded-md border border-[#3b82f6] bg-[#1a253b] px-2.5 py-2">
            <div className="font-medium text-white">Differential-Drive Rover</div>
            <div className="text-[11px] text-[#93c5fd]">Active platform · 2-wheel + caster</div>
          </div>
          {['4-Wheel Rover', 'Line Follower', 'Robotic Arm'].map((name) => (
            <div
              key={name}
              aria-disabled="true"
              className="flex items-center justify-between rounded-md border border-[#1f2636] bg-[#10141e] px-2.5 py-2 text-[#64748b]"
            >
              <span>{name}</span>
              <span className="text-[10px]">Coming soon</span>
            </div>
          ))}
        </div>
      </AccordionSection>
    </div>
  );
};

interface NumericFieldProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

const NumericField: React.FC<NumericFieldProps> = ({
  label,
  value,
  min,
  max,
  step = 0.05,
  disabled,
  onChange,
}) => (
  <label className="block space-y-1">
    <span className="block text-[10px] text-[#8d9cb5]">{label}</span>
    <input
      type="number"
      value={Number(value.toFixed(3))}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onChange={(e) => {
        const parsed = parseFloat(e.target.value);
        if (Number.isFinite(parsed)) onChange(parsed);
      }}
      className="w-full rounded border border-[#263044] bg-[#161c29] px-2 py-1 font-mono text-xs text-[#e8ecf3] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
    />
  </label>
);

const ToggleRow: React.FC<{
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <label className="flex cursor-pointer items-center justify-between py-0.5 text-xs text-[#cbd5e1]">
    <span>{label}</span>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-3.5 w-3.5 accent-[#3b82f6]"
    />
  </label>
);
