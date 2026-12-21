import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { ExternalLink } from './ExternalLink';

const meta = {
  component: ExternalLink,
  parameters: { layout: 'padded' },
  args: { href: 'https://lucide.dev', children: 'Lucide' },
} satisfies Meta<typeof ExternalLink>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens in a new tab, safely, and says so to sighted and screen reader users. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole('link', {
      name: 'Lucide (opens in a new tab)',
    });
    await expect(link).toHaveAttribute('href', 'https://lucide.dev');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    // The icon is the visual cue; the hidden text is the spoken one.
    const icon = canvasElement.querySelector('svg')!;
    await expect(link).toContainElement(icon as unknown as HTMLElement);
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon.getBoundingClientRect().width).toBe(16);

    // Global link styles: link colour and underline.
    await expect(getComputedStyle(link).color).toBe(
      computedTokenColor('--link-text-color')
    );
    await expect(getComputedStyle(link).textDecorationLine).toBe('underline');

    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};

/** Inside a sentence, it reads and wraps like any other link. */
export const InText: Story = {
  render: (args) => (
    <p style={{ maxWidth: '20rem' }}>
      The icons come from{' '}
      <ExternalLink {...args}>the Lucide project</ExternalLink>, which is open
      source.
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', {
        name: 'the Lucide project (opens in a new tab)',
      })
    ).toBeVisible();
  },
};
