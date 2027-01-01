// Builds design tokens from tokens/**/*.json into src/styles/generated/
// (gitignored). Run directly with `pnpm tokens`; the Vite config also calls
// buildTokens() on start and when a token file changes.
//
// Layers (see CSS rules on custom property naming):
// - tokens/primitive: raw palette, emitted as --color-<hue>-<step>.
//   Never changes with the theme.
// - tokens/global: theme-independent values (fonts, typography, spacing,
//   radius, shadow, motion), emitted as --font-sans, --font-size-lg,
//   --heading-1-font-size, --space-4, --radius-sm, --duration-base.
//   Tokens of $type "fluidFontSize" ({ min, max }) become clamp() values.
// - tokens/brand/<name>: the --brand-50 … --brand-950 scale, pointing at
//   one palette hue. The default brand is on :root; others apply with
//   data-brand="<name>" on <html>.
// - tokens/semantic/<theme>: values named for what they style
//   (--page-bg-color, --accent-text-color), referencing primitives and the
//   brand scale. Themes remap these. Components use only this layer.
//
// Output:
// - tokens.css         primitives, default brand, globals + light semantic
//                      tokens on :root
// - tokens-dark.css    dark semantic tokens, applied by [data-theme='dark']
//                      or by prefers-color-scheme unless [data-theme='light']
// - tokens-brands.css  other brands' scales, applied by [data-brand='<name>']
// - tokens.js/.d.ts    light values (default brand) as JS constants

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';
import type { Config, LogConfig } from 'style-dictionary/types';
import { fileHeader, formattedVariables } from 'style-dictionary/utils';

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);
const tokensDir = path.join(rootDir, 'tokens');
const buildPath = path.join(rootDir, 'src/styles/generated') + path.sep;

const primitiveSource = path.join(tokensDir, 'primitive/**/*.json');
const globalSource = path.join(tokensDir, 'global/**/*.json');
const themeSource = (theme: string) =>
  path.join(tokensDir, `semantic/${theme}/**/*.json`);
const brandFile = (brand: string) =>
  path.join(tokensDir, `brand/${brand}.json`);

export const defaultBrand = 'amber';

// Fluid type: grows linearly from `min` on a 20rem (320px) viewport to `max`
// at 64rem (1024px), clamped outside that range. The rem term keeps it
// responsive to the user's font-size setting.
const fluidMinViewportRem = 20;
const fluidMaxViewportRem = 64;

function remValue(value: string): number {
  const match = /^(-?[\d.]+)rem$/.exec(String(value).trim());
  if (!match)
    throw new Error(`Fluid font sizes need rem values, got "${value}"`);
  return Number(match[1]);
}

function roundTo(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

StyleDictionary.registerTransform({
  name: 'fontSize/fluid',
  type: 'value',
  transitive: true,
  filter: (token) => (token.$type ?? token.type) === 'fluidFontSize',
  transform: (token) => {
    const { min, max } = (token.$value ?? token.value) as {
      min: string;
      max: string;
    };
    const minRem = remValue(min);
    const maxRem = remValue(max);
    const slope =
      (maxRem - minRem) / (fluidMaxViewportRem - fluidMinViewportRem);
    const interceptRem = minRem - slope * fluidMinViewportRem;
    return `clamp(${minRem}rem, ${roundTo(interceptRem, 4)}rem + ${roundTo(slope * 100, 4)}vw, ${maxRem}rem)`;
  },
});

const cssTransforms = [
  ...StyleDictionary.hooks.transformGroups.css,
  'fontSize/fluid',
];
const jsTransforms = [
  ...StyleDictionary.hooks.transformGroups.js,
  'fontSize/fluid',
];

// :where() keeps the OS dark selector as specific as plain :root, so an app's
// later :root override beats it. The dark roles still beat the light ones
// because global.css imports tokens-dark.css after tokens.css.
StyleDictionary.registerFormat({
  name: 'css/dark-theme',
  format: async ({ dictionary, file }) => {
    const header = await fileHeader({ file });
    const variables = formattedVariables({
      format: 'css',
      dictionary,
      outputReferences: true,
      usesDtcg: true,
    });
    const indent = (text: string) =>
      text
        .split('\n')
        .map((line) => `  ${line}`)
        .join('\n');
    return `${header}[data-theme='dark'] {
${variables}
}

@media (prefers-color-scheme: dark) {
  :root:where(:not([data-theme='light'])) {
${indent(variables)}
  }
}
`;
  },
});

function lightConfig(log: LogConfig): Config {
  return {
    log,
    source: [
      primitiveSource,
      brandFile(defaultBrand),
      globalSource,
      themeSource('light'),
    ],
    platforms: {
      css: {
        transforms: cssTransforms,
        buildPath,
        files: [
          {
            destination: 'tokens.css',
            format: 'css/variables',
            options: { selector: ':root', outputReferences: true },
          },
        ],
      },
      js: {
        transforms: jsTransforms,
        buildPath,
        files: [
          { destination: 'tokens.js', format: 'javascript/es6' },
          { destination: 'tokens.d.ts', format: 'typescript/es6-declarations' },
        ],
      },
    },
  };
}

function darkConfig(log: LogConfig): Config {
  const darkSemanticDir = path.join(tokensDir, 'semantic/dark');
  return {
    // Dark tokens reference primitives that are filtered out of this file on
    // purpose (they live on :root in tokens.css), so skip that warning.
    log: { ...log, warnings: 'disabled' },
    source: [primitiveSource, brandFile(defaultBrand), themeSource('dark')],
    platforms: {
      css: {
        transformGroup: 'css',
        buildPath,
        files: [
          {
            destination: 'tokens-dark.css',
            format: 'css/dark-theme',
            // Primitives are already on :root via tokens.css.
            filter: (token) =>
              path.resolve(token.filePath).startsWith(darkSemanticDir),
          },
        ],
      },
    },
  };
}

function brandConfig(brand: string, log: LogConfig): Config {
  return {
    // Brand scales reference primitives that live on :root; skip that warning.
    log: { ...log, warnings: 'disabled' },
    source: [primitiveSource, brandFile(brand)],
    platforms: {
      css: {
        transformGroup: 'css',
        files: [
          {
            destination: 'unused.css',
            format: 'css/variables',
            options: {
              selector: `[data-brand='${brand}']`,
              outputReferences: true,
              showFileHeader: false,
            },
            filter: (token) =>
              path.resolve(token.filePath) === brandFile(brand),
          },
        ],
      },
    },
  };
}

async function listBrands(): Promise<string[]> {
  const files = await fs.readdir(path.join(tokensDir, 'brand'));
  return files
    .filter((file) => file.endsWith('.json'))
    .map((file) => path.basename(file, '.json'))
    .sort();
}

// Every non-default brand goes into one file, so adding a brand only means
// adding tokens/brand/<name>.json.
async function buildBrands(log: LogConfig) {
  const brandBlocks: string[] = [];
  for (const brand of await listBrands()) {
    if (brand === defaultBrand) continue;
    const outputs = await new StyleDictionary(
      brandConfig(brand, log)
    ).formatPlatform('css');
    brandBlocks.push(
      ...outputs.map((formatted) => String(formatted.output).trim())
    );
  }
  const header =
    '/**\n * Do not edit directly, this file was auto-generated.\n */\n\n';
  await fs.mkdir(buildPath, { recursive: true });
  await fs.writeFile(
    path.join(buildPath, 'tokens-brands.css'),
    header + brandBlocks.join('\n\n') + '\n'
  );
}

export async function buildTokens({ quiet = false } = {}) {
  const log: LogConfig = { verbosity: quiet ? 'silent' : 'default' };
  for (const config of [lightConfig(log), darkConfig(log)]) {
    await new StyleDictionary(config).buildAllPlatforms();
  }
  await buildBrands(log);
}

export { tokensDir };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await buildTokens();
}
