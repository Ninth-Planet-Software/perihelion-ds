import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { TextInput } from './TextInput';

/** Holds its own value, like an app would. */
function TextInputExample(props: React.ComponentProps<typeof TextInput>) {
  const [value, setValue] = useState('');
  return <TextInput {...props} value={value} onChange={setValue} />;
}

const meta = {
  component: TextInput,
  parameters: { layout: 'padded' },
  args: { label: 'Full name', onChange: fn() },
  render: (args) => <TextInputExample {...args} />,
} satisfies Meta<typeof TextInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The label names the input; clicking it focuses the input. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Full name' });
    await userEvent.click(canvas.getByText('Full name'));
    await expect(input).toHaveFocus();
    await userEvent.type(input, 'Ada Lovelace');
    await expect(input).toHaveValue('Ada Lovelace');

    const inputStyles = getComputedStyle(input);
    await expect(input.getBoundingClientRect().height).toBe(44);
    await expect(parseFloat(inputStyles.fontSize)).toBeGreaterThanOrEqual(16);
    await expect(inputStyles.borderTopColor).toBe(
      computedTokenColor('--control-border-color')
    );
  },
};

/** A hint under the label, read as the input's description. */
export const WithHint: Story = {
  args: { label: 'Email', type: 'email', hint: "We'll only use it to reply." },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Email' });
    await expect(input).toHaveAccessibleDescription(
      "We'll only use it to reply."
    );
    await expect(input).toHaveAttribute('type', 'email');
  },
};

/** An error marks the input invalid, with a red border, an icon and words, all read as its description. */
export const WithError: Story = {
  args: {
    label: 'Email',
    hint: 'For example, ada@example.com',
    error: 'Enter an email address with an @',
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Email' });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription(
      'For example, ada@example.com Enter an email address with an @'
    );
    await expect(getComputedStyle(input).borderTopColor).toBe(
      computedTokenColor('--danger-border-color')
    );
    const error = canvas.getByText('Enter an email address with an @');
    await expect(getComputedStyle(error).color).toBe(
      computedTokenColor('--danger-text-color')
    );
  },
};

/** Required: the label says so, and the input is required for form validation. */
export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Full name (required)' });
    await expect(input).toBeRequired();
  },
};

/** Disabled: greyed out and skipped by Tab. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Full name' });
    await expect(input).toBeDisabled();
    await expect(getComputedStyle(input).backgroundColor).toBe(
      computedTokenColor('--disabled-bg-color')
    );
  },
};

/** A hidden label still names the input, for when the context makes it obvious. */
export const LabelHidden: Story = {
  args: {
    label: 'Search',
    type: 'search',
    labelHidden: true,
    placeholder: 'Search posts',
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('searchbox', { name: 'Search' });
    await expect(input).toBeVisible();
    await expect(canvas.getByText('Search')).toHaveClass('visually-hidden');
  },
};
