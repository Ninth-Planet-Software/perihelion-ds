import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { Textarea } from './Textarea';

/** Holds its own value, like an app would. */
function TextareaExample(props: React.ComponentProps<typeof Textarea>) {
  const [value, setValue] = useState('');
  return <Textarea {...props} value={value} onChange={setValue} />;
}

const meta = {
  component: Textarea,
  parameters: { layout: 'padded' },
  args: { label: 'Notes', onChange: fn() },
  render: (args) => <TextareaExample {...args} />,
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four lines tall by default. Enter adds a line; it resizes taller only. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole('textbox', { name: 'Notes' });
    await expect(textarea).toHaveAttribute('rows', '4');
    await userEvent.type(textarea, 'First line{Enter}Second line');
    await expect(textarea).toHaveValue('First line\nSecond line');

    const textareaStyles = getComputedStyle(textarea);
    await expect(textareaStyles.resize).toBe('vertical');
    await expect(parseFloat(textareaStyles.fontSize)).toBeGreaterThanOrEqual(
      16
    );
    await expect(textareaStyles.borderTopColor).toBe(
      computedTokenColor('--control-border-color')
    );
  },
};

/** A hint and an error, both read as its description. */
export const WithError: Story = {
  args: {
    label: 'Cover letter',
    hint: 'A few paragraphs is plenty.',
    error: 'Write at least 50 characters',
    required: true,
  },
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole('textbox', {
      name: 'Cover letter (required)',
    });
    await expect(textarea).toBeInvalid();
    await expect(textarea).toBeRequired();
    await expect(textarea).toHaveAccessibleDescription(
      'A few paragraphs is plenty. Write at least 50 characters'
    );
    await expect(getComputedStyle(textarea).borderTopColor).toBe(
      computedTokenColor('--danger-border-color')
    );
  },
};

/** rows sets the starting height. */
export const Rows: Story = {
  args: { rows: 8 },
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole('textbox', { name: 'Notes' });
    await expect(textarea).toHaveAttribute('rows', '8');
  },
};

/** Disabled: greyed out and skipped by Tab. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole('textbox', { name: 'Notes' });
    await expect(textarea).toBeDisabled();
    await expect(getComputedStyle(textarea).backgroundColor).toBe(
      computedTokenColor('--disabled-bg-color')
    );
  },
};
