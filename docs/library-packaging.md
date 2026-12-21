# Library Packaging Guide

How to configure this repo so components can be built, packaged, and imported into other projects.

## 1. Create a barrel entry point

Everything consumers can import lives in `src/index.ts`. Add each component as you build it:

```ts
// src/index.ts
export { Button } from './components/Button/Button';
export type { ButtonProps } from './components/Button/Button';
```

Move actual components out of `src/stories/` into `src/components/<Name>/` — keep the `.stories.tsx` file co-located there too. The `src/stories/` Storybook scaffold can be deleted once components are migrated.

## 2. Switch Vite to library mode

Update `vite.config.ts` with a `build.lib` block:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

const dirname =
  typeof __dirname !== 'undefined'
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: path.resolve(dirname, 'src/index.ts'),
      formats: ['es', 'cjs'],
      fileName: (format) => `index.${format === 'es' ? 'mjs' : 'cjs'}`,
    },
    rollupOptions: {
      // don't bundle react — consumers provide it
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
  },
  test: {
    /* keep existing test config unchanged */
  },
});
```

## 3. Update package.json

```json
{
  "name": "@ninthplanet/perihelion-ds",
  "version": "0.1.0",
  "private": false,
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs",
      "types": "./dist/index.d.ts"
    },
    "./styles": "./dist/style.css"
  },
  "files": ["dist"],
  "peerDependencies": {
    "react": ">=18",
    "react-dom": ">=18"
  }
}
```

Update the `build` script to emit type declarations:

```json
{
  "build": "tsc -b && vite build"
}
```

In `tsconfig.app.json`, ensure `"declaration": true` and `"declarationDir": "dist"` are set, and that `"noEmit"` is removed or set to `false` so `tsc` writes `.d.ts` files to `dist/`.

## 4. CSS strategy

Vite emits a `dist/style.css`. Consumers import it once in their app entry:

```ts
import '@ninthplanet/perihelion-ds/styles';
```

For zero-import styles (automatically applied), CSS-in-JS or vanilla-extract are options — but plain CSS files are the simplest starting point.

## Component directory structure

```
src/
  index.ts                        ← barrel — re-exports everything
  components/
    Button/
      Button.tsx
      Button.stories.tsx
      button.css
    Header/
      Header.tsx
      Header.stories.tsx
      header.css
```

## Workflow

1. Build a component in `src/components/<Name>/`
2. Export it from `src/index.ts`
3. Write its story in `src/components/<Name>/<Name>.stories.tsx`
4. `pnpm build` — verify the package builds cleanly
5. `pnpm pack` — inspect the tarball before ever publishing

Storybook (`pnpm storybook`) imports directly from source and is independent of the library build — no rebuild needed to see changes in Storybook.

## Deploying Storybook as a public website

No separate repo is needed — this repo produces two independent outputs:

| Output            | Command                | Directory           | Purpose                                 |
| ----------------- | ---------------------- | ------------------- | --------------------------------------- |
| Component library | `pnpm build`           | `dist/`             | Published to npm, imported by consumers |
| Storybook site    | `pnpm build-storybook` | `storybook-static/` | Static site for public documentation    |

`storybook-static/` is a self-contained HTML/JS/CSS site deployable to any static host.

### Deploying to Vercel

Link this repo to a Vercel project and set:

- **Build command:** `pnpm build-storybook`
- **Output directory:** `storybook-static`

Vercel will deploy the Storybook site on every push. The library build and the Storybook deployment are completely independent — deploying the docs site does not publish the npm package.
