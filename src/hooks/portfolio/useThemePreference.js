import { useCallback, useEffect, useState } from 'react';

import { DEFAULT_THEME } from '../../lib/portfolio/constants';

const STORAGE_KEY = 'portfolio-theme';

// The boot script in the layout has already applied the stored theme, or the
// system one, before first paint; this only mirrors it in React state. A choice
// is remembered only once the visitor makes one, so until then the page keeps
// following the system.
export function useThemePreference() {
  const [theme, setTheme] = useState(DEFAULT_THEME);

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    if (current === 'light' || current === 'dark') setTheme(current);

    let stored = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
    if (stored) return undefined;

    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = () => {
      const next = query.matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      setTheme(next);
    };
    query.addEventListener('change', follow);
    return () => query.removeEventListener('change', follow);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((previous) => {
      const next = previous === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Private mode: the choice lasts for this visit only.
      }
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
