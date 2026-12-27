import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { CircleCheck } from 'lucide-react';
import lightColorTokens from '../../../tokens/semantic/light/color.json';
import darkColorTokens from '../../../tokens/semantic/dark/color.json';
import { computedTokenColor } from '@util/computedTokenColor';
import {
  brandThemes,
  contrastRatio,
  referenceHex,
} from '../../foundations/tokenUtils';
import { Badge, type BadgeCategory, type BadgeTone } from './Badge';

const tones = [
  'neutral',
  'accent',
  'success',
  'warning',
  'danger',
  'info',
] as const satisfies BadgeTone[];

/** The semantic token group each tone uses. */
const toneTokenGroups: Record<BadgeTone, string> = {
  neutral: 'neutral-subtle',
  accent: 'accent-subtle',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
};

const toneExamples: Record<BadgeTone, string> = {
  neutral: 'Draft',
  accent: 'New',
  success: 'Live',
  warning: 'In progress',
  danger: 'Rejected',
  info: 'Beta',
};

const meta = {
  component: Badge,
  parameters: { layout: 'centered' },
  args: { children: 'Draft' },
  argTypes: {
    tone: { options: tones, control: { type: 'select' } },
    icon: { control: false },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

async function expectGroupColours(badge: HTMLElement, tokenGroup: string) {
  const badgeStyles = getComputedStyle(badge);
  await expect(badgeStyles.color).toBe(
    computedTokenColor(`--${tokenGroup}-text-color`)
  );
  await expect(badgeStyles.backgroundColor).toBe(
    computedTokenColor(`--${tokenGroup}-bg-color`)
  );
  await expect(badgeStyles.borderTopColor).toBe(
    computedTokenColor(`--${tokenGroup}-border-color`)
  );
}

/** Neutral by default. A badge is plain text to screen readers. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const badge = canvas.getByText('Draft');
    await expectGroupColours(badge, toneTokenGroups.neutral);
    // At least 16px text, like the rest of the page.
    await expect(
      parseFloat(getComputedStyle(badge).fontSize)
    ).toBeGreaterThanOrEqual(16);
  },
};

type SemanticColors = Record<string, Record<string, { $value: string }>>;
const themeTokens: SemanticColors[] = [
  lightColorTokens as unknown as SemanticColors,
  darkColorTokens as unknown as SemanticColors,
];

export const Tones: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
      {tones.map((tone) => (
        <Badge key={tone} icon={args.icon} tone={tone}>
          {toneExamples[tone]}
        </Badge>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const tone of tones) {
      await expectGroupColours(
        canvas.getByText(toneExamples[tone]),
        toneTokenGroups[tone]
      );
    }

    // Text passes WCAG AA on its badge background, for every tone, brand and theme.
    for (const tokens of themeTokens) {
      for (const brand of brandThemes) {
        for (const tone of tones) {
          const group = tokens[toneTokenGroups[tone]];
          const ratio = contrastRatio(
            referenceHex(group['text-color'].$value, brand.hue),
            referenceHex(group['bg-color'].$value, brand.hue)
          );
          await expect(
            ratio,
            `${tone} badge, ${brand.name}`
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  },
};

/** An icon can lead the text. It's decorative, so screen readers read the text alone. */
export const WithIcon: Story = {
  args: { tone: 'success', icon: CircleCheck, children: 'Live' },
  play: async ({ canvas, canvasElement }) => {
    const badge = canvas.getByText('Live');
    const icon = canvasElement.querySelector('svg')!;
    await expect(badge).toContainElement(icon as unknown as HTMLElement);
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    // sm icon: 16px.
    await expect(icon.getBoundingClientRect().width).toBe(16);
  },
};

/** Inside a parent that stretches its children, the badge still hugs its text. */
export const InStretchingParent: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', width: '20rem' }}>
      <Badge {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const badge = canvas.getByText('Draft');
    await expect(badge.getBoundingClientRect().width).toBeLessThan(160);
  },
};

const categoryExamples: Record<BadgeCategory, string> = {
  blue: 'Design',
  green: 'Code',
  yellow: 'Notes',
  amber: 'Talks',
  coral: 'Travel',
  indigo: 'Music',
};
const categories = Object.keys(categoryExamples) as BadgeCategory[];

/** Category colours tell categories apart, e.g. post topics. They carry no meaning, so the words do the work. */
export const Categories: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
      {categories.map((category) => (
        <Badge key={category} icon={args.icon} category={category}>
          {categoryExamples[category]}
        </Badge>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const category of categories) {
      await expectGroupColours(
        canvas.getByText(categoryExamples[category]),
        `category-${category}`
      );
    }

    // Text passes WCAG AA on its badge background, in both themes.
    for (const tokens of themeTokens) {
      for (const category of categories) {
        const group = tokens[`category-${category}`];
        const ratio = contrastRatio(
          referenceHex(group['text-color'].$value, brandThemes[0].hue),
          referenceHex(group['bg-color'].$value, brandThemes[0].hue)
        );
        await expect(ratio, `${category} badge`).toBeGreaterThanOrEqual(4.5);
      }
    }
  },
};
