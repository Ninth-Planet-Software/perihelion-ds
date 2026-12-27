// The package's server-safe entry, perihelion-ds/theme. It holds the theme
// helpers, which don't use React, and is built without "use client", so a
// React Server Component (such as a Next.js root layout) can call
// themeScript(). The package root exports them too, for client code.
export {
  applyThemeChoice,
  currentThemeChoice,
  THEME_STORAGE_KEY,
  themeScript,
  type ThemeChoice,
} from '@util/theme';
