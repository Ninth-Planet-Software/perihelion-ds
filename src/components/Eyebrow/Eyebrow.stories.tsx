import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { Eyebrow } from './Eyebrow';

const meta = {
  component: Eyebrow,
  parameters: { layout: 'centered' },
  args: { children: 'Projects' },
  argTypes: {
    tone: { options: ['accent', 'muted'], control: { type: 'inline-radio' } },
    as: { options: ['p', 'span'], control: { type: 'inline-radio' } },
  },
} satisfies Meta<typeof Eyebrow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Accent by default: uppercase, widely spaced, at the page's text size. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const eyebrow = canvas.getByText('Projects');
    const eyebrowStyles = getComputedStyle(eyebrow);
    await expect(eyebrow.tagName).toBe('P');
    await expect(eyebrowStyles.color).toBe(
      computedTokenColor('--accent-text-color')
    );
    await expect(eyebrowStyles.textTransform).toBe('uppercase');
    await expect(parseFloat(eyebrowStyles.letterSpacing)).toBeGreaterThan(0);
    // Screen readers get the source text, not capitals.
    await expect(eyebrow.textContent).toBe('Projects');
    // At least 16px, like the rest of the page.
    await expect(parseFloat(eyebrowStyles.fontSize)).toBeGreaterThanOrEqual(16);
  },
};

/** Muted, for places where the title below is already accent, such as cards. */
export const Muted: Story = {
  args: { tone: 'muted' },
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByText('Projects')).color).toBe(
      computedTokenColor('--muted-text-color')
    );
  },
};

/** A span, for use inside other text or inline layouts. */
export const AsSpan: Story = {
  args: { as: 'span' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Projects').tagName).toBe('SPAN');
  },
};
