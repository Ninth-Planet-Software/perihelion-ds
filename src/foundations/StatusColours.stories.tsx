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

const statuses = ['success', 'warning', 'danger', 'info'] as const;
type Status = (typeof statuses)[number];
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
  ratioFor: (theme: SemanticColors, status: Status) => number;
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

function statusSampleProperties(status: Status): React.CSSProperties {
  return {
    '--status-sample-text-color': `var(--${status}-text-color)`,
    '--status-sample-bg-color': `var(--${status}-bg-color)`,
    '--status-sample-border-color': `var(--${status}-border-color)`,
  } as React.CSSProperties;
}

function StatusColours() {
  const lightTokens = themes[0].tokens;
  return (
    <div className={pageStyles.docsPage}>
      <h1>Status colours</h1>
      <p>
        Each status has a text, background and border colour. Use them together
        for alerts and messages, or use the text colour alone on a surface.
        Don't rely on colour by itself: pair it with a word or an icon.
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

      <section
        className={pageStyles.docsSection}
        aria-labelledby="status-tokens-heading"
      >
        <h2 id="status-tokens-heading">Status tokens</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Status colour tokens by theme. Each column header is a token name;
              replace {'{status}'} with the row's status.
            </caption>
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col">Theme</th>
                {statusParts.map((part) => (
                  <th key={part} scope="col">
                    <code>
                      --{'{status}'}-{part}
                    </code>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {statuses.flatMap((status) =>
                themes.map((theme) => (
                  <tr key={`${status}-${theme.name}`}>
                    <th scope="row">
                      <code>{status}</code>
                    </th>
                    <td>{theme.name}</td>
                    {statusParts.map((part: StatusPart) => {
                      const reference = theme.tokens[status][part].$value;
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
        aria-labelledby="status-contrast-heading"
      >
        <h2 id="status-contrast-heading">Contrast (WCAG AA)</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">
              Status colour contrast ratios by theme
            </caption>
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col">Theme</th>
                {contrastChecks.map((check) => (
                  <th key={check.label} scope="col">
                    {check.label} (min {check.minimum}:1)
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {statuses.flatMap((status) =>
                themes.map((theme) => (
                  <tr key={`${status}-${theme.name}`}>
                    <th scope="row">
                      <code>{status}</code>
                    </th>
                    <td>{theme.name}</td>
                    {contrastChecks.map((check) => (
                      <td key={check.label}>
                        {contrastResult(
                          check.ratioFor(theme.tokens, status),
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
    </div>
  );
}

const meta = {
  title: 'Foundations/Status Colours',
  component: StatusColours,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof StatusColours>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    // Every status passes every contrast check in both themes.
    await expect(canvas.queryAllByText(/Fail$/)).toHaveLength(0);
    await expect(canvas.getAllByText(/Pass$/)).toHaveLength(
      statuses.length * themes.length * contrastChecks.length
    );
  },
};
