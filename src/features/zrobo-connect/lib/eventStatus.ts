import { DerivedEventStatus, OpportunityEvent } from '../types/connect';

/**
 * Deterministic event status derivation per ZRobo Connect Spec §11.3.
 * Never claims registration_open without explicit registration window or override.
 */
export function deriveEventStatus(e: OpportunityEvent, now: Date = new Date()): DerivedEventStatus {
  if (e.isCancelled) return 'cancelled';

  const start = e.startsAt ? new Date(e.startsAt) : null;
  const end = e.endsAt ? new Date(e.endsAt) : start;

  if (end && !Number.isNaN(end.getTime()) && now > end) return 'completed';
  if (start && end && !Number.isNaN(start.getTime()) && now >= start && now <= end) return 'ongoing';

  const regOpens = e.registrationOpensAt ? new Date(e.registrationOpensAt) : null;
  const regDeadline = e.registrationDeadline ? new Date(e.registrationDeadline) : null;
  const regKnown = Boolean(regOpens || regDeadline || e.registrationStatusOverride);

  if (e.registrationStatusOverride === 'open') return 'registration_open';
  if (e.registrationStatusOverride === 'closed') return 'registration_closed';
  if (regDeadline && !Number.isNaN(regDeadline.getTime()) && now > regDeadline) return 'registration_closed';
  if (regOpens && !Number.isNaN(regOpens.getTime()) && now < regOpens) return 'upcoming';

  if (
    regKnown &&
    (!regOpens || now >= regOpens) &&
    (!regDeadline || now <= regDeadline)
  ) {
    return 'registration_open';
  }

  return 'upcoming';
}

export function formatEventStatusLabel(status: DerivedEventStatus): {
  label: string;
  tone: string;
} {
  switch (status) {
    case 'registration_open':
      return { label: 'Registration open', tone: 'text-emerald-700' };
    case 'registration_closed':
      return { label: 'Registration closed', tone: 'text-amber-700' };
    case 'ongoing':
      return { label: 'Ongoing now', tone: 'text-blue-700' };
    case 'completed':
      return { label: 'Completed', tone: 'text-slate-500' };
    case 'cancelled':
      return { label: 'Cancelled', tone: 'text-rose-700' };
    default:
      return { label: 'Upcoming', tone: 'text-slate-700' };
  }
}

export function formatCategoryLabel(value: string): string {
  return value
    .split('_')
    .map((part) => (part.toLowerCase() === 'ai' || part.toLowerCase() === 'iot' || part.toLowerCase() === 'ml'
      ? part.toUpperCase()
      : part.charAt(0).toUpperCase() + part.slice(1)))
    .join(' ');
}

export function formatTimestamp(ts: unknown, fallback = 'Recently'): string {
  if (!ts) return fallback;
  if (typeof ts === 'string') {
    const d = new Date(ts);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    return ts;
  }
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    const d = (ts as { toDate: () => Date }).toDate();
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  return fallback;
}

export function daysUntil(isoDate?: string): number | null {
  if (!isoDate) return null;
  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return null;
  const diffMs = target.getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'project'}-${suffix}`;
}

export function canonicalPairKey(uidA: string, uidB: string): [string, string, string] {
  const [low, high] = uidA < uidB ? [uidA, uidB] : [uidB, uidA];
  return [low, high, `${low}_${high}`];
}

export function safeExternalUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:') return parsed.toString();
    return null;
  } catch {
    return null;
  }
}

export function getHostLabel(url?: string): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
