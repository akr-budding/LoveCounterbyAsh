import { useCallback, useSyncExternalStore } from 'react';

/**
 * One shared clock for the whole app.
 *
 * Every live counter subscribes to the same timer instead of creating its own
 * interval. The timer re-aligns to each second boundary (so all counters flip
 * together), starts with the first subscriber and stops when the last one
 * unsubscribes — no leaks when components unmount.
 */
const listeners = new Set();
let now = Date.now();
let timeoutId = null;

function emit() {
  now = Date.now();
  listeners.forEach((listener) => listener());
}

function scheduleNextTick() {
  // A few ms past the boundary so we never land just before it.
  const delay = 1000 - (Date.now() % 1000) + 5;
  timeoutId = setTimeout(() => {
    emit();
    scheduleNextTick();
  }, delay);
}

function handleVisibility() {
  // Background tabs throttle timers; refresh immediately when we come back.
  if (document.visibilityState === 'visible') emit();
}

function start() {
  now = Date.now();
  scheduleNextTick();
  document.addEventListener('visibilitychange', handleVisibility);
}

function stop() {
  clearTimeout(timeoutId);
  timeoutId = null;
  document.removeEventListener('visibilitychange', handleVisibility);
}

function subscribe(listener) {
  listeners.add(listener);
  if (listeners.size === 1) start();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stop();
  };
}

/**
 * Current time in ms, rounded down to `granularityMs`.
 * A component re-renders only when its rounded value changes, so
 * useNow(60_000) re-renders once a minute while sharing the same timer.
 */
export function useNow(granularityMs = 1000) {
  const getSnapshot = useCallback(
    () => Math.floor(now / granularityMs) * granularityMs,
    [granularityMs],
  );
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
