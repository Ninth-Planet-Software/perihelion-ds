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
  global/                      ← theme-independent:
    font.json                    --font-sans, --font-mono
    typography.json              --font-size-*, --font-size-mobile-*, --font-weight-*, --line-height-*, --letter-spacing-*
    typography-roles.json        --body-*, --heading-1-* … --heading-6-*
    spacing.json                 --space-1 … --space-10
    radius.json                  --radius-none … --radius-full
    shadow.json                  --shadow-none, --shadow-dialog (role)
    motion.json                  --duration-*, --easing-*
    focus.json                   --focus-ring-width, --focus-ring-offset
    border.json                  --border-width-thin, --border-width-thick
    size.json                    --icon-size-*, --control-height-*, --container-width-*
    breakpoint.json              --breakpoint-tablet, -desktop, -wide (reference values)
    z-index.json                 --z-index-base … --z-index-tooltip
  semantic/light/color.json    ← themed roles, light values
  semantic/dark/color.json     ← same roles, dark values
  semantic/<theme>/shadow.json ← --shadow-xs … --shadow-xl, themed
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
- **Global** (`tokens/global/`): theme-independent values such as font stacks, spacing, radius and motion durations. The spacing scale is numbered in 0.25rem steps (`--space-4` = 1rem); use it for padding, margins and gaps. Components may use these directly. `global.css` sets every `--duration-*` to `0s` under `prefers-reduced-motion: reduce`.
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

`tokens/primitive/color.json` has a neutral `gray` scale (0, 50–950), three brand hues (50–950): `amber`, `coral` and `indigo`, four status hues (50–950): `green`, `yellow`, `red` and `blue`, and translucent `black-alpha` steps (8, 10, 12, 15, 20, 30, 40, 50, 60, 70 percent) for backdrops and shadows. `--overlay-bg-color` uses `black-alpha-50` in light and `black-alpha-70` in dark.

The accent roles use fixed steps of the brand scale:

| Role                     | Light            | Dark               |
| ------------------------ | ---------------- | ------------------ |
| `--accent-text-color`    | `--brand-700`    | `--brand-300`      |
| `--accent-bg-color`      | `--brand-700`    | `--brand-300`      |
| `--accent-border-color`  | `--brand-600`    | `--brand-400`      |
| `--on-accent-text-color` | `--color-gray-0` | `--color-gray-950` |

Every text/background pair used by the semantic roles passes WCAG AA (4.5:1 for text, 3:1 for `--accent-border-color`) in both themes, for every brand. The **Foundations/Brand Themes** Storybook page shows each brand's scale and the contrast numbers, and its test fails if any brand drops below AA.

### Status colours

Each status has a text, background and border colour, named `--{status}-text-color`, `--{status}-bg-color` and `--{status}-border-color`. Use all three together for alerts and messages, or the text colour alone on a surface. Pair colour with a word or icon; don't rely on colour alone.

| Status    | Hue      | Use                                          |
| --------- | -------- | -------------------------------------------- |
| `success` | `green`  | Confirmations and completed actions          |
| `warning` | `yellow` | Cautions that need attention but don't block |
| `danger`  | `red`    | Errors and destructive actions               |
| `info`    | `blue`   | Neutral, helpful information                 |

Every status uses the same steps of its hue:

| Token                     | Light | Dark |
| ------------------------- | ----- | ---- |
| `--{status}-text-color`   | 800   | 300  |
| `--{status}-bg-color`     | 50    | 950  |
| `--{status}-border-color` | 700   | 400  |

Text passes 4.5:1 on its status background, the surface and the page, and borders pass 3:1 on the surface, in both themes. The lowest is warning text on the light page, at 6.34:1. Yellow's 600 step only reaches 2.94:1 as a border on white, which is why light mode uses 700 for borders. The **Foundations/Status and Category Colours** page shows every value and checks the contrast in its test.

Category colours (`--category-{hue}-text-color`, `-bg-color` and `-border-color`) use the same steps, for six hues: blue, green, yellow, amber, coral and indigo. They carry no meaning; Badge's `category` prop uses them to tell categories apart. They pass the same contrast checks, on the same page.

### Subtle neutral and accent

The same text, background and border trio as the status colours, for things that aren't a status: a neutral label, or something new or featured. Badge uses them for its `neutral` and `accent` tones. The solid accent (`--accent-bg-color`) stays for primary buttons.

| Token                           | Light              | Dark               |
| ------------------------------- | ------------------ | ------------------ |
| `--neutral-subtle-text-color`   | `--color-gray-700` | `--color-gray-200` |
| `--neutral-subtle-bg-color`     | `--color-gray-100` | `--color-gray-800` |
| `--neutral-subtle-border-color` | `--color-gray-300` | `--color-gray-600` |
| `--accent-subtle-text-color`    | `--brand-800`      | `--brand-300`      |
| `--accent-subtle-bg-color`      | `--brand-50`       | `--brand-950`      |
| `--accent-subtle-border-color`  | `--brand-700`      | `--brand-400`      |

Text passes 4.5:1 on its background, the surface and the page, for every brand in both themes. The lowest is Corona Coral accent text on the light page, at 6.93:1. The Badge `Tones` story checks every tone, brand and theme.

### Focus ring

`global.css` gives every element the same keyboard focus outline with `:focus-visible`, so mouse clicks don't show it. Components shouldn't remove or restyle it.

| Token                 | Light          | Dark           | Notes                                           |
| --------------------- | -------------- | -------------- | ----------------------------------------------- |
| `--focus-ring-color`  | `--brand-700`  | `--brand-300`  | Follows the brand                               |
| `--focus-ring-width`  | 0.125rem (2px) | 0.125rem (2px) | WCAG 2.4.13 minimum thickness                   |
| `--focus-ring-offset` | 0.125rem (2px) | 0.125rem (2px) | Keeps the ring off the element's own background |

The ring passes 3:1 against the page and surface for every brand in both themes; the lowest is Corona Coral on the light page, at 5.33:1. The **Foundations/Focus Ring** page shows the values and contrast, and its test checks that a focused button actually gets the ring.

### Interactive states

Hover and pressed colours for buttons, link colours and disabled styles. Hover and press go darker in light mode and lighter in dark mode, so text contrast only goes up.

| Token                       | Light              | Dark               | Use                    |
| --------------------------- | ------------------ | ------------------ | ---------------------- |
| `--accent-bg-hover-color`   | `--brand-800`      | `--brand-200`      | Hovered primary button |
| `--accent-bg-active-color`  | `--brand-900`      | `--brand-100`      | Pressed primary button |
| `--neutral-bg-hover-color`  | `--color-gray-100` | `--color-gray-800` | Hovered default button |
| `--neutral-bg-active-color` | `--color-gray-200` | `--color-gray-700` | Pressed default button |
| `--link-text-color`         | `--brand-700`      | `--brand-300`      | Links                  |
| `--link-text-hover-color`   | `--brand-800`      | `--brand-200`      | Hovered links          |
| `--disabled-text-color`     | `--color-gray-500` | `--color-gray-500` | Disabled controls      |
| `--disabled-bg-color`       | `--color-gray-100` | `--color-gray-800` | Disabled controls      |
| `--disabled-border-color`   | `--color-gray-200` | `--color-gray-700` | Disabled controls      |

- **Contrast:** primary button text passes 4.5:1 on hover and press, and links pass 4.5:1 on the page and surface, for every brand in both themes. The lowest is a Corona Coral link on the light page, at 5.33:1. Disabled controls are exempt from contrast minimums (WCAG 1.4.3) but stay readable.
- **Links keep their underline.** The link colour is only 1.5–2.4:1 against body text, so colour alone can't mark a link (WCAG 1.4.1). `global.css` styles every `<a>` with the link tokens and an underline.
- **Button** uses these tokens for hover, press and its `disabled` prop. The **Foundations/Interactive States** page shows the tokens and checks the contrast in its test.

### Table colours

| Token                      | Light              | Dark               |
| -------------------------- | ------------------ | ------------------ |
| `--table-header-bg-color`  | `--color-gray-200` | `--color-gray-800` |
| `--table-row-bg-color`     | `--color-gray-0`   | `--color-gray-900` |
| `--table-row-alt-bg-color` | `--color-gray-50`  | `--color-gray-950` |

Header text uses `--heading-text-color`; rows use the body and muted text colours. All pass WCAG AA on every table background in both themes (lowest: muted text on the dark header, 4.97:1).

### Tooltip colours

| Token                  | Light              | Dark               |
| ---------------------- | ------------------ | ------------------ |
| `--tooltip-bg-color`   | `--color-gray-900` | `--color-gray-100` |
| `--tooltip-text-color` | `--color-gray-0`   | `--color-gray-950` |

Tooltips are inverted against the page, dark on light and light on dark, so they stand out from the content beneath. Text contrast is 16.97:1 in light mode and 15.98:1 in dark mode.

### Shadows

Shadows are themed: dark mode uses stronger colours so elevation stays visible on dark surfaces. There is no horizontal offset (light from above).

| Token           | Offset Y  | Blur     | Spread     | Light colour     | Dark colour      | Use                      |
| --------------- | --------- | -------- | ---------- | ---------------- | ---------------- | ------------------------ |
| `--shadow-none` | –         | –        | –          | none             | none             | No shadow                |
| `--shadow-xs`   | 0.0625rem | 0.125rem | 0          | `black-alpha-8`  | `black-alpha-30` | Inputs, tags             |
| `--shadow-sm`   | 0.125rem  | 0.25rem  | 0          | `black-alpha-10` | `black-alpha-40` | Cards at rest            |
| `--shadow-md`   | 0.25rem   | 0.5rem   | -0.0625rem | `black-alpha-12` | `black-alpha-50` | Hovered cards, dropdowns |
| `--shadow-lg`   | 0.5rem    | 1rem     | -0.125rem  | `black-alpha-15` | `black-alpha-50` | Popovers, sticky headers |
| `--shadow-xl`   | 0.75rem   | 1.5rem   | -0.25rem   | `black-alpha-20` | `black-alpha-60` | Modals, dialogs          |

| Role              | Points at     | Used by |
| ----------------- | ------------- | ------- |
| `--shadow-dialog` | `--shadow-xl` | Modal   |

The **Foundations/Shadows** Storybook page reads these values from the token JSON and shows a live sample for each.

### Motion

| Token               | Value | Use                                              |
| ------------------- | ----- | ------------------------------------------------ |
| `--duration-fast`   | 100ms | Small changes: colour, opacity                   |
| `--duration-base`   | 150ms | Default for hover and focus feedback             |
| `--duration-slow`   | 250ms | Elements entering or leaving: dropdowns, toasts  |
| `--duration-slower` | 400ms | Large movements: drawers, page-level transitions |

| Token               | Value                        | Use                                   |
| ------------------- | ---------------------------- | ------------------------------------- |
| `--easing-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Default: things that change in place  |
| `--easing-enter`    | `cubic-bezier(0, 0, 0, 1)`   | Decelerate: things arriving on screen |
| `--easing-exit`     | `cubic-bezier(0.3, 0, 1, 1)` | Accelerate: things leaving the screen |
| `--easing-linear`   | `cubic-bezier(0, 0, 1, 1)`   | Constant speed: progress and spinners |

Durations are written in ms in the JSON; the CSS output uses seconds (`0.15s`). Under `prefers-reduced-motion: reduce`, `global.css` sets every duration to `0s`. The **Foundations/Motion** page plays each duration and curve side by side.

### Layout and sizing

| Token                  | Value          | Use                                        |
| ---------------------- | -------------- | ------------------------------------------ |
| `--border-width-thin`  | 1px            | Default borders and dividers               |
| `--border-width-thick` | 0.125rem (2px) | Emphasis; `--focus-ring-width` points here |

| Token                 | sm            | md             | lg             | xl             |
| --------------------- | ------------- | -------------- | -------------- | -------------- |
| `--icon-size-*`       | 1rem (16px)   | 1.5rem (24px)  | 2rem (32px)    | 3rem (48px)    |
| `--control-height-*`  | 2rem (32px)   | 2.75rem (44px) | 3rem (48px)    | –              |
| `--container-width-*` | 40rem (640px) | 48rem (768px)  | 64rem (1024px) | 80rem (1280px) |

- `--control-height-md` (44px) is Button's minimum height: the WCAG 2.5.5 enhanced target size. `sm` (32px) still meets the 24px WCAG 2.5.8 minimum.
- Modal is as wide as its content needs, up to `--container-width-sm`, with at least `--space-4` clear of each screen edge.

**Breakpoints** are reference values. CSS custom properties don't work inside `@media`, so media queries write the value itself (mobile-first, `min-width`), with a comment naming the token:

| Token                  | Value  | Media query                  |
| ---------------------- | ------ | ---------------------------- |
| `--breakpoint-tablet`  | 481px  | `@media (min-width: 481px)`  |
| `--breakpoint-desktop` | 769px  | `@media (min-width: 769px)`  |
| `--breakpoint-wide`    | 1024px | `@media (min-width: 1024px)` |

**Stacking order:**

| Token                | Value | Use                                                                                                                |
| -------------------- | ----- | ------------------------------------------------------------------------------------------------------------------ |
| `--z-index-base`     | 0     | Normal document flow                                                                                               |
| `--z-index-raised`   | 1     | Lifted above siblings                                                                                              |
| `--z-index-dropdown` | 1000  | Menus and select lists                                                                                             |
| `--z-index-sticky`   | 1100  | Sticky headers and toolbars                                                                                        |
| `--z-index-overlay`  | 1200  | Backdrops for drawers and sheets                                                                                   |
| `--z-index-modal`    | 1300  | Modal layers that can't use `<dialog>` (Modal itself is a native `<dialog>` in the top layer, above every z-index) |
| `--z-index-popover`  | 1400  | Popovers that can open from inside a modal                                                                         |
| `--z-index-toast`    | 1500  | Notifications                                                                                                      |
| `--z-index-tooltip`  | 1600  | Tooltips, always on top                                                                                            |

The **Foundations/Layout and Sizing** page shows every value, with samples.

### Typography

Font sizes use a 1.2 (minor third) scale from 16px. There is no step below `--font-size-base` (1rem), because 16px is the minimum font size.

**Font sizes**

| Token              | Value     | Pixels |
| ------------------ | --------- | ------ |
| `--font-size-base` | 1rem      | 16     |
| `--font-size-md`   | 1.2rem    | 19.2   |
| `--font-size-lg`   | 1.4375rem | 23     |
| `--font-size-xl`   | 1.75rem   | 28     |
| `--font-size-2xl`  | 2.0625rem | 33     |
| `--font-size-3xl`  | 2.5rem    | 40     |
| `--font-size-4xl`  | 3rem      | 48     |

**Font weights**

| Token                    | Value |
| ------------------------ | ----- |
| `--font-weight-regular`  | 400   |
| `--font-weight-medium`   | 500   |
| `--font-weight-semibold` | 600   |
| `--font-weight-bold`     | 700   |

**Line heights**

| Token                   | Value |
| ----------------------- | ----- |
| `--line-height-tight`   | 1.15  |
| `--line-height-snug`    | 1.3   |
| `--line-height-normal`  | 1.5   |
| `--line-height-relaxed` | 1.7   |

**Letter spacing**

| Token                     | Value   |
| ------------------------- | ------- |
| `--letter-spacing-tight`  | -0.01em |
| `--letter-spacing-normal` | 0em     |
| `--letter-spacing-wide`   | 0.05em  |
| `--letter-spacing-wider`  | 0.1em   |

**Role tokens** (`typography-roles.json`) set size, weight, line height and letter spacing for `body` and `heading-1` … `heading-6`. `global.css` applies them to `body` and `h1`–`h6`, so headings are styled everywhere without component CSS.

Each column header is a token name: replace `{role}` with the row's role, for example `--heading-1-font-size`.

| Role        | Element | `--{role}-font-size` | `--{role}-font-weight` | `--{role}-line-height` | `--{role}-letter-spacing` |
| ----------- | ------- | -------------------- | ---------------------- | ---------------------- | ------------------------- |
| `body`      | `body`  | base                 | regular                | normal                 | normal                    |
| `heading-1` | `h1`    | 3xl (fluid)          | bold                   | tight                  | tight                     |
| `heading-2` | `h2`    | 2xl (fluid)          | bold                   | tight                  | tight                     |
| `heading-3` | `h3`    | xl (fluid)           | semibold               | snug                   | normal                    |
| `heading-4` | `h4`    | lg (fluid)           | semibold               | snug                   | normal                    |
| `heading-5` | `h5`    | md (fluid)           | semibold               | snug                   | normal                    |
| `heading-6` | `h6`    | md (fluid)           | semibold               | snug                   | normal                    |

**Mobile scale:** small screens use a gentler 1.125 (major second) scale with the same step names, rounded to whole pixels:

| Step | `--font-size-{step}` | `--font-size-mobile-{step}` |
| ---- | -------------------- | --------------------------- |
| base | 1rem (16px)          | 1rem (16px)                 |
| md   | 1.2rem (19.2px)      | 1.125rem (18px)             |
| lg   | 1.4375rem (23px)     | 1.25rem (20px)              |
| xl   | 1.75rem (28px)       | 1.4375rem (23px)            |
| 2xl  | 2.0625rem (33px)     | 1.625rem (26px)             |
| 3xl  | 2.5rem (40px)        | 1.8125rem (29px)            |
| 4xl  | 3rem (48px)          | 2rem (32px)                 |

**Fluid headings:** every heading uses `$type: "fluidFontSize"` with a `{ min, max }` value: the mobile step as `min` and the same desktop step as `max`. A custom transform in `scripts/buildTokens.ts` turns that into `clamp()`, growing linearly from `min` on a 320px (20rem) viewport to `max` at 1024px (64rem):

| Heading | Step | 320px | 1024px+ |
| ------- | ---- | ----- | ------- |
| h1      | 3xl  | 29px  | 40px    |
| h2      | 2xl  | 26px  | 33px    |
| h3      | xl   | 23px  | 28px    |
| h4      | lg   | 20px  | 23px    |
| h5      | md   | 18px  | 19.2px  |
| h6      | md   | 18px  | 19.2px  |

The `clamp()` includes a rem term, so it still scales with the user's browser font-size setting. The **Foundations/Typography** Storybook page shows every heading and scale step.

## Themes

`tokens-dark.css` applies the dark roles in two cases:

```css
[data-theme='dark'] {
  /* dark roles */
}

@media (prefers-color-scheme: dark) {
  :root:where(:not([data-theme='light'])) {
    /* dark roles */
  }
}
```

`:where()` adds no specificity, so both selectors are as specific as `:root`. The dark roles win because `global.css` imports them after `tokens.css`, and an app's own `:root` rule, loaded later still, beats both. One rule with `light-dark()` can then override a colour role in every theme.

So the OS setting decides by default, and `data-theme="light"` or `"dark"` on `<html>` forces one. Storybook has a **Theme** toolbar menu (System / Light / Dark) that sets this attribute.

## Brand themes

Brand is a second setting, independent of light/dark:

| Brand                 | Attribute on `<html>` |
| --------------------- | --------------------- |
| Solar Amber (default) | none                  |
| Corona Coral          | `data-brand="coral"`  |
| Deep Indigo           | `data-brand="indigo"` |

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
    <button
      style={{ '--btn-color': `var(--color-${color})` } as React.CSSProperties}
    >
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
