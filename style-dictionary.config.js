// Builds design tokens from tokens/**/*.json into CSS custom properties
// and JS/TS constants. Output goes to src/styles/generated/ (gitignored).
//
// Two layers (see CSS rules on custom property naming):
// - tokens/primitive: raw palette values, emitted as --color-<hue>-<step>.
//   These never change with the theme.
// - tokens/semantic: values named for what they style (--page-bg-color,
//   --body-text-color), referencing primitives. Themes remap these.
//   Components use only the semantic layer.

const buildPath = 'src/styles/generated/';

export default {
  source: ['tokens/**/*.json'],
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
