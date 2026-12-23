import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { initialsOf } from '@util/initialsOf';
import { Avatar } from './Avatar';

// A tiny photo as a data URL, so the stories don't need the network.
const photo =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#888"/></svg>'
  );

const meta = {
  component: Avatar,
  parameters: { layout: 'centered' },
  args: { name: 'Ada Lovelace' },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Initials in a circle, named for screen readers by the full name. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'Ada Lovelace' });
    await expect(avatar).toHaveTextContent('AL');
    const box = avatar.getBoundingClientRect();
    await expect(box.width).toBe(44);
    await expect(box.height).toBe(44);
    await expect(getComputedStyle(avatar).borderRadius).not.toBe('0px');
  },
};

/** One or two initials: the first and last words. */
export const Initials: Story = {
  play: async () => {
    await expect(initialsOf('Ada Lovelace')).toBe('AL');
    await expect(initialsOf('  grace brewster murray hopper ')).toBe('GH');
    await expect(initialsOf('Sam')).toBe('S');
    await expect(initialsOf('')).toBe('');
  },
};

/** sm 32px, md 44px, lg 48px. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
      <Avatar {...args} name="Small" size="sm" />
      <Avatar {...args} name="Medium" size="md" />
      <Avatar {...args} name="Large" size="lg" />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const [name, size] of [
      ['Small', 32],
      ['Medium', 44],
      ['Large', 48],
    ] as const) {
      await expect(
        canvas.getByRole('img', { name }).getBoundingClientRect().width
      ).toBe(size);
    }
  },
};

/** Without a colour, one is picked from the name, so the same name always matches. A colour can be set. */
export const Colours: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
      <Avatar name="Sam Rivers" />
      <Avatar name="Sam Rivers" size="sm" />
      <Avatar name="Alex Chen" colour="coral" />
    </div>
  ),
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole('img', { name: 'Sam Rivers' });
    await expect(getComputedStyle(first).backgroundColor).toBe(
      getComputedStyle(second).backgroundColor
    );
    const alex = canvas.getByRole('img', { name: 'Alex Chen' });
    await expect(getComputedStyle(alex).backgroundColor).toBe(
      computedTokenColor('--category-coral-bg-color')
    );
    await expect(getComputedStyle(alex).color).toBe(
      computedTokenColor('--category-coral-text-color')
    );
  },
};

/** A photo, with the name as its alt text. */
export const Photo: Story = {
  args: { src: photo },
  play: async ({ canvas }) => {
    const image = canvas.getByRole('img', { name: 'Ada Lovelace' });
    await expect(image.tagName).toBe('IMG');
    await expect(image.getBoundingClientRect().width).toBe(44);
  },
};

/** If the photo fails to load, the initials show instead. */
export const BrokenPhoto: Story = {
  args: { src: 'data:image/png;base64,broken' },
  play: async ({ canvas }) => {
    const avatar = await canvas.findByText('AL');
    await expect(avatar).toHaveAttribute('role', 'img');
  },
};

/** Beside the written name, it's hidden from screen readers so the name isn't read twice. */
export const Decorative: Story = {
  render: (args) => (
    <p style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
      <Avatar {...args} decorative />
      Ada Lovelace
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvas.getByText('AL')).toHaveAttribute('aria-hidden', 'true');
  },
};
