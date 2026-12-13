/**
 * Physical KeyboardEvent.code → action mapping.
 * Uses KeyboardEvent.code so non-QWERTY layouts (e.g. AZERTY) map by physical position.
 */

export type DriveAction = 'forward' | 'backward' | 'left' | 'right' | 'estop';

export const KEY_CODE_TO_ACTION: Readonly<Record<string, DriveAction>> = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'backward',
  ArrowDown: 'backward',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  Space: 'estop',
};

export const HANDLED_KEY_CODES = new Set<string>(Object.keys(KEY_CODE_TO_ACTION));

export const KEYBOARD_HELP_ITEMS = [
  { keys: 'W / ↑', label: 'Forward' },
  { keys: 'S / ↓', label: 'Backward' },
  { keys: 'A / ←', label: 'Rotate Left' },
  { keys: 'D / →', label: 'Rotate Right' },
  { keys: 'Space', label: 'Emergency Stop' },
] as const;

export function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as HTMLElement;
  const tag = el.tagName?.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.isContentEditable) return true;
  return false;
}
