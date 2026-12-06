import { useCallback, useState } from 'react';
import { readValue, writeValue } from '../utils/storage.js';

/** A string choice (e.g. sort order) restricted to `allowed`, remembered in localStorage. */
export function usePersistentChoice(key, allowed, fallback) {
  const [value, setValue] = useState(() => {
    const stored = readValue(key);
    return allowed.includes(stored) ? stored : fallback;
  });

  const update = useCallback(
    (next) => {
      if (!allowed.includes(next)) return;
      setValue(next);
      writeValue(key, next);
    },
    [allowed, key],
  );

  return [value, update];
}
