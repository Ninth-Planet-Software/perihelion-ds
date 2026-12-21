import { useCallback, useEffect, useState } from 'react';
import {
  applyThemeChoice,
  currentThemeChoice,
  isThemeChoice,
  THEME_STORAGE_KEY,
  type ThemeChoice,
} from '@util/theme';

/**
 * The visitor's theme choice. It starts from what the page shows (themeScript
 * sets that from storage before paint), and a new choice is applied and saved.
 * Other tabs follow along.
 */
export function useThemeChoice(storageKey = THEME_STORAGE_KEY) {
  const [themeChoice, setThemeChoice] =
    useState<ThemeChoice>(currentThemeChoice);

  const chooseTheme = useCallback(
    (choice: ThemeChoice) => {
      setThemeChoice(choice);
      applyThemeChoice(choice);
      try {
        if (choice === 'system') {
          localStorage.removeItem(storageKey);
        } else {
          localStorage.setItem(storageKey, choice);
        }
      } catch {
        // Storage can be off, e.g. in private browsing; the choice still
        // applies for this visit.
      }
    },
    [storageKey]
  );

  useEffect(() => {
    function followOtherTabs(event: StorageEvent) {
      if (event.key !== storageKey) return;
      const choice = isThemeChoice(event.newValue) ? event.newValue : 'system';
      setThemeChoice(choice);
      applyThemeChoice(choice);
    }
    window.addEventListener('storage', followOtherTabs);
    return () => window.removeEventListener('storage', followOtherTabs);
  }, [storageKey]);

  return [themeChoice, chooseTheme] as const;
}
