import { describe, expect, it } from 'vitest';
import {
  CORRUPT_BACKUP_KEY,
  EVENTS_KEY,
  createBackupJson,
  loadEvents,
  mergeEvents,
  parseBackupJson,
  sanitizeEvent,
  saveEvents,
} from './storage.js';

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    data,
  };
}

const sample = {
  id: 'a1',
  title: 'First Meet',
  date: '2026-10-15',
  time: '15:00',
  notes: 'Our first meeting. A day I will always remember.',
  createdAt: 1,
  updatedAt: 1,
};

describe('loadEvents / saveEvents', () => {
  it('round-trips memories', () => {
    const storage = memoryStorage();
    expect(saveEvents([sample], storage)).toBe(true);
    expect(loadEvents(storage)).toEqual({ events: [sample], status: 'ok' });
  });

  it('reports empty storage', () => {
    expect(loadEvents(memoryStorage())).toEqual({ events: [], status: 'empty' });
  });

  it('survives corrupted JSON and keeps a backup of it', () => {
    const storage = memoryStorage({ [EVENTS_KEY]: '{not json' });
    expect(loadEvents(storage)).toEqual({ events: [], status: 'corrupted' });
    expect(storage.data.get(CORRUPT_BACKUP_KEY)).toBe('{not json');
  });

  it('survives an unexpected shape', () => {
    const storage = memoryStorage({ [EVENTS_KEY]: '"hello"' });
    expect(loadEvents(storage).status).toBe('corrupted');
  });

  it('drops broken entries but keeps the good ones', () => {
    const storage = memoryStorage({
      [EVENTS_KEY]: JSON.stringify({
        version: 1,
        events: [sample, { title: '', date: '2026-01-01', time: '10:00' }, { title: 'Bad date', date: '2026-02-30', time: '10:00' }, null],
      }),
    });
    const result = loadEvents(storage);
    expect(result.status).toBe('repaired');
    expect(result.events).toEqual([sample]);
    expect(storage.data.has(CORRUPT_BACKUP_KEY)).toBe(true);
  });

  it('accepts a legacy bare array', () => {
    const storage = memoryStorage({ [EVENTS_KEY]: JSON.stringify([sample]) });
    expect(loadEvents(storage).events).toEqual([sample]);
  });

  it('handles unavailable or throwing storage', () => {
    expect(loadEvents(null).status).toBe('unavailable');
    const throwing = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('quota'); } };
    expect(loadEvents(throwing).status).toBe('unavailable');
    expect(saveEvents([sample], throwing)).toBe(false);
  });
});

describe('sanitizeEvent', () => {
  it('trims fields, normalizes time and fills in missing metadata', () => {
    const clean = sanitizeEvent({ title: '  Hello  ', date: '2026-12-06', time: '9:05:00', notes: 42 }, 99);
    expect(clean).toMatchObject({ title: 'Hello', time: '09:05', notes: '', createdAt: 99, updatedAt: 99 });
    expect(typeof clean.id).toBe('string');
  });
});

describe('optional time', () => {
  it('keeps memories saved without a time', () => {
    const clean = sanitizeEvent({ title: 'Our day', date: '2026-02-14', time: '' });
    expect(clean).toMatchObject({ title: 'Our day', time: '' });
    expect(sanitizeEvent({ title: 'Our day', date: '2026-02-14' })).toMatchObject({ time: '' });
  });

  it('still rejects an invalid time', () => {
    expect(sanitizeEvent({ title: 'Our day', date: '2026-02-14', time: '25:99' })).toBeNull();
  });
});

describe('backups', () => {
  it('exports and re-imports memories', () => {
    const json = createBackupJson([sample], new Date('2026-12-06T00:00:00Z'));
    expect(parseBackupJson(json)).toEqual([sample]);
  });

  it('rejects files that are not backups', () => {
    expect(() => parseBackupJson('nope')).toThrow(/backup/);
    expect(() => parseBackupJson('{"foo": 1}')).toThrow(/backup/);
    expect(() => parseBackupJson('[{"title": ""}]')).toThrow(/No readable memories/);
  });

  it('merges by id', () => {
    const updated = { ...sample, title: 'First Meet ♡' };
    const extra = { ...sample, id: 'b2', title: 'First Date' };
    const result = mergeEvents([sample], [updated, extra]);
    expect(result.added).toBe(1);
    expect(result.updated).toBe(1);
    expect(result.events.map((event) => event.title)).toEqual(['First Meet ♡', 'First Date']);
  });
});
