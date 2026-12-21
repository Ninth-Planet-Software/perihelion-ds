import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import {
  Check,
  Plus,
  Settings,
  Trash,
  TriangleExclamationPoint,
} from 'lucide-react';
import { Button } from '@components/Button/Button';
import { Icon, type IconSize } from './Icon';

const iconChoices = { Check, Plus, Settings, Trash, TriangleExclamationPoint };

const meta = {
  component: Icon,
  parameters: { layout: 'centered' },
  args: { icon: Trash },
  argTypes: {
    icon: {
      options: Object.keys(iconChoices),
      mapping: iconChoices,
      control: { type: 'select' },
    },
    size: {
      options: ['sm', 'md', 'lg', 'xl'] satisfies IconSize[],
      control: { type: 'inline-radio' },
    },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The rendered size of an icon's <svg>, in px. */
function renderedWidth(icon: Element): number {
  return icon.getBoundingClientRect().width;
}

/** Decorative by default: screen readers skip it. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector('svg');
    await expect(icon).not.toBeNull();
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon).not.toHaveAttribute('role');
    // md: --icon-size-md, 24px.
    await expect(renderedWidth(icon!)).toBe(24);
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div
      style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}
    >
      <Icon {...args} size="sm" />
      <Icon {...args} size="md" />
      <Icon {...args} size="lg" />
      <Icon {...args} size="xl" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const icons = [...canvasElement.querySelectorAll('svg')];
    // --icon-size-sm, md, lg and xl.
    await expect(icons.map(renderedWidth)).toEqual([16, 24, 32, 48]);
    for (const icon of icons) {
      await expect(renderedWidth(icon)).toBe(
        icon.getBoundingClientRect().height
      );
    }
  },
};

/** With a label, the icon is an image with that name. */
export const Labelled: Story = {
  args: { icon: TriangleExclamationPoint, label: 'Warning' },
  play: async ({ canvas }) => {
    const icon = canvas.getByRole('img', { name: 'Warning' });
    await expect(icon).not.toHaveAttribute('aria-hidden');
  },
};

/** Icons draw in currentColor, so they take the colour of the text around them. */
export const InheritsTextColour: Story = {
  args: { icon: TriangleExclamationPoint },
  render: (args) => (
    <p
      style={{
        color: 'var(--danger-text-color)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
      }}
    >
      <Icon {...args} size="sm" />
      Payment failed
    </p>
  ),
  play: async ({ canvas, canvasElement }) => {
    const text = canvas.getByText('Payment failed');
    const icon = canvasElement.querySelector('svg')!;
    await expect(getComputedStyle(icon).stroke).toBe(
      getComputedStyle(text).color
    );
  },
};

/** Next to text that says the same thing, the icon stays decorative. */
export const InButton: Story = {
  args: { icon: Plus },
  render: (args) => (
    <Button onClick={fn()}>
      <Icon {...args} size="sm" /> Add item
    </Button>
  ),
  play: async ({ canvas }) => {
    // The button's name is its text alone.
    await expect(
      canvas.getByRole('button', { name: 'Add item' })
    ).toBeVisible();
  },
};
