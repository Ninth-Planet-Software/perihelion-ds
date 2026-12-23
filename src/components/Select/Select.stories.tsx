import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { Select, type SelectOption } from './Select';

const countries: SelectOption[] = [
  { value: 'ca', label: 'Canada' },
  { value: 'mx', label: 'Mexico' },
  { value: 'us', label: 'United States' },
];

/** Holds its own value, like an app would. */
function SelectExample(props: React.ComponentProps<typeof Select>) {
  const [value, setValue] = useState(props.value ?? '');
  return <Select {...props} value={value} onChange={setValue} />;
}

const meta = {
  component: Select,
  parameters: { layout: 'padded' },
  args: {
    label: 'Country',
    options: countries,
    placeholder: 'Choose a country',
    onChange: fn(),
  },
  render: (args) => <SelectExample {...args} />,
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Starts on the placeholder. Choosing changes the value; it looks like the text inputs, with a chevron. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const select = canvas.getByRole('combobox', { name: 'Country' });
    await expect(select).toHaveDisplayValue('Choose a country');
    await userEvent.selectOptions(select, 'Mexico');
    await expect(select).toHaveValue('mx');

    const selectStyles = getComputedStyle(select);
    await expect(selectStyles.appearance).toBe('none');
    await expect(select.getBoundingClientRect().height).toBe(44);
    await expect(selectStyles.borderTopColor).toBe(
      computedTokenColor('--control-border-color')
    );

    // The chevron sits inside the select's right edge, clear of the text.
    const chevron = canvasElement.querySelector('svg')!;
    await expect(chevron).toHaveAttribute('aria-hidden', 'true');
    const selectBox = select.getBoundingClientRect();
    const chevronBox = chevron.getBoundingClientRect();
    await expect(chevronBox.right).toBeLessThan(selectBox.right);
    await expect(chevronBox.left).toBeGreaterThan(
      selectBox.right - parseFloat(selectStyles.paddingRight)
    );
  },
};

/** Clicking the chevron opens the select too: clicks pass through it. */
export const ChevronClick: Story = {
  play: async ({ canvasElement }) => {
    const chevron = canvasElement.querySelector('svg')!;
    const box = chevron.getBoundingClientRect();
    const hit = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2
    );
    await expect(hit?.tagName).toBe('SELECT');
  },
};

/** Tab reaches it, keeping its value. From there the browser's own keys apply. */
export const Keyboard: Story = {
  args: { value: 'ca' },
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Country' });
    await userEvent.tab();
    await expect(select).toHaveFocus();
    await expect(select).toHaveValue('ca');
  },
};

/** Required, with a hint and an error. */
export const WithError: Story = {
  args: {
    required: true,
    hint: 'Where you live now',
    error: 'Choose a country',
  },
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', {
      name: 'Country (required)',
    });
    await expect(select).toBeRequired();
    await expect(select).toBeInvalid();
    await expect(select).toHaveAccessibleDescription(
      'Where you live now Choose a country'
    );
    await expect(getComputedStyle(select).borderTopColor).toBe(
      computedTokenColor('--danger-border-color')
    );
  },
};

/** A disabled option can't be chosen. */
export const DisabledOption: Story = {
  args: {
    options: [...countries, { value: 'xx', label: 'Atlantis', disabled: true }],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('option', { name: 'Atlantis' })
    ).toBeDisabled();
  },
};

/** Disabled: greyed out, chevron too. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, canvasElement }) => {
    const select = canvas.getByRole('combobox', { name: 'Country' });
    await expect(select).toBeDisabled();
    await expect(getComputedStyle(select).backgroundColor).toBe(
      computedTokenColor('--disabled-bg-color')
    );
    await expect(
      getComputedStyle(canvasElement.querySelector('svg')!).color
    ).toBe(computedTokenColor('--disabled-text-color'));
  },
};
