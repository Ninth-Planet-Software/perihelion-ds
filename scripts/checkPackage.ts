// Checks the built package (dist/) works in React Server Components
// frameworks such as the Next.js App Router. Run after `pnpm build`:
//   pnpm check-package
// It runs under the react-server export condition, as a Server Component
// does, so React here has no createContext, useState or other client APIs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const componentsEntry = new URL('../dist/perihelion-ds.js', import.meta.url);
// Imported by the package's own name, so its exports map is checked too. A
// variable, so type-checking doesn't look for dist/, which it runs before.
const themeEntry = 'perihelion-ds/theme';

const failures: string[] = [];

async function check(description: string, test: () => Promise<void>) {
  try {
    await test();
    console.log(`✓ ${description}`);
  } catch (error) {
    failures.push(description);
    console.error(`✗ ${description}\n  ${(error as Error).message}`);
  }
}

await check('this runs under the react-server condition', async () => {
  const react = await import('react');
  assert.ok(
    !('createContext' in react),
    'React has createContext here, so the theme check below proves nothing. Run with node --conditions=react-server.'
  );
});

await check('dist/perihelion-ds.js starts with "use client"', async () => {
  const source = await readFile(componentsEntry, 'utf8');
  const firstLine = source.split('\n', 1)[0].trim();
  assert.match(
    firstLine,
    /^(['"])use client\1;?$/,
    `Its first line is: ${firstLine}`
  );
});

await check(
  'perihelion-ds/theme imports without React client APIs',
  async () => {
    const theme = await import(themeEntry);
    assert.equal(typeof theme.themeScript(), 'string');
    assert.equal(typeof theme.THEME_STORAGE_KEY, 'string');
    assert.equal(typeof theme.applyThemeChoice, 'function');
    assert.equal(theme.currentThemeChoice(), 'system');
  }
);

if (failures.length > 0) {
  console.error(`\n${failures.length} package check(s) failed.`);
  process.exit(1);
}
