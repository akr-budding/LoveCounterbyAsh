import { useCallback, useEffect, useState } from 'react';
import { createId } from '../utils/id.js';
import { normalizeTime } from '../utils/dateUtils.js';
import {
  EVENTS_KEY,
  MAX_NOTES_LENGTH,
  MAX_TITLE_LENGTH,
  loadEvents,
  mergeEvents,
  saveEvents,
} from '../utils/storage.js';

const cleanFields = ({ title, date, time, notes }) => ({
  title: title.trim().slice(0, MAX_TITLE_LENGTH),
  date,
  time: normalizeTime(time),
  notes: (notes ?? '').trim().slice(0, MAX_NOTES_LENGTH),
});

/**
 * All memories, persisted to localStorage.
 * Also keeps several open tabs in sync and reports storage problems.
 */
export function useEvents() {
  const [initial] = useState(loadEvents);
  const [events, setEvents] = useState(initial.events);
  const [saveFailed, setSaveFailed] = useState(false);

  // Persist every change.
  useEffect(() => {
    setSaveFailed(!saveEvents(events));
  }, [events]);

  // Pick up changes made in another tab or window.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === EVENTS_KEY || event.key === null) setEvents(loadEvents().events);
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addEvent = useCallback((fields) => {
    const now = Date.now();
    const event = { id: createId(), ...cleanFields(fields), createdAt: now, updatedAt: now };
    setEvents((list) => [...list, event]);
    return event;
  }, []);

  const updateEvent = useCallback((id, fields) => {
    setEvents((list) =>
      list.map((event) => (event.id === id ? { ...event, ...cleanFields(fields), updatedAt: Date.now() } : event)),
    );
  }, []);

  const deleteEvent = useCallback((id) => {
    setEvents((list) => list.filter((event) => event.id !== id));
  }, []);

  const restoreEvent = useCallback((restored) => {
    setEvents((list) => (list.some((event) => event.id === restored.id) ? list : [...list, restored]));
  }, []);

  const importEvents = useCallback(
    (incoming) => {
      const result = mergeEvents(events, incoming);
      setEvents(result.events);
      return { added: result.added, updated: result.updated };
    },
    [events],
  );

  return {
    events,
    loadStatus: initial.status,
    saveFailed,
    addEvent,
    updateEvent,
    deleteEvent,
    restoreEvent,
    importEvents,
  };
}
