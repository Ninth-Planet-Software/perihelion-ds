import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import lightColorTokens from '../../tokens/semantic/light/color.json';
import darkColorTokens from '../../tokens/semantic/dark/color.json';
import styles from './StatusColours.module.css';
import pageStyles from './DocsPage.module.css';
import tableStyles from './DocsTable.module.css';
import {
  brandThemes,
  contrastRatio,
  contrastResult,
  referenceHex as brandReferenceHex,
  referenceLabel,
} from './tokenUtils';

// Status colours don't use the brand scale, so any brand resolves them.
const referenceHex = (reference: string) =>
  brandReferenceHex(reference, brandThemes[0].hue);

// Documents the status colours. Values are read from the semantic token JSON,
// so this page can't drift from the source.

const statuses = ['success', 'warning', 'danger', 'info'];
// Category colours carry no meaning: they tell categories apart, e.g. on
// badges. Each is a token group such as --category-blue-text-color.
const categoryHues = ['blue', 'green', 'yellow', 'amber', 'coral', 'indigo'];
const categories = categoryHues.map((hue) => `category-${hue}`);
const statusParts = ['text-color', 'bg-color', 'border-color'] as const;
type StatusPart = (typeof statusParts)[number];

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

interface ContrastCheck {
  label: string;
  minimum: number;
  ratioFor: (theme: SemanticColors, status: string) => number;
}

const contrastChecks: ContrastCheck[] = [
  {
    label: 'Text on status background',
    minimum: 4.5,
    ratioFor: (theme, status) =>
      contrastRatio(
        referenceHex(theme[status]['text-color'].$value),
        referenceHex(theme[status]['bg-color'].$value)
      ),
  },
  {
    label: 'Text on surface',
    minimum: 4.5,
    ratioFor: (theme, status) =>
      contrastRatio(
        referenceHex(theme[status]['text-color'].$value),
        referenceHex(theme.surface['bg-color'].$value)
      ),
  },
  {
    label: 'Text on page',
    minimum: 4.5,
    ratioFor: (theme, status) =>
      contrastRatio(
        referenceHex(theme[status]['text-color'].$value),
        referenceHex(theme.page['bg-color'].$value)
      ),
  },
  {
    label: 'Border on surface',
    minimum: 3,
    ratioFor: (theme, status) =>
      contrastRatio(
        referenceHex(theme[status]['border-color'].$value),
        referenceHex(theme.surface['bg-color'].$value)
      ),
  },
];

function statusSampleProperties(status: string): React.CSSProperties {
  return {
    '--status-sample-text-color': `var(--${status}-text-color)`,
    '--status-sample-bg-color': `var(--${status}-bg-color)`,
    '--status-sample-border-color': `var(--${status}-border-color)`,
  } as React.CSSProperties;
}

interface ColourGroupTablesProps {
  /** Token groups, one per row, such as success or category-blue. */
  groups: string[];
  /** The row header, such as Status or Category. */
  groupLabel: string;
  /** Prefix for the section heading ids. */
  idPrefix: string;
}

/** The token table and contrast table for a set of colour groups. */
function ColourGroupTables({
  groups,
  groupLabel,
  idPrefix,
}: ColourGroupTablesProps) {
  const placeholder = `{${groupLabel.toLowerCase()}}`;
  return (
    <>
      <section
        className={pageStyles.docsSection}
        aria-labelledby={`${idPrefix}-tokens-heading`}
      >
        <h2 id={`${idPrefix}-tokens-heading`}>{groupLabel} tokens</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              {groupLabel} colour tokens by theme. Each column header is a token
              name; replace {placeholder} with the row's{' '}
              {groupLabel.toLowerCase()}.
            </caption>
            <thead>
              <tr>
                <th scope="col">{groupLabel}</th>
                <th scope="col">Theme</th>
                {statusParts.map((part) => (
                  <th key={part} scope="col">
                    <code>
                      --{placeholder}-{part}
                    </code>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.flatMap((group) =>
                themes.map((theme) => (
                  <tr key={`${group}-${theme.name}`}>
                    <th scope="row">
                      <code>{group}</code>
                    </th>
                    <td>{theme.name}</td>
                    {statusParts.map((part: StatusPart) => {
                      const reference = theme.tokens[group][part].$value;
                      return (
                        <td key={part}>
                          <span className={tableStyles.swatchCell}>
                            <span
                              className={tableStyles.swatchColor}
                              style={
                                {
                                  '--swatch-color': referenceHex(reference),
                                } as React.CSSProperties
                              }
                              aria-hidden="true"
                            />
                            <code>{referenceLabel(reference)}</code>
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section
        className={pageStyles.docsSection}
        aria-labelledby={`${idPrefix}-contrast-heading`}
      >
        <h2 id={`${idPrefix}-contrast-heading`}>
          {groupLabel} contrast (WCAG AA)
        </h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              {groupLabel} colour contrast ratios by theme
            </caption>
            <thead>
              <tr>
                <th scope="col">{groupLabel}</th>
                <th scope="col">Theme</th>
                {contrastChecks.map((check) => (
                  <th key={check.label} scope="col">
                    {check.label} (min {check.minimum}:1)
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.flatMap((group) =>
                themes.map((theme) => (
                  <tr key={`${group}-${theme.name}`}>
                    <th scope="row">
                      <code>{group}</code>
                    </th>
                    <td>{theme.name}</td>
                    {contrastChecks.map((check) => (
                      <td key={check.label}>
                        {contrastResult(
                          check.ratioFor(theme.tokens, group),
                          check.minimum
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function StatusColours() {
  const lightTokens = themes[0].tokens;
  return (
    <div className={pageStyles.docsPage}>
      <h1>Status and category colours</h1>
      <p>
        Each status has a text, background and border colour. Use them together
        for alerts and messages, or use the text colour alone on a surface.
        Don't rely on colour by itself: pair it with a word or an icon.
      </p>
      <p>
        Category colours work the same way but carry no meaning. They tell
        categories apart, such as the topics on badges, so the badge's words
        still say what it is.
      </p>

      <section
        className={pageStyles.docsSection}
        aria-labelledby="status-samples-heading"
      >
        <h2 id="status-samples-heading">Samples</h2>
        <div className={styles.statusSamples}>
          {statuses.map((status) => (
            <p
              key={status}
              className={styles.statusSample}
              style={statusSampleProperties(status)}
            >
              <span className={styles.statusSampleName}>
                {status[0].toUpperCase() + status.slice(1)}
              </span>
              <span>{lightTokens[status]['text-color'].$description}</span>
            </p>
          ))}
        </div>
      </section>

      <ColourGroupTables
        groups={statuses}
        groupLabel="Status"
        idPrefix="status"
      />
      <ColourGroupTables
        groups={categories}
        groupLabel="Category"
        idPrefix="category"
      />
    </div>
  );
}

const meta = {
  title: 'Foundations/Status and Category Colours',
  component: StatusColours,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof StatusColours>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    // Every status and category passes every contrast check in both themes.
    await expect(canvas.queryAllByText(/Fail$/)).toHaveLength(0);
    await expect(canvas.getAllByText(/Pass$/)).toHaveLength(
      (statuses.length + categories.length) *
        themes.length *
        contrastChecks.length
    );
  },
};
