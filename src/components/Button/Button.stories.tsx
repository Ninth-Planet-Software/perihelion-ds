import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { Trash } from 'lucide-react';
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

/** aria-label replaces the button's name for screen readers. */
export const AriaLabel: Story = {
  args: { 'aria-label': 'Delete draft', children: 'Delete' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Delete draft' })).toBeVisible();
  },
};

async function expectIconButton(button: HTMLElement) {
  // Square, at --control-height-md (44px).
  const { width, height } = button.getBoundingClientRect();
  await expect(width).toBe(44);
  await expect(height).toBe(44);
  // The icon is decorative: the label is the only name.
  await expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
}

/** Icon-only: a square button named by its label. */
export const IconOnly: Story = {
  render: (args) => <Button.Icon icon={Trash} label="Delete" onClick={args.onClick} />,
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Delete' });
    await expectIconButton(button);
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/** The label shows as a tooltip on hover, but screen readers hear it only once, as the name. */
export const IconOnlyTooltip: Story = {
  render: (args) => <Button.Icon icon={Trash} label="Delete" onClick={args.onClick} />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Delete' });
    await expect(button).not.toHaveAttribute('aria-describedby');
    const tooltip = canvas.getByText('Delete');
    await expect(tooltip).toHaveAttribute('aria-hidden', 'true');

    await userEvent.hover(button);
    await waitFor(() => expect(getComputedStyle(tooltip).visibility).toBe('visible'));
    await userEvent.unhover(button);
    await waitFor(() => expect(getComputedStyle(tooltip).visibility).toBe('hidden'));

    // Keyboard focus shows it too.
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(tooltip).visibility).toBe('visible'));
  },
};

export const PrimaryIconOnly: Story = {
  render: (args) => <Button.Icon icon={Trash} label="Delete" onClick={args.onClick} primary />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Delete' });
    await expectIconButton(button);
    await expect(getComputedStyle(button).backgroundColor).toBe(computedTokenColor('--accent-bg-color'));
  },
};

export const DisabledIconOnly: Story = {
  render: (args) => <Button.Icon icon={Trash} label="Delete" onClick={args.onClick} disabled />,
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Delete' });
    await expectIconButton(button);
    await expectDisabledButton(button, args.onClick);
  },
};
