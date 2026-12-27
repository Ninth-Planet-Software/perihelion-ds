import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  applyThemeChoice,
  currentThemeChoice,
  isThemeChoice,
  THEME_STORAGE_KEY,
  type ThemeChoice,
} from '@util/theme';

const pageThemeListeners = new Set<() => void>();

/** Calls onChange whenever data-theme on <html> changes, whoever changes it. */
function subscribeToPageTheme(onChange: () => void) {
  pageThemeListeners.add(onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  return () => {
    pageThemeListeners.delete(onChange);
    observer.disconnect();
  };
}

/**
 * Applies a choice and tells every toggle at once. The observer would tell
 * them too, but a moment later, after React has put a clicked radio back.
 */
function applyAndNotify(choice: ThemeChoice) {
  applyThemeChoice(choice);
  pageThemeListeners.forEach((onChange) => onChange());
}

/** The server can't see <html data-theme>, so the choice isn't known yet. */
const unknownOnServer = () => null;

/**
 * The theme choice the page shows, read from <html data-theme>, or null
 * while it isn't known: on the server, and in the first browser render
 * after server rendering, so that render matches the server's HTML. React
 * then renders again with the real choice. Without server rendering, the
 * first render already has it. A new choice is applied and saved, and other
 * tabs follow along.
 */
export function usePageThemeChoice(storageKey = THEME_STORAGE_KEY) {
  const themeChoice: ThemeChoice | null = useSyncExternalStore(
    subscribeToPageTheme,
    currentThemeChoice,
    unknownOnServer
  );

  // Applying the choice changes data-theme, which updates themeChoice.
  const chooseTheme = useCallback(
    (choice: ThemeChoice) => {
      applyAndNotify(choice);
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
      applyAndNotify(isThemeChoice(event.newValue) ? event.newValue : 'system');
    }
    window.addEventListener('storage', followOtherTabs);
    return () => window.removeEventListener('storage', followOtherTabs);
  }, [storageKey]);

  return [themeChoice, chooseTheme] as const;
}

/**
 * The visitor's theme choice, and a function to change it, like useState.
 * It reads what the page shows (themeScript sets that from storage before
 * paint), and a new choice is applied and saved. Other tabs follow along.
 * With server rendering, it's 'system' on the server and in the first
 * browser render, so hydration matches, then the real choice.
 */
export function useThemeChoice(storageKey = THEME_STORAGE_KEY) {
  const [themeChoice, chooseTheme] = usePageThemeChoice(storageKey);
  return [themeChoice ?? 'system', chooseTheme] as const;
}
