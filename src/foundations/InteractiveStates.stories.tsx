import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { Button } from '@components/Button/Button';
import lightColorTokens from '../../tokens/semantic/light/color.json';
import darkColorTokens from '../../tokens/semantic/dark/color.json';
import styles from './InteractiveStates.module.css';
import pageStyles from './DocsPage.module.css';
import tableStyles from './DocsTable.module.css';
import {
  brandThemes,
  contrastRatio,
  contrastResult,
  referenceHex,
  referenceLabel,
} from './tokenUtils';

// Documents hover, pressed, link and disabled colours. Values are read from
// the semantic token JSON, so this page can't drift from the source.

interface ColorToken {
  $value: string;
  $description?: string;
}

type SemanticColors = Record<string, Record<string, ColorToken>>;

interface ThemeColors {
  name: 'Light' | 'Dark';
  tokens: SemanticColors;
}

const themes: ThemeColors[] = [
  { name: 'Light', tokens: lightColorTokens as unknown as SemanticColors },
  { name: 'Dark', tokens: darkColorTokens as unknown as SemanticColors },
];

// [group, property] pairs, in table order. The token name is --<group>-<property>.
const stateTokens: [string, string][] = [
  ['accent', 'bg-hover-color'],
  ['accent', 'bg-active-color'],
  ['neutral', 'bg-hover-color'],
  ['neutral', 'bg-active-color'],
  ['link', 'text-color'],
  ['link', 'text-hover-color'],
  ['disabled', 'text-color'],
  ['disabled', 'bg-color'],
  ['disabled', 'border-color'],
  ['control', 'border-color'],
];

const minimumTextContrast = 4.5;
// WCAG 1.4.11: outlines that show a control's edge or state.
const minimumControlContrast = 3;

interface ContrastCheck {
  label: string;
  foreground: [string, string];
  background: [string, string];
}

// Pairs that depend on the brand: checked for every brand in both themes.
const brandChecks: ContrastCheck[] = [
  {
    label: 'Primary text on hover',
    foreground: ['on-accent', 'text-color'],
    background: ['accent', 'bg-hover-color'],
  },
  {
    label: 'Primary text on press',
    foreground: ['on-accent', 'text-color'],
    background: ['accent', 'bg-active-color'],
  },
  {
    label: 'Link on page',
    foreground: ['link', 'text-color'],
    background: ['page', 'bg-color'],
  },
  {
    label: 'Link on surface',
    foreground: ['link', 'text-color'],
    background: ['surface', 'bg-color'],
  },
  {
    label: 'Hovered link on page',
    foreground: ['link', 'text-hover-color'],
    background: ['page', 'bg-color'],
  },
];

// Pairs that don't use the brand: checked once per theme.
const neutralChecks: ContrastCheck[] = [
  {
    label: 'Text on hover',
    foreground: ['body', 'text-color'],
    background: ['neutral', 'bg-hover-color'],
  },
  {
    label: 'Text on press',
    foreground: ['body', 'text-color'],
    background: ['neutral', 'bg-active-color'],
  },
];

// Control outlines on the backgrounds they sit on: checked once per theme.
const controlChecks: ContrastCheck[] = [
  {
    label: 'Control border on page',
    foreground: ['control', 'border-color'],
    background: ['page', 'bg-color'],
  },
  {
    label: 'Control border on surface',
    foreground: ['control', 'border-color'],
    background: ['surface', 'bg-color'],
  },
];

function checkRatio(
  check: ContrastCheck,
  tokens: SemanticColors,
  brandHue: string
): number {
  const [foregroundGroup, foregroundProperty] = check.foreground;
  const [backgroundGroup, backgroundProperty] = check.background;
  return contrastRatio(
    referenceHex(tokens[foregroundGroup][foregroundProperty].$value, brandHue),
    referenceHex(tokens[backgroundGroup][backgroundProperty].$value, brandHue)
  );
}

function InteractiveStates() {
  const lightTokens = themes[0].tokens;
  return (
    <div className={pageStyles.docsPage}>
      <h1>Interactive states</h1>
      <p>
        Hover and pressed colours for buttons, link colours, and disabled
        styles. Hover and press go darker in light mode and lighter in dark
        mode, so text contrast only goes up. Links keep their underline, because
        the link colour is too close to body text to set them apart on its own.
      </p>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="states-sample-heading"
      >
        <h2 id="states-sample-heading">Try it</h2>
        <p>
          Hover, press or Tab to the samples. Disabled buttons can't be clicked
          or focused.
        </p>
        <div className={styles.stateSamples}>
          <Button onClick={() => {}}>Default</Button>
          <Button.Primary onClick={() => {}}>Primary</Button.Primary>
          <Button.Tertiary onClick={() => {}}>Tertiary</Button.Tertiary>
          <Button onClick={() => {}} disabled>
            Disabled
          </Button>
          <Button.Primary onClick={() => {}} disabled>
            Primary disabled
          </Button.Primary>
          <a href="#states-tokens-heading">A link</a>
        </div>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="states-tokens-heading"
      >
        <h2 id="states-tokens-heading">State tokens</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Interactive state tokens with light and dark values
            </caption>
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Light</th>
                <th scope="col">Dark</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {stateTokens.map(([group, property]) => (
                <tr key={`${group}-${property}`}>
                  <th scope="row">
                    <code>
                      --{group}-{property}
                    </code>
                  </th>
                  {themes.map((theme) => (
                    <td key={theme.name}>
                      <code>
                        {referenceLabel(theme.tokens[group][property].$value)}
                      </code>
                    </td>
                  ))}
                  <td>{lightTokens[group][property].$description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="states-contrast-heading"
      >
        <h2 id="states-contrast-heading">Contrast (WCAG AA)</h2>
        <p>
          Text needs at least {minimumTextContrast}:1, and control outlines at
          least {minimumControlContrast}:1. Disabled controls are exempt from
          contrast minimums, so they aren't checked here.
        </p>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Brand-dependent state contrast for each brand and theme
            </caption>
            <thead>
              <tr>
                <th scope="col">Brand</th>
                <th scope="col">Theme</th>
                {brandChecks.map((check) => (
                  <th key={check.label} scope="col">
                    {check.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {brandThemes.flatMap((brand) =>
                themes.map((theme) => (
                  <tr key={`${brand.hue}-${theme.name}`}>
                    <th scope="row">{brand.name}</th>
                    <td>{theme.name}</td>
                    {brandChecks.map((check) => (
                      <td key={check.label}>
                        {contrastResult(
                          checkRatio(check, theme.tokens, brand.hue),
                          minimumTextContrast
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">
            Neutral button state contrast for each theme
          </caption>
          <thead>
            <tr>
              <th scope="col">Theme</th>
              {neutralChecks.map((check) => (
                <th key={check.label} scope="col">
                  Default button: {check.label.toLowerCase()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {themes.map((theme) => (
              <tr key={theme.name}>
                <th scope="row">{theme.name}</th>
                {neutralChecks.map((check) => (
                  <td key={check.label}>
                    {contrastResult(
                      checkRatio(check, theme.tokens, brandThemes[0].hue),
                      minimumTextContrast
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">
            Control outline contrast for each theme
          </caption>
          <thead>
            <tr>
              <th scope="col">Theme</th>
              {controlChecks.map((check) => (
                <th key={check.label} scope="col">
                  {check.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {themes.map((theme) => (
              <tr key={theme.name}>
                <th scope="row">{theme.name}</th>
                {controlChecks.map((check) => (
                  <td key={check.label}>
                    {contrastResult(
                      checkRatio(check, theme.tokens, brandThemes[0].hue),
                      minimumControlContrast
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Interactive States',
  component: InteractiveStates,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof InteractiveStates>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    // Links use the link token and keep their underline.
    const link = canvas.getByRole('link', { name: 'A link' });
    const linkColor = computedTokenColor('--link-text-color');
    await expect(getComputedStyle(link).color).toBe(linkColor);
    await expect(getComputedStyle(link).textDecorationLine).toBe('underline');

    // Every state passes AA for every brand and theme.
    const expectedPasses =
      brandThemes.length * themes.length * brandChecks.length +
      themes.length * neutralChecks.length +
      themes.length * controlChecks.length;
    await expect(canvas.queryAllByText(/Fail$/)).toHaveLength(0);
    await expect(canvas.getAllByText(/Pass$/)).toHaveLength(expectedPasses);
  },
};
