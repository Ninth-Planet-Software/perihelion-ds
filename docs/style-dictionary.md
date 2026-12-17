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
  brand/<name>.json            ← --brand-50 … --brand-950, pointing at one hue
  global/                      ← theme-independent: --font-sans, --font-mono,
                                 --letter-spacing-wide, --radius-none … --radius-full, --duration-base,
                                 --space-1 … --space-10, --shadow-dialog
  semantic/light/color.json    ← themed roles, light values
  semantic/dark/color.json     ← same roles, dark values
scripts/buildTokens.ts         ← build script
src/styles/generated/          ← build output, gitignored
  tokens.css                   ← primitives, default brand, globals + light roles on :root
  tokens-dark.css              ← dark roles
  tokens-brands.css            ← other brands, under [data-brand='<name>']
  tokens.js / tokens.d.ts      ← light values (default brand) as JS constants
src/global.css                 ← imports the CSS files, sets body colours
```

## Token layers

Token names follow the custom-property naming rules:

- **Primitive** (`tokens/primitive/`): literal palette values named by hue and step, e.g. `--color-gray-800`. These never change with the theme.
- **Global** (`tokens/global/`): theme-independent values such as font stacks, spacing, radius and motion durations. The spacing scale is numbered in 0.25rem steps (`--space-4` = 1rem); use it for padding, margins and gaps. Components may use these directly. `global.css` sets `--duration-base` to `0s` under `prefers-reduced-motion: reduce`.
- **Brand** (`tokens/brand/<name>.json`): the `--brand-50` … `--brand-950` scale, each step pointing at the same step of one palette hue. Brand themes remap this scale (see below).
- **Semantic** (`tokens/semantic/<theme>/`): named for what they style, as `--<context>-<property>`, e.g. `--page-bg-color`, `--body-text-color`. They reference primitives or the brand scale. Each theme defines the same names with different references.

Components use only semantic properties, never `--color-*` or `--brand-*` directly.

Token files use the DTCG format (`$value`, `$type`, optional `$description`). The JSON path becomes the property name:

```json
// tokens/semantic/light/color.json
{
  "body": {
    "text-color": { "$type": "color", "$value": "{color.gray.800}" }
  }
}
```

### Palette

`tokens/primitive/color.json` has a neutral `gray` scale (0, 50–950), three brand hues (50–950): `amber`, `coral` and `indigo`, and translucent `black-alpha` steps (50, 70) for backdrops. `--overlay-bg-color` uses `black-alpha-50` in light and `black-alpha-70` in dark.

The accent roles use fixed steps of the brand scale:

| Role | Light | Dark |
|---|---|---|
| `--accent-text-color` | `--brand-700` | `--brand-300` |
| `--accent-bg-color` | `--brand-700` | `--brand-300` |
| `--accent-border-color` | `--brand-600` | `--brand-400` |
| `--on-accent-text-color` | `--color-gray-0` | `--color-gray-950` |

Every text/background pair used by the semantic roles passes WCAG AA (4.5:1 for text, 3:1 for `--accent-border-color`) in both themes, for every brand. The **Foundations/Brand Themes** Storybook page shows each brand's scale and the contrast numbers, and its test fails if any brand drops below AA.

## Themes

`tokens-dark.css` applies the dark roles in two cases:

```css
[data-theme='dark'] { /* dark roles */ }

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) { /* dark roles */ }
}
```

So the OS setting decides by default, and `data-theme="light"` or `"dark"` on `<html>` forces one. Storybook has a **Theme** toolbar menu (System / Light / Dark) that sets this attribute.

## Brand themes

Brand is a second setting, independent of light/dark:

| Brand | Attribute on `<html>` |
|---|---|
| Solar Amber (default) | none |
| Corona Coral | `data-brand="coral"` |
| Deep Indigo | `data-brand="indigo"` |

The default brand (`defaultBrand` in `scripts/buildTokens.ts`) sets `--brand-*` on `:root`. Every other file in `tokens/brand/` is built into `tokens-brands.css` as `[data-brand='<name>'] { --brand-*: … }`. `global.css` imports it after `tokens.css` so it wins.

Set `data-brand` on `<html>`, not on an inner element. The accent roles are declared on `:root` and resolve `var(--brand-*)` there, so a `data-brand` on a nested element doesn't change them. Storybook has a **Brand** toolbar menu that sets this attribute.

**Adding a brand:** add its hue scale (50–950) to `tokens/primitive/color.json`, add `tokens/brand/<name>.json` pointing each step at it, and add it to the Storybook Brand menu and the Brand Themes page. Check the Brand Themes page shows it passing AA.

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
