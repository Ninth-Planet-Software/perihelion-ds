import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import * as generatedTokens from '../styles/generated/tokens.js';
import { Button } from '@components/Button/Button';
import { Card } from '@components/Card/Card';
import styles from './BrandThemes.module.css';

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
  { hue: 'amber', name: 'Solar Amber', description: 'Default. Warm orange-gold.', attribute: 'none (default)' },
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

interface ContrastCheck {
  role: string;
  theme: 'Light' | 'Dark';
  ratio: number;
  minimum: number;
}

// Mirrors tokens/semantic/{light,dark}/color.json: accent text/bg use brand
// 700 (light) and 300 (dark); borders use 600 and 400; cards sit on gray 0 / 900.
function contrastChecks(hue: string): ContrastCheck[] {
  const lightSurface = tokenHex('gray', '0');
  const darkSurface = tokenHex('gray', '900');
  return [
    { role: 'Accent text on card', theme: 'Light', ratio: contrastRatio(tokenHex(hue, '700'), lightSurface), minimum: 4.5 },
    { role: 'Accent border on card', theme: 'Light', ratio: contrastRatio(tokenHex(hue, '600'), lightSurface), minimum: 3 },
    { role: 'Text on accent background', theme: 'Light', ratio: contrastRatio(lightSurface, tokenHex(hue, '700')), minimum: 4.5 },
    { role: 'Accent text on card', theme: 'Dark', ratio: contrastRatio(tokenHex(hue, '300'), darkSurface), minimum: 4.5 },
    { role: 'Accent border on card', theme: 'Dark', ratio: contrastRatio(tokenHex(hue, '400'), darkSurface), minimum: 3 },
    { role: 'Text on accent background', theme: 'Dark', ratio: contrastRatio(tokenHex('gray', '950'), tokenHex(hue, '300')), minimum: 4.5 },
  ];
}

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

      {brandThemes.map((brand) => (
        <section key={brand.hue} className={styles.brandSection} aria-labelledby={`brand-${brand.hue}`}>
          <h2 id={`brand-${brand.hue}`}>{brand.name}</h2>
          <p>
            {brand.description} Attribute: <code>{brand.attribute}</code>
          </p>
          <ul className={styles.swatchList} aria-label={`${brand.name} scale`}>
            {scaleSteps.map((step) => (
              <li key={step} className={styles.swatchItem}>
                <span
                  className={styles.swatchColor}
                  style={{ '--swatch-color': `var(--color-${brand.hue}-${step})` } as React.CSSProperties}
                  aria-hidden="true"
                />
                <span>{step}</span>
                <span>{tokenHex(brand.hue, step)}</span>
              </li>
            ))}
          </ul>
          <table className={styles.contrastTable}>
            <caption className="visually-hidden">{brand.name} accent contrast</caption>
            <thead>
              <tr>
                <th scope="col">Theme</th>
                <th scope="col">Role</th>
                <th scope="col">Contrast</th>
                <th scope="col">WCAG AA</th>
              </tr>
            </thead>
            <tbody>
              {contrastChecks(brand.hue).map((check) => (
                <tr key={`${check.theme}-${check.role}`}>
                  <td>{check.theme}</td>
                  <td>{check.role}</td>
                  <td>{check.ratio.toFixed(2)}:1</td>
                  <td>{check.ratio >= check.minimum ? `Pass (≥ ${check.minimum}:1)` : `Fail (< ${check.minimum}:1)`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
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
      await expect(canvas.getByRole('heading', { level: 2, name: brand.name })).toBeVisible();
    }
    // Every accent role passes WCAG AA for every brand.
    await expect(canvas.queryAllByText(/^Fail/)).toHaveLength(0);
    await expect(canvas.getAllByText(/^Pass/)).toHaveLength(brandThemes.length * 6);
  },
};
