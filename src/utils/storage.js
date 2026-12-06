import { createId } from './id.js';
import { isValidDateString, isValidTimeString, normalizeTime } from './dateUtils.js';

export const EVENTS_KEY = 'lovecounter.events.v1';
export const CORRUPT_BACKUP_KEY = 'lovecounter.events.corrupt-backup';
export const STORAGE_VERSION = 1;

export const MAX_TITLE_LENGTH = 80;
export const MAX_NOTES_LENGTH = 2000;

/**
 * Returns window.localStorage / sessionStorage if it can actually be used.
 * Some browsers (private modes, blocked cookies) throw on access or on write.
 */
export function getBrowserStorage(kind = 'localStorage') {
  try {
    if (typeof window === 'undefined') return null;
    const storage = window[kind];
    const probe = '__lovecounter_probe__';
    storage.setItem(probe, probe);
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

/** Reads a small string value; never throws. */
export function readValue(key, kind = 'localStorage') {
  try {
    return getBrowserStorage(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** Writes a small string value (or removes it when value is null); never throws. */
export function writeValue(key, value, kind = 'localStorage') {
  try {
    const storage = getBrowserStorage(kind);
    if (!storage) return false;
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

const finiteOr = (value, fallback) => (Number.isFinite(value) ? value : fallback);

/** Validates one stored memory; returns a clean copy or null if it is unusable. */
export function sanitizeEvent(raw, now = Date.now()) {
  if (!raw || typeof raw !== 'object') return null;
  const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, MAX_TITLE_LENGTH) : '';
  const date = typeof raw.date === 'string' ? raw.date.trim() : '';
  const time = normalizeTime(raw.time);
  // Time is optional ("" = no time); when present it must be valid.
  if (!title || !isValidDateString(date) || (time && !isValidTimeString(time))) return null;

  const createdAt = finiteOr(raw.createdAt, now);
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : createId(),
    title,
    date,
    time,
    notes: typeof raw.notes === 'string' ? raw.notes.trim().slice(0, MAX_NOTES_LENGTH) : '',
    createdAt,
    updatedAt: finiteOr(raw.updatedAt, createdAt),
  };
}

/** Cleans a list of memories, dropping broken entries and duplicate ids. */
export function sanitizeEventList(list, now = Date.now()) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const clean = [];
  for (const raw of list) {
    const event = sanitizeEvent(raw, now);
    if (!event) continue;
    if (seen.has(event.id)) event.id = createId();
    seen.add(event.id);
    clean.push(event);
  }
  return clean;
}

/** Accepts the current `{ version, events }` shape or a bare array. */
function extractList(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === 'object' && Array.isArray(parsed.events)) return parsed.events;
  return null;
}

/**
 * Loads memories from storage.
 * status: 'ok' | 'empty' | 'repaired' (some entries dropped) |
 *         'corrupted' (unreadable; raw copy kept) | 'unavailable'
 */
export function loadEvents(storage = getBrowserStorage()) {
  if (!storage) return { events: [], status: 'unavailable' };

  let raw;
  try {
    raw = storage.getItem(EVENTS_KEY);
  } catch {
    return { events: [], status: 'unavailable' };
  }
  if (raw === null || raw === undefined || raw === '') return { events: [], status: 'empty' };

  const keepBackup = () => {
    try {
      storage.setItem(CORRUPT_BACKUP_KEY, raw);
    } catch {
      /* nothing more we can do */
    }
  };

  let list;
  try {
    list = extractList(JSON.parse(raw));
  } catch {
    list = null;
  }
  if (!list) {
    keepBackup();
    return { events: [], status: 'corrupted' };
  }

  const events = sanitizeEventList(list);
  if (events.length < list.length) {
    keepBackup();
    return { events, status: 'repaired' };
  }
  return { events, status: 'ok' };
}

/** Saves memories; returns false if the browser refused (quota, privacy mode). */
export function saveEvents(events, storage = getBrowserStorage()) {
  if (!storage) return false;
  try {
    storage.setItem(EVENTS_KEY, JSON.stringify({ version: STORAGE_VERSION, events }));
    return true;
  } catch {
    return false;
  }
}

/** JSON text for a downloadable backup file. */
export function createBackupJson(events, now = new Date()) {
  return JSON.stringify(
    { app: 'LoveCounter', version: STORAGE_VERSION, exportedAt: now.toISOString(), events },
    null,
    2,
  );
}

/** Parses a backup file's text. Throws a friendly Error if it is not a backup. */
export function parseBackupJson(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("That file isn't a LoveCounter backup.");
  }
  const list = extractList(parsed);
  if (!list) throw new Error("That file isn't a LoveCounter backup.");
  const events = sanitizeEventList(list);
  if (list.length > 0 && events.length === 0) {
    throw new Error('No readable memories were found in that file.');
  }
  return events;
}

/** Merges imported memories into the current list (same id → imported copy wins). */
export function mergeEvents(current, incoming) {
  const byId = new Map(current.map((event) => [event.id, event]));
  let added = 0;
  let updated = 0;
  for (const event of incoming) {
    if (byId.has(event.id)) updated += 1;
    else added += 1;
    byId.set(event.id, event);
  }
  return { events: [...byId.values()], added, updated };
}
