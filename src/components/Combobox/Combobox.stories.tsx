import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Combobox, type ComboboxOption } from './Combobox';

const companies: ComboboxOption[] = [
  { value: 'acme', label: 'Acme Corp', description: 'Manufacturing' },
  { value: 'globex', label: 'Globex', description: 'Energy' },
  { value: 'initech', label: 'Initech', description: 'Software' },
  { value: 'umbrella', label: 'Umbrella Health' },
];

const onSelect = fn();
const onCreate = fn();

/** Holds the text, and sets it from the chosen option, like an app would. */
function ComboboxExample({ withCreate = false }: { withCreate?: boolean }) {
  const [text, setText] = useState('');
  return (
    <Combobox
      label="Company"
      value={text}
      onChange={setText}
      options={companies}
      onSelect={(option) => {
        setText(option.label);
        onSelect(option);
      }}
      onCreate={
        withCreate
          ? (name) => {
              onCreate(name);
            }
          : undefined
      }
      listLabel="Companies"
    />
  );
}

const meta = {
  component: Combobox,
  parameters: { layout: 'padded' },
  args: {
    label: 'Company',
    value: '',
    onChange: fn(),
    options: companies,
    onSelect,
  },
  render: () => <ComboboxExample />,
  beforeEach: () => {
    onSelect.mockClear();
    onCreate.mockClear();
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Typing shows the options containing the text. Arrow keys highlight one; Enter picks it. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Company' });
    await expect(input).toHaveAttribute('aria-expanded', 'false');

    await userEvent.type(input, 'in');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const list = canvas.getByRole('listbox', { name: 'Companies' });
    await expect(within(list).getAllByRole('option')).toHaveLength(1);
    await expect(canvas.getByText('1 suggestion')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowDown}');
    const initech = canvas.getByRole('option', { name: 'Initech Software' });
    await expect(initech).toHaveAttribute('aria-selected', 'true');
    await expect(input).toHaveAttribute('aria-activedescendant', initech.id);

    await userEvent.keyboard('{Enter}');
    await expect(input).toHaveValue('Initech');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(onSelect).toHaveBeenCalledWith(companies[2]);
    await expect(input).toHaveFocus();
  },
};

/** ArrowDown opens the full list; Escape closes it and keeps the text. */
export const Keyboard: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Company' });
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getAllByRole('option')).toHaveLength(4);
    await expect(
      canvas.getByRole('option', { name: 'Acme Corp Manufacturing' })
    ).toHaveAttribute('aria-selected', 'true');

    // Stops at the ends rather than wrapping.
    await userEvent.keyboard('{ArrowUp}');
    await expect(
      canvas.getByRole('option', { name: 'Acme Corp Manufacturing' })
    ).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(
      canvas.getByRole('option', { name: 'Umbrella Health' })
    ).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(
      canvas.getByRole('listbox', { hidden: true })
    ).not.toBeVisible();
    await expect(onSelect).not.toHaveBeenCalled();
  },
};

/** Clicking an option picks it, and focus stays in the input. */
export const Pointer: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Company' });
    await userEvent.type(input, 'g');
    await userEvent.click(
      canvas.getByRole('option', { name: 'Globex Energy' })
    );
    await expect(input).toHaveValue('Globex');
    await expect(input).toHaveFocus();
    await expect(onSelect).toHaveBeenCalledWith(companies[1]);
  },
};

/** With onCreate, text that matches nothing exactly can be added. */
export const Create: Story = {
  render: () => <ComboboxExample withCreate />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Company' });
    await userEvent.type(input, 'Hooli');
    await expect(canvas.getByText('1 suggestion')).toBeInTheDocument();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(onCreate).toHaveBeenCalledWith('Hooli');

    // An exact match doesn't offer to add it again.
    await userEvent.clear(input);
    await userEvent.type(input, 'globex');
    await expect(canvas.queryByRole('option', { name: /Add/ })).toBeNull();
  },
};

/** Leaving the input closes the list. */
export const Blur: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Company' });
    await userEvent.type(input, 'a');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};

/** With no matches, the list stays closed. */
export const NoMatches: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Company' });
    await userEvent.type(input, 'zzz');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};
