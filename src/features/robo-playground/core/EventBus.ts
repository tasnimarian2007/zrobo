import type {
  ContactInfo,
  MissionStateSnapshot,
  SensorReading,
  SimStatus,
} from './types';

export interface EngineEventMap {
  statusChanged: { status: SimStatus; estop: boolean };
  collision: {
    simTime: number;
    tick: number;
    objectId: string;
    contacts: ContactInfo[];
    collisionCount: number;
  };
  sensorReading: {
    reading: SensorReading;
  };
  missionProgress: {
    mission: MissionStateSnapshot;
  };
  missionCompleted: {
    missionId: string;
    metrics: { simTime: number; collisionCount: number; pathLengthM: number };
  };
  missionFailed: {
    missionId: string;
    reason: string;
  };
  sceneChanged: {
    reason: string;
    objectId?: string;
  };
  log: {
    level: 'info' | 'warn' | 'error';
    simTime: number;
    message: string;
  };
  slowdown: {
    simTime: number;
    message: string;
  };
  error: {
    tick: number;
    simTime: number;
    message: string;
  };
}

export type EngineEventName = keyof EngineEventMap;
type Listener<K extends EngineEventName> = (payload: EngineEventMap[K]) => void;

export class EventBus {
  private listeners = new Map<EngineEventName, Set<Listener<EngineEventName>>>();

  on<K extends EngineEventName>(event: K, listener: Listener<K>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as Listener<EngineEventName>);
    return () => {
      set?.delete(listener as Listener<EngineEventName>);
    };
  }

  emit<K extends EngineEventName>(event: K, payload: EngineEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set || set.size === 0) return;
    for (const listener of Array.from(set)) {
      listener(payload);
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}
