# Style Dictionary — Design Tokens

Style Dictionary takes token definitions in JSON and outputs both CSS custom properties and TypeScript constants from a single source, keeping them in sync automatically.

This is the right approach for this project because components need tokens in two forms:
1. CSS custom properties — used by stylesheets at runtime
2. TypeScript constants/types — used for component prop types

## Setup (done)

`style-dictionary` v5 is installed as a dev dependency.

```
tokens/
  primitive/color.json      ← raw palette: --color-<hue>-<step>
  semantic/color.json       ← themed roles: --<context>-<property>
style-dictionary.config.js  ← build config (repo root)
src/styles/generated/       ← build output, gitignored
  tokens.css
  tokens.js
  tokens.d.ts
```

## Two token layers

Token names follow the custom-property naming rules:

- **Primitive** (`tokens/primitive/`): literal palette values named by hue and step. Emitted as `--color-gray-800`, `--color-red-500`. These never change with the theme.
- **Semantic** (`tokens/semantic/`): named for what they style, as `--<context>-<property>`, e.g. `--page-bg-color`, `--body-text-color`. They reference primitives. Themes (e.g. dark mode) remap these, never the primitives.

Components use only semantic properties, never `--color-*` directly.

Token files use the DTCG format (`$value`, `$type`). The JSON path becomes the property name:

```json
// tokens/semantic/color.json
{
  "body": {
    "text-color": { "$type": "color", "$value": "{color.gray.800}" }
  }
}
```

## Generated output

`outputReferences` keeps semantic tokens pointing at primitives in the CSS:

```css
/* src/styles/generated/tokens.css */
:root {
  --color-gray-800: #333333;
  --body-text-color: var(--color-gray-800);
}
```

The JS output is flat ES6 constants (`export const ColorGray800 = "#333333";`), with matching `.d.ts` declarations.

## When the build runs

- A `designTokens()` plugin in `vite.config.ts` builds the tokens when Vite starts. That covers `pnpm dev`, `pnpm storybook`, `pnpm vitest` and `vite build`. It rebuilds whenever a file in `tokens/` changes.
- `pnpm tokens` runs the build on its own.
- `pnpm build` runs `pnpm tokens` first, so the output exists before `tsc -b`.

Storybook loads `src/styles/generated/tokens.css` in `.storybook/preview.tsx`.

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
