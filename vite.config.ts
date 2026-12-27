/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import dts from 'vite-plugin-dts';
import { patchCssModules } from 'vite-css-modules';
import { buildTokens, tokensDir } from './scripts/buildTokens.ts';
import type { Plugin } from 'vite';

const dirname =
  typeof __dirname !== 'undefined'
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));

const src = (p: string) => path.resolve(dirname, 'src', p);

// Builds design tokens (tokens/**/*.json) into src/styles/generated/ on
// start, and rebuilds when a token file changes during dev/Storybook.
function designTokens(): Plugin {
  const rebuildTokens = () => buildTokens({ quiet: true });
  return {
    name: 'design-tokens',
    buildStart: rebuildTokens,
    configureServer(server) {
      server.watcher.add(tokensDir);
      server.watcher.on('change', (changedFile) => {
        if (changedFile.startsWith(tokensDir)) rebuildTokens();
      });
    },
  };
}

// `vite build` builds the library into dist/. `vite build --mode playground`
// builds the playground page (index.html, src/App.tsx) into
// playground-dist/ instead, as a site that works from any folder.
// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig(({ mode }) => ({
  // Relative asset paths, so the playground works at /playground/.
  base: mode === 'playground' ? './' : '/',
  plugins: [
    designTokens(),
    react(),
    // Types for the package. The root tsconfig only references the others,
    // so point at the app config, and leave out stories and docs pages.
    // .storybook/main.ts removes it from the Storybook build.
    mode !== 'playground' &&
      dts({
        tsconfigPath: './tsconfig.app.json',
        entryRoot: 'src',
        exclude: [
          'src/**/*.stories.tsx',
          'src/foundations/**',
          'src/main.tsx',
          'src/App.tsx',
        ],
      }),
    patchCssModules(),
  ],
  resolve: {
    alias: {
      '@components': src('components'),
      '@util': src('util'),
    },
  },
  build:
    mode === 'playground'
      ? { outDir: 'playground-dist', target: 'es2022' }
      : {
          lib: {
            // Two entries: the components (perihelion-ds) and the theme
            // helpers, which server code can import (perihelion-ds/theme).
            entry: {
              'perihelion-ds': path.resolve(dirname, 'src/index.ts'),
              theme: path.resolve(dirname, 'src/theme.ts'),
            },
            // ES modules only: every current bundler and React framework reads them.
            formats: ['es'],
            fileName: (_format, entryName) => `${entryName}.js`,
            cssFileName: 'styles',
          },
          rollupOptions: {
            // The app supplies these, so there's one copy of each: React (and its
            // JSX runtime, which must match it) and the Lucide icons apps pass in.
            external: [
              /^react($|\/)/,
              /^react-dom($|\/)/,
              /^lucide-react($|\/)/,
            ],
            output: {
              // The components use hooks and context, so in React Server
              // Components frameworks (Next.js App Router) they must run on
              // the client. The bundler drops module-level directives, so
              // put the directive back on the components entry. The theme
              // entry stays without it, so Server Components can call it.
              banner: (chunk) =>
                chunk.isEntry && chunk.name === 'perihelion-ds'
                  ? "'use client';"
                  : '',
            },
          },
          // The package is only the library: never copy a public/ folder into it.
          copyPublicDir: false,
          target: 'es2022',
        },
  test: {
    projects: [
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(dirname, '.storybook'),
          }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [
              {
                browser: 'chromium',
              },
            ],
          },
        },
      },
    ],
  },
  css: {
    modules: {
      localsConvention: 'camelCase',
      generateScopedName: '[name]__[local]___[hash:base64:5]',
    },
  },
}));
