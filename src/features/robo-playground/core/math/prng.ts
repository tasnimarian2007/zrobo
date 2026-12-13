/**
 * Deterministic seeded PRNG (mulberry32) for optional simulated sensor noise.
 * Never uses Math.random().
 */
export interface PRNG {
  next(): number;
  nextGaussian(): number;
  reset(seed?: number): void;
  getCallCount(): number;
}

export function createPRNG(initialSeed = 1): PRNG {
  let seed = initialSeed >>> 0;
  let state = seed;
  let calls = 0;

  function next(): number {
    calls += 1;
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function nextGaussian(): number {
    // Box-Muller transform using deterministic uniform samples
    const u1 = Math.max(1e-12, next());
    const u2 = next();
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  }

  function reset(newSeed?: number): void {
    if (typeof newSeed === 'number' && Number.isFinite(newSeed)) {
      seed = newSeed >>> 0;
    }
    state = seed;
    calls = 0;
  }

  function getCallCount(): number {
    return calls;
  }

  return { next, nextGaussian, reset, getCallCount };
}
