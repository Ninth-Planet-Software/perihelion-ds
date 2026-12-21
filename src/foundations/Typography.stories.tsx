import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import * as generatedTokens from '../styles/generated/tokens.js';
import styles from './Typography.module.css';
import pageStyles from './DocsPage.module.css';
import tableStyles from './DocsTable.module.css';

// Documents the type scale and the body/heading roles. Headings are styled
// globally in global.css from the heading-1 … heading-6 tokens; h1–h3 are
// fluid, so resize the canvas to see them change between 320px and 1024px.

const tokenValues = generatedTokens as unknown as Record<
  string,
  string | number
>;
const remInPixels = 16;

const fontSizeSteps = ['base', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'];
const fontWeightSteps = ['regular', 'medium', 'semibold', 'bold'];
const lineHeightSteps = ['tight', 'snug', 'normal', 'relaxed'];
const letterSpacingSteps = ['tight', 'normal', 'wide', 'wider'];
const typeRoles = [
  { role: 'body', element: 'body' },
  { role: 'heading-1', element: 'h1' },
  { role: 'heading-2', element: 'h2' },
  { role: 'heading-3', element: 'h3' },
  { role: 'heading-4', element: 'h4' },
  { role: 'heading-5', element: 'h5' },
  { role: 'heading-6', element: 'h6' },
];

function toPascalCase(tokenPath: string): string {
  return tokenPath
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('');
}

function tokenValue(tokenPath: string): string {
  return String(tokenValues[toPascalCase(tokenPath)]);
}

// Fluid sizes are clamp(min, preferred, max); show them as "min → max (fluid)".
function displayFontSize(value: string): string {
  const clampMatch = /^clamp\(\s*([^,]+),[^,]+,\s*([^)]+)\)$/.exec(value);
  return clampMatch ? `${clampMatch[1]} → ${clampMatch[2]} (fluid)` : value;
}

function remToPixels(remValue: string): string {
  return `${Math.round(parseFloat(remValue) * remInPixels * 10) / 10}px`;
}

interface TypeSampleProps {
  sampleProperties: Record<string, string>;
  children: React.ReactNode;
}

function TypeSample({ sampleProperties, children }: TypeSampleProps) {
  return (
    <span
      className={styles.typeSample}
      style={sampleProperties as React.CSSProperties}
    >
      {children}
    </span>
  );
}

function Typography() {
  return (
    <div className={pageStyles.docsPage}>
      <h1>Typography</h1>
      <p>
        Font sizes use a 1.2 (minor third) scale from 16px, the minimum size.
        Small screens use a gentler 1.125 (major second) scale with the same
        step names. Headings are styled globally from the role tokens, and every
        heading grows fluidly from its small-screen size on a 320px screen to
        full size at 1024px.
      </p>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="type-roles-heading"
      >
        <h2 id="type-roles-heading">Type roles</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Body and heading role tokens. Each column header is a token name;
              replace {'{role}'} with the row's role.
            </caption>
            <thead>
              <tr>
                <th scope="col">Role</th>
                <th scope="col">Element</th>
                <th scope="col">Sample</th>
                <th scope="col">
                  <code>--{'{role}'}-font-size</code>
                </th>
                <th scope="col">
                  <code>--{'{role}'}-font-weight</code>
                </th>
                <th scope="col">
                  <code>--{'{role}'}-line-height</code>
                </th>
                <th scope="col">
                  <code>--{'{role}'}-letter-spacing</code>
                </th>
              </tr>
            </thead>
            <tbody>
              {typeRoles.map(({ role, element }) => (
                <tr key={role}>
                  <th scope="row">
                    <code>{role}</code>
                  </th>
                  <td>
                    <code>{element}</code>
                  </td>
                  <td>
                    <TypeSample
                      sampleProperties={{
                        '--sample-font-size': `var(--${role}-font-size)`,
                        '--sample-font-weight': `var(--${role}-font-weight)`,
                        '--sample-line-height': `var(--${role}-line-height)`,
                        '--sample-letter-spacing': `var(--${role}-letter-spacing)`,
                      }}
                    >
                      Perihelion
                    </TypeSample>
                  </td>
                  <td>
                    <code>
                      {displayFontSize(tokenValue(`${role}-font-size`))}
                    </code>
                  </td>
                  <td>{tokenValue(`${role}-font-weight`)}</td>
                  <td>{tokenValue(`${role}-line-height`)}</td>
                  <td>{tokenValue(`${role}-letter-spacing`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="font-size-heading"
      >
        <h2 id="font-size-heading">Font sizes</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Font size scales. Each token column header is a token name;
              replace {'{step}'} with the row's step.
            </caption>
            <thead>
              <tr>
                <th scope="col">Step</th>
                <th scope="col">
                  <code>--font-size-{'{step}'}</code>
                </th>
                <th scope="col">Pixels</th>
                <th scope="col">
                  <code>--font-size-mobile-{'{step}'}</code>
                </th>
                <th scope="col">Pixels</th>
                <th scope="col">Sample</th>
              </tr>
            </thead>
            <tbody>
              {fontSizeSteps.map((step) => (
                <tr key={step}>
                  <th scope="row">
                    <code>{step}</code>
                  </th>
                  <td>{tokenValue(`font-size-${step}`)}</td>
                  <td>{remToPixels(tokenValue(`font-size-${step}`))}</td>
                  <td>{tokenValue(`font-size-mobile-${step}`)}</td>
                  <td>{remToPixels(tokenValue(`font-size-mobile-${step}`))}</td>
                  <td>
                    <TypeSample
                      sampleProperties={{
                        '--sample-font-size': `var(--font-size-${step})`,
                      }}
                    >
                      Perihelion
                    </TypeSample>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="font-weight-heading"
      >
        <h2 id="font-weight-heading">Font weights</h2>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">Font weight tokens</caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Value</th>
              <th scope="col">Sample</th>
            </tr>
          </thead>
          <tbody>
            {fontWeightSteps.map((step) => (
              <tr key={step}>
                <th scope="row">
                  <code>--font-weight-{step}</code>
                </th>
                <td>{tokenValue(`font-weight-${step}`)}</td>
                <td>
                  <TypeSample
                    sampleProperties={{
                      '--sample-font-weight': `var(--font-weight-${step})`,
                    }}
                  >
                    Perihelion
                  </TypeSample>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="line-height-heading"
      >
        <h2 id="line-height-heading">Line heights</h2>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">Line height tokens</caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {lineHeightSteps.map((step) => (
              <tr key={step}>
                <th scope="row">
                  <code>--line-height-{step}</code>
                </th>
                <td>{tokenValue(`line-height-${step}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="letter-spacing-heading"
      >
        <h2 id="letter-spacing-heading">Letter spacing</h2>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">Letter spacing tokens</caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Value</th>
              <th scope="col">Sample</th>
            </tr>
          </thead>
          <tbody>
            {letterSpacingSteps.map((step) => (
              <tr key={step}>
                <th scope="row">
                  <code>--letter-spacing-{step}</code>
                </th>
                <td>{tokenValue(`letter-spacing-${step}`)}</td>
                <td>
                  <TypeSample
                    sampleProperties={{
                      '--sample-letter-spacing': `var(--letter-spacing-${step})`,
                    }}
                  >
                    PERIHELION
                  </TypeSample>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Typography',
  component: Typography,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Typography>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    const rootFontSize = parseFloat(
      getComputedStyle(document.documentElement).fontSize
    );
    const sizeInRem = (element: HTMLElement) =>
      parseFloat(getComputedStyle(element).fontSize) / rootFontSize;

    // The page's h1 uses the global heading-1 role. The test viewport is wider
    // than 1024px, so the fluid h1 is at its max (3xl).
    await expect(
      sizeInRem(canvas.getByRole('heading', { level: 1 }))
    ).toBeCloseTo(2.5, 2);

    // Every data set is a table with column headers.
    const tables = canvas.getAllByRole('table');
    await expect(tables).toHaveLength(5);
    for (const table of tables) {
      await expect(
        table.querySelectorAll('th[scope="col"]').length
      ).toBeGreaterThan(1);
    }

    // Nothing on the page is below the 16px minimum.
    for (const element of canvas.getAllByText(/./)) {
      await expect(
        parseFloat(getComputedStyle(element).fontSize)
      ).toBeGreaterThanOrEqual(16);
    }
  },
};
