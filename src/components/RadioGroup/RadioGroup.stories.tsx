import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { RadioGroup, type RadioOption } from './RadioGroup';

const plans: RadioOption[] = [
  { value: 'free', label: 'Free', hint: 'One project' },
  { value: 'pro', label: 'Pro', hint: 'Unlimited projects' },
  { value: 'team', label: 'Team', hint: 'Shared projects and roles' },
];

/** Holds its own value, like an app would. */
function RadioGroupExample(props: React.ComponentProps<typeof RadioGroup>) {
  const [value, setValue] = useState(props.value ?? '');
  return <RadioGroup {...props} value={value} onChange={setValue} />;
}

const meta = {
  component: RadioGroup,
  parameters: { layout: 'padded' },
  args: { label: 'Plan', options: plans, onChange: fn() },
  render: (args) => <RadioGroupExample {...args} />,
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A named group. Clicking an option's label chooses it; the chosen circle gets an accent dot. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Plan' });
    await expect(group.tagName).toBe('FIELDSET');
    const pro = canvas.getByRole('radio', { name: 'Pro' });
    await expect(pro).toHaveAccessibleDescription('Unlimited projects');

    await userEvent.click(canvas.getByText('Pro'));
    await expect(pro).toBeChecked();
    // Let the background transition finish before reading it.
    await Promise.all(
      pro.getAnimations().map((animation) => animation.finished)
    );
    const proStyles = getComputedStyle(pro);
    await expect(proStyles.backgroundColor).toBe(
      computedTokenColor('--accent-bg-color')
    );
    await expect(proStyles.borderTopColor).toBe(
      computedTokenColor('--accent-bg-color')
    );
    await expect(pro.getBoundingClientRect().width).toBe(20);
    // The whole row meets the 24px minimum target size.
    await expect(
      pro.closest('label')!.getBoundingClientRect().height
    ).toBeGreaterThanOrEqual(24);
  },
};

/** Tab reaches the group once; arrow keys move between options and choose them. */
export const Keyboard: Story = {
  args: { value: 'free' },
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'Free' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    const pro = canvas.getByRole('radio', { name: 'Pro' });
    await expect(pro).toHaveFocus();
    await expect(pro).toBeChecked();
  },
};

/** Required, with a hint and an error, read as the group's description. */
export const WithError: Story = {
  args: {
    hint: 'You can change it later.',
    error: 'Choose a plan',
    required: true,
  },
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Plan (required)' });
    await expect(group).toHaveAccessibleDescription(
      'You can change it later. Choose a plan'
    );
    await expect(group).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.getByRole('radio', { name: 'Free' })).toBeRequired();
  },
};

/** Side by side, for a few short options. */
export const Horizontal: Story = {
  args: {
    label: 'Size',
    orientation: 'horizontal',
    options: [
      { value: 's', label: 'Small' },
      { value: 'm', label: 'Medium' },
      { value: 'l', label: 'Large' },
    ],
  },
  play: async ({ canvas }) => {
    const small = canvas.getByRole('radio', { name: 'Small' });
    const medium = canvas.getByRole('radio', { name: 'Medium' });
    await expect(small.getBoundingClientRect().top).toBe(
      medium.getBoundingClientRect().top
    );
  },
};

/** One option, or the whole group, can be disabled. */
export const Disabled: Story = {
  args: {
    options: [...plans, { value: 'legacy', label: 'Legacy', disabled: true }],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Legacy' })).toBeDisabled();
    await expect(canvas.getByRole('radio', { name: 'Free' })).toBeEnabled();
  },
};

export const AllDisabled: Story = {
  args: { disabled: true, value: 'pro' },
  play: async ({ canvas }) => {
    for (const radio of canvas.getAllByRole('radio')) {
      await expect(radio).toBeDisabled();
    }
    await expect(
      getComputedStyle(canvas.getByRole('radio', { name: 'Pro' }))
        .backgroundColor
    ).toBe(computedTokenColor('--disabled-text-color'));
  },
};
