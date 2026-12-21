import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import borderTokens from '../../tokens/global/border.json';
import sizeTokens from '../../tokens/global/size.json';
import breakpointTokens from '../../tokens/global/breakpoint.json';
import zIndexTokens from '../../tokens/global/z-index.json';
import styles from './LayoutAndSizing.module.css';
import pageStyles from './DocsPage.module.css';
import tableStyles from './DocsTable.module.css';

// Documents border widths, sizes, breakpoints and stacking order. Values are
// read from the token JSON, so this page can't drift from the source.

interface Token<Value> {
  $value: Value;
  $description?: string;
}

/** Token entries of a group, skipping $type and $description. */
function tokenEntries<Value>(group: object): [string, Token<Value>][] {
  return Object.entries(group).filter(([name]) => !name.startsWith('$')) as [
    string,
    Token<Value>,
  ][];
}

function toPixels(value: string): string {
  if (value.endsWith('rem')) {
    return `${parseFloat(value) * 16}px`;
  }
  return value;
}

interface SizeTableProps {
  id: string;
  title: string;
  prefix: string;
  group: object;
  sampleClassName?: string;
}

function SizeTable({
  id,
  title,
  prefix,
  group,
  sampleClassName,
}: SizeTableProps) {
  return (
    <section className={pageStyles.docsSection} aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <div className={tableStyles.tableScroller}>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">{title} tokens</caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Value</th>
              <th scope="col">Pixels</th>
              <th scope="col">Description</th>
              {sampleClassName && <th scope="col">Sample</th>}
            </tr>
          </thead>
          <tbody>
            {tokenEntries<string>(group).map(([name, token]) => (
              <tr key={name}>
                <th scope="row">
                  <code>
                    --{prefix}-{name}
                  </code>
                </th>
                <td>
                  <code>{token.$value}</code>
                </td>
                <td>{toPixels(token.$value)}</td>
                <td>{token.$description ?? ''}</td>
                {sampleClassName && (
                  <td>
                    <span
                      className={sampleClassName}
                      style={
                        {
                          '--layout-sample-size': `var(--${prefix}-${name})`,
                        } as React.CSSProperties
                      }
                      aria-hidden="true"
                    />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function LayoutAndSizing() {
  return (
    <div className={pageStyles.docsPage}>
      <h1>Layout and sizing</h1>
      <p>
        Border widths, icon and control sizes, container widths, breakpoints and
        stacking order.
      </p>

      <SizeTable
        id="border-width-heading"
        title="Border widths"
        prefix="border-width"
        group={borderTokens['border-width']}
        sampleClassName={styles.borderSample}
      />
      <SizeTable
        id="icon-size-heading"
        title="Icon sizes"
        prefix="icon-size"
        group={sizeTokens['icon-size']}
        sampleClassName={styles.sizeSample}
      />
      <SizeTable
        id="control-height-heading"
        title="Control heights"
        prefix="control-height"
        group={sizeTokens['control-height']}
        sampleClassName={styles.controlSample}
      />
      <SizeTable
        id="container-width-heading"
        title="Container widths"
        prefix="container-width"
        group={sizeTokens['container-width']}
      />

      <section
        className={pageStyles.docsSection}
        aria-labelledby="breakpoint-heading"
      >
        <h2 id="breakpoint-heading">Breakpoints</h2>
        <p>
          CSS custom properties don't work inside <code>@media</code>, so write
          the value itself in media queries. Styles are mobile-first: use{' '}
          <code>min-width</code>.
        </p>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">
            Breakpoint tokens and how to use them in media queries
          </caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Value</th>
              <th scope="col">Description</th>
              <th scope="col">Media query</th>
            </tr>
          </thead>
          <tbody>
            {tokenEntries<string>(breakpointTokens.breakpoint).map(
              ([name, token]) => (
                <tr key={name}>
                  <th scope="row">
                    <code>--breakpoint-{name}</code>
                  </th>
                  <td>
                    <code>{token.$value}</code>
                  </td>
                  <td>{token.$description}</td>
                  <td>
                    <code>@media (min-width: {token.$value})</code>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="z-index-heading"
      >
        <h2 id="z-index-heading">Stacking order</h2>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">
            z-index tokens, lowest to highest
          </caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Value</th>
              <th scope="col">Description</th>
            </tr>
          </thead>
          <tbody>
            {tokenEntries<number>(zIndexTokens['z-index']).map(
              ([name, token]) => (
                <tr key={name}>
                  <th scope="row">
                    <code>--z-index-{name}</code>
                  </th>
                  <td>
                    <code>{token.$value}</code>
                  </td>
                  <td>{token.$description}</td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Layout and Sizing',
  component: LayoutAndSizing,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof LayoutAndSizing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    // Every data set is a table with column headers.
    const tables = canvas.getAllByRole('table');
    await expect(tables).toHaveLength(6);
    for (const table of tables) {
      await expect(
        table.querySelectorAll('th[scope="col"]').length
      ).toBeGreaterThan(1);
    }
    // The z-index scale is in ascending order.
    const zIndexValues = tokenEntries<number>(zIndexTokens['z-index']).map(
      ([, token]) => token.$value
    );
    await expect(zIndexValues).toEqual(
      [...zIndexValues].sort((first, second) => first - second)
    );
  },
};
