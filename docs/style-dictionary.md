# Style Dictionary — Design Tokens

Style Dictionary takes token definitions in JSON and outputs both CSS custom properties and TypeScript constants from a single source, keeping them in sync automatically.

This is the right approach for this project because components need tokens in two forms:
1. CSS custom properties — used by stylesheets at runtime
2. TypeScript constants/types — used for component prop types

## Setup (done)

`style-dictionary` v5 is installed as a dev dependency.

```
tokens/
  primitive/color.json         ← raw palette: --color-<hue>-<step>
  global/                      ← theme-independent: --font-sans, --font-mono,
                                 --letter-spacing-wide, --radius-sm, --duration-base,
                                 --space-1 … --space-10
  semantic/light/color.json    ← themed roles, light values
  semantic/dark/color.json     ← same roles, dark values
scripts/buildTokens.ts         ← build script (two Style Dictionary runs)
src/styles/generated/          ← build output, gitignored
  tokens.css                   ← primitives, globals + light roles on :root
  tokens-dark.css              ← dark roles
  tokens.js / tokens.d.ts      ← light values as JS constants
src/global.css                 ← imports both CSS files, sets body colours
```

## Two token layers

Token names follow the custom-property naming rules:

- **Primitive** (`tokens/primitive/`): literal palette values named by hue and step, e.g. `--color-gray-800`. These never change with the theme.
- **Global** (`tokens/global/`): theme-independent values such as font stacks, spacing, radius and motion durations. The spacing scale is numbered in 0.25rem steps (`--space-4` = 1rem); use it for padding, margins and gaps. Components may use these directly. `global.css` sets `--duration-base` to `0s` under `prefers-reduced-motion: reduce`.
- **Semantic** (`tokens/semantic/<theme>/`): named for what they style, as `--<context>-<property>`, e.g. `--page-bg-color`, `--body-text-color`. They reference primitives. Each theme defines the same names with different references.

Components use only semantic properties, never `--color-*` directly.

Token files use the DTCG format (`$value`, `$type`, optional `$description`). The JSON path becomes the property name:

```json
// tokens/semantic/light/color.json
{
  "body": {
    "text-color": { "$type": "color", "$value": "{color.gray.800}" }
  }
}
```

### Current palette

Only a neutral `gray` scale (0, 50–950) exists so far. The `accent-*` and `on-accent-*` roles are **placeholders** pointing at neutrals (marked with a `$description`) until the brand palette is chosen. To add the brand, add a hue scale to `tokens/primitive/color.json` and repoint those roles in both themes.

Every text/background pair used by the semantic roles was checked against WCAG AA (4.5:1 for text, 3:1 for `--accent-border-color`) in both themes.

## Themes

`tokens-dark.css` applies the dark roles in two cases:

```css
[data-theme='dark'] { /* dark roles */ }

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) { /* dark roles */ }
}
```

So the OS setting decides by default, and `data-theme="light"` or `"dark"` on `<html>` forces one. Storybook has a **Theme** toolbar menu (System / Light / Dark) that sets this attribute.

## When the build runs

- A `designTokens()` plugin in `vite.config.ts` calls `buildTokens()` when Vite starts. That covers `pnpm dev`, `pnpm storybook`, `pnpm vitest` and `vite build`. It rebuilds whenever a file in `tokens/` changes.
- `pnpm tokens` runs the build on its own.
- `pnpm build` runs `pnpm tokens` first, so the output exists before `tsc -b`.

## Using tokens as component props (not yet implemented)

TypeScript prop types are derived directly from the generated object — adding a token to JSON automatically widens the prop type.

```tsx
import { colorTokens } from '../tokens';

type ColorToken = keyof typeof colorTokens; // 'primary' | 'secondary' | 'danger'

interface ButtonProps {
  color?: ColorToken;
}

export function Button({ color = 'primary' }: ButtonProps) {
  return (
    <button style={{ '--btn-color': `var(--color-${color})` } as React.CSSProperties}>
      ...
    </button>
  );
}
```

## Exporting tokens from the package (not yet implemented)

Add a tokens export to `package.json` so consumers can import just the tokens without importing components:

```json
{
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs",
      "types": "./dist/index.d.ts"
    },
    "./styles": "./dist/style.css",
    "./tokens": "./dist/tokens.js",
    "./tokens/styles": "./dist/tokens.css"
  }
}
```

Consumer usage:

```ts
import { colorTokens } from '@ninthplanet/perihelion-ds/tokens';
```

```css
@import '@ninthplanet/perihelion-ds/tokens/styles';
```
