import { useSyncExternalStore } from 'react';
import type { PlaygroundController, PlaygroundUIState } from '../controller/PlaygroundController';
import type { SimSnapshot } from '../core/types';

/**
 * Subscribes to discrete UI state updates (scene edits, mission progress, logs, settings).
 */
export function usePlaygroundUI(controller: PlaygroundController): PlaygroundUIState {
  return useSyncExternalStore(controller.subscribeUI, controller.getUIState);
}

/**
 * Subscribes ONLY to the throttled (<= 10 Hz) telemetry snapshot so the main layout
 * does not re-render on simulation ticks (Section 3.2 & 6.3).
 */
export function useTelemetrySnapshot(controller: PlaygroundController): SimSnapshot {
  return useSyncExternalStore(
    controller.subscribeTelemetry,
    controller.getTelemetrySnapshot
  );
}
