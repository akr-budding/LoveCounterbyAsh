import { describe, expect, it } from 'vitest';
import { DAY, HOUR } from './dateUtils.js';
import { buildFunFacts, friendlyNumber, shuffle } from './funFacts.js';

const byId = (facts) => Object.fromEntries(facts.map((fact) => [fact.id, fact.text]));

describe('friendlyNumber', () => {
  it('formats small and big numbers kindly', () => {
    expect(friendlyNumber(3284.9)).toBe('3,284');
    expect(friendlyNumber(42_100_000)).toBe('42.1 million');
    expect(friendlyNumber(3_000_000)).toBe('3 million');
    expect(friendlyNumber(1_234_000_000)).toBe('1.2 billion');
    expect(friendlyNumber(415_000_000)).toBe('415 million');
    expect(friendlyNumber(-5)).toBe('0');
  });
});

describe('buildFunFacts', () => {
  it('computes facts for 417 days', () => {
    const facts = byId(buildFunFacts(417 * DAY));
    expect(facts.sunrises).toBe('The sun has risen 417 times on our story.');
    expect(facts['full-moons']).toBe('14 full moons have glowed over us.');
    expect(facts.weekends).toBe('59 weekends have come and gone since then.');
    expect(facts.seasons).toBe('We’ve watched 4 seasons change together.');
    // 417 days × 1440 min × 72 bpm ≈ 43.2 million
    expect(facts.heartbeats).toContain('43.2 million');
  });

  it('keeps facts sensible for a fresh memory', () => {
    const facts = byId(buildFunFacts(5 * HOUR));
    expect(facts.sunrises).toBeUndefined();
    expect(facts['full-moons']).toBeUndefined();
    expect(facts.heartbeats).toContain('21,600');
  });

  it('uses singular words when there is just one', () => {
    const facts = byId(buildFunFacts(30 * DAY));
    expect(facts['full-moons']).toBe('1 full moon has glowed over us.');
    expect(facts.weekends).toBe('4 weekends have come and gone since then.');
  });
});

describe('shuffle', () => {
  it('returns the same items in a new array', () => {
    const list = [1, 2, 3, 4, 5];
    const result = shuffle(list, () => 0);
    expect(result).not.toBe(list);
    expect([...result].sort()).toEqual(list);
  });
});
