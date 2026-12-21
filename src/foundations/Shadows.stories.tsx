import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import lightShadowTokens from '../../tokens/semantic/light/shadow.json';
import darkShadowTokens from '../../tokens/semantic/dark/shadow.json';
import styles from './Shadows.module.css';
import pageStyles from './DocsPage.module.css';
import tableStyles from './DocsTable.module.css';

// Documents the shadow scale. Values are read from the token JSON so this
// page can't drift from the source. Samples follow the Theme toolbar menu.

interface ShadowValue {
  color: string;
  offsetX: string;
  offsetY: string;
  blur: string;
  spread: string;
}

interface ShadowToken {
  $value: ShadowValue;
  $description: string;
}

const shadowSteps = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
type ShadowStep = (typeof shadowSteps)[number];

const lightScale = lightShadowTokens.shadow as unknown as Record<
  ShadowStep,
  ShadowToken
>;
const darkScale = darkShadowTokens.shadow as unknown as Record<
  ShadowStep,
  ShadowToken
>;

// "{color.black-alpha.20}" -> "black 20%"
function describeColor(reference: string): string {
  const alphaMatch = /black-alpha\.(\d+)/.exec(reference);
  return alphaMatch ? `black ${alphaMatch[1]}%` : reference;
}

function Shadows() {
  return (
    <div className={pageStyles.docsPage}>
      <h1>Shadows</h1>
      <p>
        Shadows are themed: dark mode uses stronger colours so elevation stays
        visible on dark surfaces. Light comes from above, so there is no
        horizontal offset. Samples follow the Theme toolbar menu.
      </p>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="shadow-scale-heading"
      >
        <h2 id="shadow-scale-heading">Shadow scale</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Shadow tokens with geometry, colour per theme and a sample
            </caption>
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Use</th>
                <th scope="col">Offset Y</th>
                <th scope="col">Blur</th>
                <th scope="col">Spread</th>
                <th scope="col">Light colour</th>
                <th scope="col">Dark colour</th>
                <th scope="col">Sample</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">
                  <code>--shadow-none</code>
                </th>
                <td>No shadow</td>
                <td>–</td>
                <td>–</td>
                <td>–</td>
                <td>none</td>
                <td>none</td>
                <td className={styles.sampleCell}>
                  <div
                    className={styles.shadowSample}
                    style={
                      {
                        '--sample-shadow': 'var(--shadow-none)',
                      } as React.CSSProperties
                    }
                    aria-hidden="true"
                  />
                </td>
              </tr>
              {shadowSteps.map((step) => {
                const lightShadow = lightScale[step];
                return (
                  <tr key={step}>
                    <th scope="row">
                      <code>--shadow-{step}</code>
                    </th>
                    <td>{lightShadow.$description}</td>
                    <td>
                      <code>{lightShadow.$value.offsetY}</code>
                    </td>
                    <td>
                      <code>{lightShadow.$value.blur}</code>
                    </td>
                    <td>
                      <code>{lightShadow.$value.spread}</code>
                    </td>
                    <td>{describeColor(lightShadow.$value.color)}</td>
                    <td>{describeColor(darkScale[step].$value.color)}</td>
                    <td className={styles.sampleCell}>
                      <div
                        className={styles.shadowSample}
                        style={
                          {
                            '--sample-shadow': `var(--shadow-${step})`,
                          } as React.CSSProperties
                        }
                        aria-hidden="true"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="shadow-roles-heading"
      >
        <h2 id="shadow-roles-heading">Shadow roles</h2>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">Shadow role tokens</caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Points at</th>
              <th scope="col">Used by</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">
                <code>--shadow-dialog</code>
              </th>
              <td>
                <code>--shadow-xl</code>
              </td>
              <td>Modal</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Shadows',
  component: Shadows,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Shadows>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    // One row per scale step plus --shadow-none.
    await expect(canvas.getAllByRole('row')).toHaveLength(
      1 + shadowSteps.length + 1 + 2
    );
    // The dialog role resolves to the same shadow as --shadow-xl.
    const rootStyles = getComputedStyle(document.documentElement);
    await expect(
      rootStyles.getPropertyValue('--shadow-dialog').trim()
    ).not.toBe('');
    const probe = document.createElement('div');
    document.body.append(probe);
    probe.style.boxShadow = 'var(--shadow-dialog)';
    const dialogShadow = getComputedStyle(probe).boxShadow;
    probe.style.boxShadow = 'var(--shadow-xl)';
    const extraLargeShadow = getComputedStyle(probe).boxShadow;
    probe.remove();
    await expect(dialogShadow).toBe(extraLargeShadow);
  },
};
