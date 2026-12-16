// Builds design tokens from tokens/**/*.json into src/styles/generated/
// (gitignored). Run directly with `pnpm tokens`; the Vite config also calls
// buildTokens() on start and when a token file changes.
//
// Layers (see CSS rules on custom property naming):
// - tokens/primitive: raw palette, emitted as --color-<hue>-<step>.
//   Never changes with the theme.
// - tokens/global: theme-independent values (fonts, radius, motion),
//   emitted as --font-sans, --radius-sm, --duration-base.
// - tokens/semantic/<theme>: values named for what they style
//   (--page-bg-color, --body-text-color), referencing primitives.
//   Themes remap these. Components use only this layer.
//
// Output:
// - tokens.css       primitives, globals + light semantic tokens on :root
// - tokens-dark.css  dark semantic tokens, applied by [data-theme='dark']
//                    or by prefers-color-scheme unless [data-theme='light']
// - tokens.js/.d.ts  light values as JS constants

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';
import type { Config, LogConfig } from 'style-dictionary/types';
import { fileHeader, formattedVariables } from 'style-dictionary/utils';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tokensDir = path.join(rootDir, 'tokens');
const buildPath = path.join(rootDir, 'src/styles/generated') + path.sep;

const primitiveSource = path.join(tokensDir, 'primitive/**/*.json');
const globalSource = path.join(tokensDir, 'global/**/*.json');
const themeSource = (theme: string) => path.join(tokensDir, `semantic/${theme}/**/*.json`);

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
      text.split('\n').map((line) => `  ${line}`).join('\n');
    return `${header}[data-theme='dark'] {
${variables}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
${indent(variables)}
  }
}
`;
  },
});

function lightConfig(log: LogConfig): Config {
  return {
    log,
    source: [primitiveSource, globalSource, themeSource('light')],
    platforms: {
      css: {
        transformGroup: 'css',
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
        transformGroup: 'js',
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
    source: [primitiveSource, themeSource('dark')],
    platforms: {
      css: {
        transformGroup: 'css',
        buildPath,
        files: [
          {
            destination: 'tokens-dark.css',
            format: 'css/dark-theme',
            // Primitives are already on :root via tokens.css.
            filter: (token) => path.resolve(token.filePath).startsWith(darkSemanticDir),
          },
        ],
      },
    },
  };
}

export async function buildTokens({ quiet = false } = {}) {
  const log: LogConfig = { verbosity: quiet ? 'silent' : 'default' };
  for (const config of [lightConfig(log), darkConfig(log)]) {
    await new StyleDictionary(config).buildAllPlatforms();
  }
}

export { tokensDir };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await buildTokens();
}
