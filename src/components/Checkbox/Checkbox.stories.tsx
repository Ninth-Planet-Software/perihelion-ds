import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { Checkbox } from './Checkbox';

/** Holds its own state, like an app would. */
function CheckboxExample({
  label,
  initialChecked = false,
}: {
  label: string;
  initialChecked?: boolean;
}) {
  const [checked, setChecked] = useState(initialChecked);
  return <Checkbox label={label} checked={checked} onChange={setChecked} />;
}

const meta = {
  component: Checkbox,
  parameters: { layout: 'padded' },
  args: {
    label: 'Enable anonymous analytics',
    checked: false,
    onChange: fn(),
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

// The box is the input; the tick is the svg beside it.
const tickFor = (checkbox: HTMLElement) =>
  checkbox.parentElement!.querySelector('svg')!;

/** Click the box or the label, or press Space. Checked, it gets the accent fill and a tick. */
export const Default: Story = {
  render: (args) => <CheckboxExample label={String(args.label)} />,
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole('checkbox', {
      name: 'Enable anonymous analytics',
    });
    await expect(checkbox).not.toBeChecked();
    await expect(getComputedStyle(tickFor(checkbox)).visibility).toBe('hidden');
    // The unchecked outline uses the 3:1 control border.
    await expect(getComputedStyle(checkbox).borderTopColor).toBe(
      computedTokenColor('--control-border-color')
    );

    // The label text is part of the click target.
    await userEvent.click(canvas.getByText('Enable anonymous analytics'));
    await expect(checkbox).toBeChecked();
    await expect(getComputedStyle(tickFor(checkbox)).visibility).toBe(
      'visible'
    );
    // The fill fades in, so wait for the transition to finish.
    await Promise.all(
      checkbox.getAnimations().map((animation) => animation.finished)
    );
    await expect(getComputedStyle(checkbox).backgroundColor).toBe(
      computedTokenColor('--accent-bg-color')
    );
    await expect(getComputedStyle(tickFor(checkbox)).color).toBe(
      computedTokenColor('--on-accent-text-color')
    );

    // The tick lets clicks through: at the box's centre, the input is on top.
    const box = checkbox.getBoundingClientRect();
    await expect(
      document.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2
      )
    ).toBe(checkbox);
    await userEvent.click(checkbox);
    await expect(checkbox).not.toBeChecked();

    // Keyboard: Tab to it, Space toggles it. Start from nothing focused.
    checkbox.blur();
    await userEvent.tab();
    await expect(checkbox).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(checkbox).toBeChecked();
  },
};

/** Reports the new state through onChange. */
export const Checked: Story = {
  args: { checked: true },
  play: async ({ args, canvas }) => {
    const checkbox = canvas.getByRole('checkbox');
    await expect(checkbox).toBeChecked();
    await userEvent.click(checkbox);
    await expect(args.onChange).toHaveBeenCalledWith(false);
  },
};

/** The box is 20px, and the row meets the 32px target size. */
export const Size: Story = {
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole('checkbox');
    const box = checkbox.getBoundingClientRect();
    await expect(box.width).toBe(20);
    await expect(box.height).toBe(20);
    const row = checkbox.closest('label')!.getBoundingClientRect();
    await expect(row.height).toBeGreaterThanOrEqual(32);
  },
};

/** Can't be changed or focused, and is dimmed. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas }) => {
    const checkbox = canvas.getByRole('checkbox');
    await expect(checkbox).toBeDisabled();
    await userEvent.click(checkbox.closest('label')!);
    await expect(args.onChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(checkbox).not.toHaveFocus();
    await expect(getComputedStyle(checkbox.closest('label')!).color).toBe(
      computedTokenColor('--disabled-text-color')
    );
  },
};

/** Disabled and checked: the tick shows, in the disabled colours. */
export const DisabledChecked: Story = {
  args: { disabled: true, checked: true },
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole('checkbox');
    await expect(checkbox).toBeChecked();
    await expect(getComputedStyle(checkbox).backgroundColor).toBe(
      computedTokenColor('--disabled-bg-color')
    );
    await expect(getComputedStyle(tickFor(checkbox)).color).toBe(
      computedTokenColor('--disabled-text-color')
    );
  },
};

/** A long label wraps, and the box stays beside its first line. */
export const LongLabel: Story = {
  args: {
    label:
      'Send me a weekly summary of new components, token changes and releases',
  },
  render: (args) => (
    <div style={{ maxWidth: '16rem' }}>
      <Checkbox {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole('checkbox');
    const label = canvas.getByText(/weekly summary/);
    const labelBox = label.getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(label).lineHeight);
    await expect(labelBox.height).toBeGreaterThan(lineHeight * 1.5);
    // The box's centre sits within the first line.
    const box = checkbox.getBoundingClientRect();
    const boxCentre = box.top + box.height / 2;
    await expect(boxCentre).toBeGreaterThan(labelBox.top);
    await expect(boxCentre).toBeLessThan(labelBox.top + lineHeight);
  },
};

/** In a form, name and value are submitted like any checkbox. */
export const InAForm: Story = {
  args: { name: 'analytics', value: 'yes', checked: true },
  render: (args) => (
    <form aria-label="Settings">
      <Checkbox {...args} />
    </form>
  ),
  play: async ({ canvas }) => {
    const form = canvas.getByRole('form', { name: 'Settings' });
    const formData = new FormData(form as HTMLFormElement);
    await expect(formData.get('analytics')).toBe('yes');
  },
};
