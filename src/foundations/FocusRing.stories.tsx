import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { Button } from '@components/Button/Button';
import lightColorTokens from '../../tokens/semantic/light/color.json';
import darkColorTokens from '../../tokens/semantic/dark/color.json';
import focusTokens from '../../tokens/global/focus.json';
import styles from './FocusRing.module.css';
import pageStyles from './DocsPage.module.css';
import tableStyles from './DocsTable.module.css';
import {
  brandThemes,
  contrastRatio,
  contrastResult,
  paletteHex,
  parseBrandReference,
  parseColorReference,
} from './tokenUtils';

// Documents the keyboard focus ring. global.css applies it to every
// :focus-visible element. Values are read from the token JSON.

const minimumRingContrast = 3;

interface ThemeRing {
  name: 'Light' | 'Dark';
  ringStep: string;
  pageHex: string;
  surfaceHex: string;
}

function themeRing(
  name: ThemeRing['name'],
  tokens: typeof lightColorTokens
): ThemeRing {
  const page = parseColorReference(tokens.page['bg-color'].$value);
  const surface = parseColorReference(tokens.surface['bg-color'].$value);
  return {
    name,
    ringStep: parseBrandReference(tokens['focus-ring'].color.$value),
    pageHex: paletteHex(page.hue, page.step),
    surfaceHex: paletteHex(surface.hue, surface.step),
  };
}

const themeRings = [
  themeRing('Light', lightColorTokens),
  themeRing('Dark', darkColorTokens),
];
const ringBackgrounds = ['page', 'surface'] as const;

function remToPixels(remValue: string): string {
  return `${parseFloat(remValue) * 16}px`;
}

function FocusRing() {
  return (
    <div className={pageStyles.docsPage}>
      <h1>Focus ring</h1>
      <p>
        Every element shows the same outline when it gets keyboard focus.{' '}
        <code>global.css</code> applies it with <code>:focus-visible</code>, so
        mouse clicks don't show it. Components shouldn't remove or restyle it.
      </p>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="focus-sample-heading"
      >
        <h2 id="focus-sample-heading">Try it</h2>
        <p>Press Tab to move focus through these samples.</p>
        <div className={styles.focusSamples}>
          <Button onClick={() => {}}>Default button</Button>
          <Button.Primary onClick={() => {}}>Primary button</Button.Primary>
          <a href="#focus-tokens-heading">A link</a>
        </div>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="focus-tokens-heading"
      >
        <h2 id="focus-tokens-heading">Focus ring tokens</h2>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">
            Focus ring tokens with light and dark values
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
            <tr>
              <th scope="row">
                <code>--focus-ring-color</code>
              </th>
              <td>
                <code>--brand-{themeRings[0].ringStep}</code>
              </td>
              <td>
                <code>--brand-{themeRings[1].ringStep}</code>
              </td>
              <td>{lightColorTokens['focus-ring'].color.$description}</td>
            </tr>
            {(['width', 'offset'] as const).map((part) => {
              const token = focusTokens['focus-ring'][part];
              const value = `${token.$value} (${remToPixels(token.$value)})`;
              return (
                <tr key={part}>
                  <th scope="row">
                    <code>--focus-ring-{part}</code>
                  </th>
                  <td>
                    <code>{value}</code>
                  </td>
                  <td>
                    <code>{value}</code>
                  </td>
                  <td>{token.$description}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="focus-contrast-heading"
      >
        <h2 id="focus-contrast-heading">Contrast (WCAG AA)</h2>
        <p>
          The ring needs at least {minimumRingContrast}:1 against whatever is
          behind it.
        </p>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Focus ring contrast for each brand and theme
            </caption>
            <thead>
              <tr>
                <th scope="col">Brand</th>
                <th scope="col">Theme</th>
                <th scope="col">Ring colour</th>
                {ringBackgrounds.map((background) => (
                  <th key={background} scope="col">
                    On {background} (min {minimumRingContrast}:1)
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {brandThemes.flatMap((brand) =>
                themeRings.map((theme) => {
                  const ringHex = paletteHex(brand.hue, theme.ringStep);
                  return (
                    <tr key={`${brand.hue}-${theme.name}`}>
                      <th scope="row">{brand.name}</th>
                      <td>{theme.name}</td>
                      <td>
                        <span className={tableStyles.swatchCell}>
                          <span
                            className={tableStyles.swatchColor}
                            style={
                              {
                                '--swatch-color': ringHex,
                              } as React.CSSProperties
                            }
                            aria-hidden="true"
                          />
                          <code>{ringHex}</code>
                        </span>
                      </td>
                      <td>
                        {contrastResult(
                          contrastRatio(ringHex, theme.pageHex),
                          minimumRingContrast
                        )}
                      </td>
                      <td>
                        {contrastResult(
                          contrastRatio(ringHex, theme.surfaceHex),
                          minimumRingContrast
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Focus Ring',
  component: FocusRing,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FocusRing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    // Keyboard focus shows the token-driven ring.
    await userEvent.tab();
    const defaultButton = canvas.getByRole('button', {
      name: 'Default button',
    });
    await expect(defaultButton).toHaveFocus();

    const expectedColor = computedTokenColor('--focus-ring-color');

    const focusedStyles = getComputedStyle(defaultButton);
    await expect(focusedStyles.outlineStyle).toBe('solid');
    await expect(focusedStyles.outlineWidth).toBe('2px');
    await expect(focusedStyles.outlineOffset).toBe('2px');
    await expect(focusedStyles.outlineColor).toBe(expectedColor);

    // The ring passes 3:1 on page and surface for every brand and theme.
    await expect(canvas.queryAllByText(/Fail$/)).toHaveLength(0);
    await expect(canvas.getAllByText(/Pass$/)).toHaveLength(
      brandThemes.length * themeRings.length * ringBackgrounds.length
    );
  },
};
