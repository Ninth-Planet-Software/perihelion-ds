# Style Dictionary — Design Tokens

Style Dictionary takes token definitions in JSON and outputs both CSS custom properties and TypeScript constants from a single source, keeping them in sync automatically.

This is the right approach for this project because components need tokens in two forms:
1. CSS custom properties — used by stylesheets at runtime
2. TypeScript constants/types — used for component prop types

## Install

```bash
pnpm add -D style-dictionary
```

## File structure

```
src/
  tokens/
    color.json
    spacing.json
    typography.json
  style-dictionary.config.js   ← build config
```

## Token JSON format

src/tokens/color.json
```json

{
  "color": {
    "primary":   { "value": "#0070f3" },
    "secondary": { "value": "#6b7280" },
    "danger":    { "value": "#ef4444" }
  }
}
```

## Style Dictionary config

```js
// src/style-dictionary.config.js
export default {
  source: ['src/tokens/**/*.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      prefix: 'color',
      buildPath: 'dist/',
      files: [{
        destination: 'tokens.css',
        format: 'css/variables',
        options: { selector: ':root' },
      }],
    },
    js: {
      transformGroup: 'js',
      buildPath: 'dist/',
      files: [{
        destination: 'tokens.js',
        format: 'javascript/esm',
      }],
    },
    ts: {
      transformGroup: 'js',
      buildPath: 'dist/',
      files: [{
        destination: 'tokens.d.ts',
        format: 'typescript/esm-declarations',
      }],
    },
  },
};
```

## Generated output

From the JSON above, Style Dictionary produces:

```css
/* dist/tokens.css */
:root {
  --color-primary: #0070f3;
  --color-secondary: #6b7280;
  --color-danger: #ef4444;
}
```

```ts
// dist/tokens.js + tokens.d.ts
export const colorTokens = {
  primary: '#0070f3',
  secondary: '#6b7280',
  danger: '#ef4444',
};
```

## Using tokens as component props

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

## Wire up the build

Add a token build step that runs before the Vite library build:

// package.json
```json
{
  "scripts": {
      "build:tokens": "style-dictionary build --config src/style-dictionary.config.js",
      "build": "pnpm build:tokens && tsc -b && vite build"
  }
}
```

## Exporting tokens from the package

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
