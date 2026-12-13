import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  Keyboard,
  Move,
  OctagonAlert,
  RotateCw,
  Square,
} from 'lucide-react';
import {
  HANDLED_KEY_CODES,
  isEditableEventTarget,
  KEY_CODE_TO_ACTION,
} from '../config/keymap';
import type { PlaygroundController } from '../controller/PlaygroundController';
import type { DriveInput } from '../core/types';
import type { CameraMode } from '../render/CameraRig';
import { usePlaygroundUI, useTelemetrySnapshot } from './useTelemetry';

interface ViewportHostProps {
  controller: PlaygroundController;
  isMobile: boolean;
  onClearMobileDrawer?: () => void;
}

const LiveUltrasonicHUD: React.FC<{ controller: PlaygroundController }> = ({ controller }) => {
  const snap = useTelemetrySnapshot(controller);
  const reading = snap.sensors['us1'];
  if (!reading) return null;

  let display = '—';
  let tone = 'text-[#94a3b8]';
  if (reading.status === 'OK' && reading.distanceM !== null) {
    display = `${reading.distanceM.toFixed(3)} m`;
    tone = 'text-[#60a5fa]';
  } else if (reading.status === 'OUT_OF_RANGE') {
    display = 'OUT OF RANGE';
    tone = 'text-[#94a3b8]';
  } else if (reading.status === 'TOO_CLOSE') {
    display = 'TOO CLOSE';
    tone = 'text-amber-400';
  } else if (reading.status === 'DISABLED') {
    display = 'DISABLED';
    tone = 'text-[#64748b]';
  }

  return (
    <div className="flex items-center gap-2 rounded-md border border-[#263044] bg-[#111622]/92 px-2.5 py-1 text-xs font-mono tabular-nums">
      <span className="text-[#94a3b8] font-sans font-medium">Ultrasonic</span>
      <span className="text-[#475569]" aria-hidden="true">
        ·
      </span>
      <span className={`font-semibold ${tone}`}>{display}</span>
      <span className="text-[10px] font-semibold text-amber-300/90 border border-amber-500/30 bg-amber-500/10 px-1 rounded">
        SIM
      </span>
    </div>
  );
};

export const ViewportHost: React.FC<ViewportHostProps> = ({
  controller,
  isMobile,
}) => {
  const ui = usePlaygroundUI(controller);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const [controlsFocused, setControlsFocused] = useState(false);

  // Mount Three.js renderer once into isolated empty canvas host div
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;
    controller.mountViewport(host);
    return () => {
      pressedKeysRef.current.clear();
      controller.setDriveInput({ forward: 0, turn: 0 });
      controller.unmountViewport();
    };
  }, [controller]);

  const computeAndSendDriveInput = useCallback(() => {
    const keys = pressedKeysRef.current;
    let forward = 0;
    let turn = 0;
    for (const code of keys) {
      const action = KEY_CODE_TO_ACTION[code];
      if (action === 'forward') forward += 1;
      else if (action === 'backward') forward -= 1;
      else if (action === 'left') turn += 1;
      else if (action === 'right') turn -= 1;
    }
    const clamped: DriveInput = {
      forward: forward > 0 ? 1 : forward < 0 ? -1 : 0,
      turn: turn > 0 ? 1 : turn < 0 ? -1 : 0,
    };
    controller.setDriveInput(clamped);
  }, [controller]);

  const clearAllKeys = useCallback(() => {
    if (pressedKeysRef.current.size > 0) {
      pressedKeysRef.current.clear();
      controller.setDriveInput({ forward: 0, turn: 0 });
    }
  }, [controller]);

  // Clear stuck keys if tab is hidden
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        clearAllKeys();
        setControlsFocused(false);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [clearAllKeys]);

  // Focus-scoped key handlers attached ONLY to the viewport container (never window!)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (isEditableEventTarget(e.target)) return;

    if (e.code === 'Delete' || e.code === 'Backspace') {
      if (ui.selectedObjectId && controller.canEditScene()) {
        e.preventDefault();
        controller.deleteSelectedObject();
      }
      return;
    }

    if (!HANDLED_KEY_CODES.has(e.code)) return;
    e.preventDefault();

    const action = KEY_CODE_TO_ACTION[e.code];
    if (action === 'estop') {
      if (!e.repeat) {
        controller.toggleEstop();
      }
      return;
    }

    if (!pressedKeysRef.current.has(e.code)) {
      pressedKeysRef.current.add(e.code);
      computeAndSendDriveInput();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!HANDLED_KEY_CODES.has(e.code)) return;
    if (pressedKeysRef.current.delete(e.code)) {
      computeAndSendDriveInput();
    }
  };

  const handleBlur = () => {
    setControlsFocused(false);
    clearAllKeys();
  };

  const handlePointerDownContainer = () => {
    containerRef.current?.focus({ preventScroll: true });
  };

  // Mobile floating D-pad pointer handlers
  const handleMobilePadDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    input: DriveInput
  ) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    controller.setDriveInput(input);
  };

  const handleMobilePadUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    controller.setDriveInput({ forward: 0, turn: 0 });
  };

  if (!ui.webglSupported) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#0d1118] p-6">
        <div className="max-w-md rounded-lg border border-[#263044] bg-[#141923] p-6 text-center">
          <AlertTriangle className="mx-auto mb-3 h-7 w-7 text-amber-400" />
          <h2 className="text-base font-semibold text-[#f1f5f9] mb-2">
            WebGL is unavailable in this browser
          </h2>
          <p className="text-sm text-[#94a3b8] leading-relaxed">
            ZRobo Robotics Playground requires WebGL hardware or software rendering. Please enable
            WebGL in your browser settings or open this lab in a modern desktop browser.
          </p>
        </div>
      </div>
    );
  }

  const canEdit = controller.canEditScene();
  const cameraModes: Array<{ id: CameraMode; label: string }> = [
    { id: 'orbit', label: 'Orbit' },
    { id: 'top', label: 'Top' },
    { id: 'follow', label: 'Follow' },
  ];

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="application"
      aria-label="3D Robotics Arena Viewport. Click to focus and drive with WASD or arrow keys, Space for Emergency Stop."
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onFocus={() => setControlsFocused(true)}
      onBlur={handleBlur}
      onPointerDown={handlePointerDownContainer}
      className={`relative h-full w-full overflow-hidden bg-[#0d1118] outline-none ${
        controlsFocused ? 'ring-1 ring-inset ring-[#3b82f6]/60' : ''
      }`}
    >
      {/* Dedicated empty Three.js WebGL canvas mount container */}
      <div ref={canvasHostRef} className="h-full w-full" />

      {/* Top-Left Overlay: Camera presets + Gizmo mode when editing selected object */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto flex items-center rounded-md border border-[#263044] bg-[#111622]/92 p-0.5">
          <Camera className="mx-1.5 h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
          {cameraModes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                controller.setCameraMode(m.id);
              }}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                ui.cameraMode === m.id
                  ? 'bg-[#3b82f6] text-white'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {ui.selectedObjectId && canEdit && (
          <div className="pointer-events-auto flex items-center rounded-md border border-[#263044] bg-[#111622]/92 p-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                controller.setGizmoMode('translate');
              }}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                ui.gizmoMode === 'translate'
                  ? 'bg-[#3b82f6] text-white'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              <Move className="h-3 w-3" />
              Move
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                controller.setGizmoMode('rotate');
              }}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                ui.gizmoMode === 'rotate'
                  ? 'bg-[#3b82f6] text-white'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              <RotateCw className="h-3 w-3" />
              Rotate
            </button>
          </div>
        )}
      </div>

      {/* Top-Right Overlay: Controls-active state + Live SIM ultrasonic readout */}
      <div className="pointer-events-none absolute top-3 right-3 z-10 flex flex-col items-end gap-1.5">
        <div
          className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
            controlsFocused
              ? 'border-[#3b82f6]/60 bg-[#111c33]/92 text-[#93c5fd]'
              : 'border-[#263044] bg-[#111622]/92 text-[#94a3b8]'
          }`}
        >
          <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{controlsFocused ? 'Controls active' : 'Click to control'}</span>
        </div>

        <LiveUltrasonicHUD controller={controller} />
      </div>

      {/* Top-Center Non-blocking Banners: Reachability Warning / Toast */}
      <div className="pointer-events-none absolute top-14 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1.5 w-max max-w-[90%]">
        {ui.reachabilityWarning && (
          <div className="flex items-center gap-2 rounded-md border border-amber-500/40 bg-[#1d170c]/95 px-3 py-1.5 text-xs font-medium text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>{ui.reachabilityWarning}</span>
          </div>
        )}
        {ui.toastMessage && (
          <div className="pointer-events-auto flex items-center gap-2 rounded-md border border-[#33415c] bg-[#141b29]/95 px-3 py-1.5 text-xs font-medium text-[#e8ecf3]">
            <span>{ui.toastMessage}</span>
          </div>
        )}
      </div>

      {/* Bottom-Left Orientation Legend (matches Section 4.1 normative mapping) */}
      {!isMobile && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-md border border-[#232b3b] bg-[#111622]/88 px-2.5 py-1 text-[11px] text-[#94a3b8] font-mono">
          <span>Sim +x → right</span>
          <span className="mx-1.5 text-[#3b475e]">·</span>
          <span>Sim +y → away</span>
          <span className="mx-1.5 text-[#3b475e]">·</span>
          <span className="text-red-400">X</span>
          <span className="mx-1 text-[#3b475e]">/</span>
          <span className="text-blue-400">Z</span>
        </div>
      )}

      {/* Mobile (<768px) Floating D-Pad & E-Stop (56px touch targets, Section 15) */}
      {isMobile && (
        <>
          <div className="pointer-events-auto absolute bottom-4 left-4 z-20 grid grid-cols-3 gap-1.5">
            <div />
            <button
              type="button"
              aria-label="Drive forward"
              onPointerDown={(e) => handleMobilePadDown(e, { forward: 1, turn: 0 })}
              onPointerUp={handleMobilePadUp}
              onPointerCancel={handleMobilePadUp}
              onLostPointerCapture={handleMobilePadUp}
              className="flex h-14 w-14 items-center justify-center rounded-lg border border-[#33415c] bg-[#141a26]/88 text-[#e8ecf3] active:bg-[#3b82f6] touch-none"
            >
              <ArrowUp className="h-6 w-6" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Rotate left"
              onPointerDown={(e) => handleMobilePadDown(e, { forward: 0, turn: 1 })}
              onPointerUp={handleMobilePadUp}
              onPointerCancel={handleMobilePadUp}
              onLostPointerCapture={handleMobilePadUp}
              className="flex h-14 w-14 items-center justify-center rounded-lg border border-[#33415c] bg-[#141a26]/88 text-[#e8ecf3] active:bg-[#3b82f6] touch-none"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              aria-label="Stop robot"
              onClick={(e) => {
                e.stopPropagation();
                controller.stopMotors();
              }}
              className="flex h-14 w-14 items-center justify-center rounded-lg border border-[#33415c] bg-[#141a26]/88 text-[#cbd5e1] active:bg-[#2a3346] touch-none"
            >
              <Square className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Rotate right"
              onPointerDown={(e) => handleMobilePadDown(e, { forward: 0, turn: -1 })}
              onPointerUp={handleMobilePadUp}
              onPointerCancel={handleMobilePadUp}
              onLostPointerCapture={handleMobilePadUp}
              className="flex h-14 w-14 items-center justify-center rounded-lg border border-[#33415c] bg-[#141a26]/88 text-[#e8ecf3] active:bg-[#3b82f6] touch-none"
            >
              <ArrowRight className="h-6 w-6" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Drive backward"
              onPointerDown={(e) => handleMobilePadDown(e, { forward: -1, turn: 0 })}
              onPointerUp={handleMobilePadUp}
              onPointerCancel={handleMobilePadUp}
              onLostPointerCapture={handleMobilePadUp}
              className="flex h-14 w-14 items-center justify-center rounded-lg border border-[#33415c] bg-[#141a26]/88 text-[#e8ecf3] active:bg-[#3b82f6] touch-none"
            >
              <ArrowDown className="h-6 w-6" />
            </button>
            <div />
          </div>

          <button
            type="button"
            aria-label={ui.snapshot.estop ? 'Release emergency stop' : 'Engage emergency stop'}
            onClick={(e) => {
              e.stopPropagation();
              controller.toggleEstop();
            }}
            className={`pointer-events-auto absolute bottom-4 right-4 z-20 flex h-14 w-14 flex-col items-center justify-center rounded-lg border text-[10px] font-bold touch-none ${
              ui.snapshot.estop
                ? 'border-red-400 bg-red-600 text-white'
                : 'border-red-500/60 bg-red-950/90 text-red-200'
            }`}
          >
            <OctagonAlert className="h-5 w-5 mb-0.5" />
            <span>{ui.snapshot.estop ? 'RELEASE' : 'E-STOP'}</span>
          </button>
        </>
      )}

      {/* WebGL Context Lost Overlay */}
      {ui.webglContextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0d1118]/92 p-6">
          <div className="rounded-lg border border-[#263044] bg-[#141923] px-5 py-4 text-center">
            <p className="text-sm font-medium text-[#e8ecf3]">
              Graphics context lost — reloading scene
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
