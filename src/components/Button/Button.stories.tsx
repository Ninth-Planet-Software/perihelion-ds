import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Trash } from 'lucide-react';
import { Icon } from '@components/Icon/Icon';
import { Button } from './Button';

const meta = {
  component: Button,
  parameters: { layout: 'centered' },
  args: { onClick: fn(), children: 'Button' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: /button/i });
    await expect(button).toBeVisible();
    // At least --control-height-md (44px): the WCAG 2.5.5 enhanced target size.
    await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  },
};

export const Primary: Story = {
  render: (args) => <Button.Primary {...args} />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: /button/i });
    await expect(button).toBeVisible();
  },
};

export const ClickInteraction: Story = {
  args: { children: 'Click me' },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: /click me/i });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/** Resolves a custom property to the colour the browser computes for it. */
function computedTokenColor(propertyName: string): string {
  const probe = document.createElement('div');
  probe.style.color = `var(${propertyName})`;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

async function expectDisabledButton(button: HTMLElement, onClick: () => void) {
  await expect(button).toBeDisabled();
  const buttonStyles = getComputedStyle(button);
  await expect(buttonStyles.color).toBe(computedTokenColor('--disabled-text-color'));
  await expect(buttonStyles.backgroundColor).toBe(computedTokenColor('--disabled-bg-color'));
  await expect(buttonStyles.borderTopColor).toBe(computedTokenColor('--disabled-border-color'));
  await expect(buttonStyles.cursor).toBe('not-allowed');

  // Clicking does nothing, and Tab skips it.
  await userEvent.click(button, { pointerEventsCheck: 0 });
  await expect(onClick).not.toHaveBeenCalled();
  await userEvent.tab();
  await expect(button).not.toHaveFocus();
}

export const Disabled: Story = {
  args: { disabled: true, children: 'Disabled' },
  play: async ({ canvas, args }) => {
    await expectDisabledButton(canvas.getByRole('button', { name: 'Disabled' }), args.onClick);
  },
};

export const PrimaryDisabled: Story = {
  args: { disabled: true, children: 'Disabled' },
  render: (args) => <Button.Primary {...args} />,
  play: async ({ canvas, args }) => {
    await expectDisabledButton(canvas.getByRole('button', { name: 'Disabled' }), args.onClick);
  },
};

export const KeyboardPress: Story = {
  args: { children: 'Press me' },
  play: async ({ canvas, args }) => {
    // A native <button type="button">: Enter and Space both activate it.
    const button = canvas.getByRole('button', { name: 'Press me' });
    await expect(button).toHaveAttribute('type', 'button');
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

/** Icon-only: aria-label names the button, and the icon stays decorative. */
export const IconOnly: Story = {
  args: { 'aria-label': 'Delete', children: <Icon icon={Trash} /> },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Delete' });
    await expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const PrimaryIconOnly: Story = {
  args: { 'aria-label': 'Delete', children: <Icon icon={Trash} /> },
  render: (args) => <Button.Primary {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Delete' })).toHaveAttribute('aria-label', 'Delete');
  },
};
