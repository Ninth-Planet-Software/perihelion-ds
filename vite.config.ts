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

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [
    designTokens(),
    react(),
    dts({ insertTypesEntry: true }),
    patchCssModules(),
  ],
  resolve: {
    alias: {
      '@components': src('components'),
      '@util': src('util'),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      name: 'PerihelionDs',
      formats: ['es', 'umd'],
      fileName: (format) => `perihelion-ds.${format}.js`,
    },
    rollupOptions: {
      external: ['react', 'react-dom'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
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
});
