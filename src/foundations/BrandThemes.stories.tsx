import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import * as generatedTokens from '../styles/generated/tokens.js';
import { Button } from '@components/Button/Button';
import { Card } from '@components/Card/Card';
import styles from './BrandThemes.module.css';
import tableStyles from './DocsTable.module.css';

// Documents the brand themes: each brand's scale and the contrast of the
// accent roles built from it. Add a brand here when adding tokens/brand/<name>.json.

const tokenValues = generatedTokens as unknown as Record<string, string>;
const scaleSteps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

interface BrandTheme {
  hue: string;
  name: string;
  description: string;
  attribute: string;
}

const brandThemes: BrandTheme[] = [
  { hue: 'amber', name: 'Solar Amber', description: 'Warm orange-gold. Default.', attribute: 'none (default)' },
  { hue: 'coral', name: 'Corona Coral', description: 'Red-orange, like a solar flare.', attribute: 'data-brand="coral"' },
  { hue: 'indigo', name: 'Deep Indigo', description: 'Cool blue-violet.', attribute: 'data-brand="indigo"' },
];

function tokenHex(hue: string, step: string): string {
  return tokenValues[`Color${hue[0].toUpperCase()}${hue.slice(1)}${step}`];
}

function relativeLuminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5]
    .map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
    .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const [lighter, darker] = [relativeLuminance(foregroundHex), relativeLuminance(backgroundHex)].sort(
    (first, second) => second - first,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

interface ContrastRole {
  role: string;
  theme: 'Light' | 'Dark';
  minimum: number;
  ratioFor: (hue: string) => number;
}

// Mirrors tokens/semantic/{light,dark}/color.json: accent text/bg use brand
// 700 (light) and 300 (dark); borders use 600 and 400; cards sit on gray 0 / 900.
const contrastRoles: ContrastRole[] = [
  { role: 'Accent text on card', theme: 'Light', minimum: 4.5, ratioFor: (hue) => contrastRatio(tokenHex(hue, '700'), tokenHex('gray', '0')) },
  { role: 'Accent border on card', theme: 'Light', minimum: 3, ratioFor: (hue) => contrastRatio(tokenHex(hue, '600'), tokenHex('gray', '0')) },
  { role: 'Text on accent background', theme: 'Light', minimum: 4.5, ratioFor: (hue) => contrastRatio(tokenHex('gray', '0'), tokenHex(hue, '700')) },
  { role: 'Accent text on card', theme: 'Dark', minimum: 4.5, ratioFor: (hue) => contrastRatio(tokenHex(hue, '300'), tokenHex('gray', '900')) },
  { role: 'Accent border on card', theme: 'Dark', minimum: 3, ratioFor: (hue) => contrastRatio(tokenHex(hue, '400'), tokenHex('gray', '900')) },
  { role: 'Text on accent background', theme: 'Dark', minimum: 4.5, ratioFor: (hue) => contrastRatio(tokenHex('gray', '950'), tokenHex(hue, '300')) },
];

function BrandThemes() {
  return (
    <div className={styles.brandThemesPage}>
      <h1>Brand themes</h1>
      <p>
        Set <code>data-brand</code> on <code>&lt;html&gt;</code> to switch brand. It works with either colour theme. Use
        the Brand and Theme toolbar menus to preview.
      </p>

      <section className={styles.liveSample} aria-labelledby="live-sample-heading">
        <h2 id="live-sample-heading">Live sample</h2>
        <Card url="https://example.com">
          <Card.Tag>Featured</Card.Tag>
          <Card.Title>Perihelion</Card.Title>
          <Card.Content>Follows the Brand and Theme toolbar settings.</Card.Content>
          <Card.Status>Active</Card.Status>
        </Card>
        <div className={styles.buttonRow}>
          <Button.Primary onClick={() => {}}>Primary</Button.Primary>
          <Button onClick={() => {}}>Default</Button>
        </div>
      </section>

      <section className={styles.brandSection} aria-labelledby="brands-heading">
        <h2 id="brands-heading">Brands</h2>
        <table className={tableStyles.docsTable}>
          <caption className="visually-hidden">Available brands</caption>
          <thead>
            <tr>
              <th scope="col">Brand</th>
              <th scope="col">Attribute on &lt;html&gt;</th>
              <th scope="col">Palette hue</th>
              <th scope="col">Description</th>
            </tr>
          </thead>
          <tbody>
            {brandThemes.map((brand) => (
              <tr key={brand.hue}>
                <th scope="row">{brand.name}</th>
                <td>
                  <code>{brand.attribute}</code>
                </td>
                <td>
                  <code>--color-{brand.hue}-50</code> … <code>--color-{brand.hue}-950</code>
                </td>
                <td>{brand.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={styles.brandSection} aria-labelledby="scales-heading">
        <h2 id="scales-heading">Brand scales</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">Brand scale colours by step</caption>
            <thead>
              <tr>
                <th scope="col">Step</th>
                {brandThemes.map((brand) => (
                  <th key={brand.hue} scope="col">
                    {brand.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {scaleSteps.map((step) => (
                <tr key={step}>
                  <th scope="row">
                    <code>--brand-{step}</code>
                  </th>
                  {brandThemes.map((brand) => (
                    <td key={brand.hue}>
                      <span className={styles.swatchCell}>
                        <span
                          className={styles.swatchColor}
                          style={{ '--swatch-color': `var(--color-${brand.hue}-${step})` } as React.CSSProperties}
                          aria-hidden="true"
                        />
                        <code>{tokenHex(brand.hue, step)}</code>
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.brandSection} aria-labelledby="contrast-heading">
        <h2 id="contrast-heading">Accent contrast (WCAG AA)</h2>
        <div className={tableStyles.tableScroller}>
          <table className={tableStyles.docsTable}>
            <caption className="visually-hidden">Accent role contrast ratios for each brand</caption>
            <thead>
              <tr>
                <th scope="col">Theme</th>
                <th scope="col">Role</th>
                <th scope="col">Minimum</th>
                {brandThemes.map((brand) => (
                  <th key={brand.hue} scope="col">
                    {brand.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {contrastRoles.map((contrastRole) => (
                <tr key={`${contrastRole.theme}-${contrastRole.role}`}>
                  <td>{contrastRole.theme}</td>
                  <th scope="row">{contrastRole.role}</th>
                  <td>{contrastRole.minimum}:1</td>
                  {brandThemes.map((brand) => {
                    const ratio = contrastRole.ratioFor(brand.hue);
                    return (
                      <td key={brand.hue}>
                        {ratio.toFixed(2)}:1 {ratio >= contrastRole.minimum ? 'Pass' : 'Fail'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

const meta = {
  title: 'Foundations/Brand Themes',
  component: BrandThemes,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof BrandThemes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  play: async ({ canvas }) => {
    for (const brand of brandThemes) {
      await expect(canvas.getByRole('rowheader', { name: brand.name })).toBeVisible();
    }
    // Every accent role passes WCAG AA for every brand.
    await expect(canvas.queryAllByText(/Fail$/)).toHaveLength(0);
    await expect(canvas.getAllByText(/Pass$/)).toHaveLength(brandThemes.length * contrastRoles.length);
  },
};
