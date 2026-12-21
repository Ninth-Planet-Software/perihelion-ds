/** light and dark set data-theme on <html>; system removes it, so the OS decides. */
export type ThemeChoice = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'perihelion-theme';

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === 'light' || value === 'dark' || value === 'system';
}

/** The theme the page is showing now, read from <html data-theme>. */
export function currentThemeChoice(): ThemeChoice {
  if (typeof document === 'undefined') return 'system';
  const theme = document.documentElement.dataset.theme;
  return theme === 'light' || theme === 'dark' ? theme : 'system';
}

export function applyThemeChoice(choice: ThemeChoice) {
  const rootElement = document.documentElement;
  if (choice === 'system') {
    delete rootElement.dataset.theme;
  } else {
    rootElement.dataset.theme = choice;
  }
}

/**
 * A script for the top of <head>. It applies the saved theme before the page
 * first paints, so a dark-theme visitor doesn't see a flash of light.
 * In Next.js: <script dangerouslySetInnerHTML={{ __html: themeScript() }} />
 */
export function themeScript(storageKey = THEME_STORAGE_KEY) {
  return `(function(){try{var theme=localStorage.getItem(${JSON.stringify(
    storageKey
  )});if(theme==='light'||theme==='dark'){document.documentElement.dataset.theme=theme;}}catch(error){}})();`;
}
