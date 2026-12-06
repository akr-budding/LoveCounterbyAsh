import { useCallback, useEffect, useState } from 'react';
import { THEME_KEY } from '../config.js';
import { writeValue } from '../utils/storage.js';

const THEME_COLORS = { light: '#ffe3ee', dark: '#1d0f24' };

/** Soft pink (default) or dark romance theme, remembered across visits. */
export function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
    writeValue(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((current) => (current === 'dark' ? 'light' : 'dark')), []);

  return { theme, toggleTheme };
}
