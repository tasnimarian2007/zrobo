export interface MissionResult {
  missionId: string;
  completed: boolean;
  bestSimTimeSec: number;
  collisionCount: number;
  pathLengthM: number;
  completedAtIso: string;
}

export interface MissionProgress {
  missionId: string;
  attempts: number;
  bestResult: MissionResult | null;
}

export interface MissionProgressPort {
  load(missionId: string): Promise<MissionProgress | null>;
  save(missionId: string, result: MissionResult): Promise<void>;
}

/**
 * Default in-memory progress adapter (Section 14.5).
 * No external backend or database endpoints are invented.
 */
export class InMemoryMissionProgressPort implements MissionProgressPort {
  private store = new Map<string, MissionProgress>();

  async load(missionId: string): Promise<MissionProgress | null> {
    return this.store.get(missionId) ?? null;
  }

  async save(missionId: string, result: MissionResult): Promise<void> {
    const existing = this.store.get(missionId);
    const attempts = (existing?.attempts ?? 0) + 1;
    let bestResult = existing?.bestResult ?? null;

    if (
      result.completed &&
      (!bestResult || result.bestSimTimeSec < bestResult.bestSimTimeSec)
    ) {
      bestResult = result;
    }

    this.store.set(missionId, {
      missionId,
      attempts,
      bestResult,
    });
  }
}
