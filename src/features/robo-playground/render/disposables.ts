export interface Disposable {
  dispose(): void;
}

/**
 * Tracks all allocated Three.js geometries, materials, textures, and render targets
 * so every resource is reliably disposed on deletion or unmount (Section 12.6).
 */
export class DisposableRegistry {
  private items = new Set<Disposable>();

  track<T extends Disposable>(item: T): T {
    this.items.add(item);
    return item;
  }

  untrackAndDispose(item: Disposable | null | undefined): void {
    if (!item) return;
    this.items.delete(item);
    item.dispose();
  }

  disposeAll(): void {
    for (const item of Array.from(this.items)) {
      try {
        item.dispose();
      } catch {
        // ignore double-dispose edge cases
      }
    }
    this.items.clear();
  }

  get count(): number {
    return this.items.size;
  }
}
