import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { FilterChips, type FilterChipOption } from './FilterChips';

const categories: FilterChipOption[] = [
  { value: 'all', label: 'All', count: 24 },
  { value: 'design', label: 'Design', count: 8 },
  { value: 'code', label: 'Code', count: 12 },
  { value: 'notes', label: 'Notes', count: 4 },
];

/** One filter at a time, holding its own state like an app would. */
function SingleFilterExample({ showLabel = false }: { showLabel?: boolean }) {
  const [category, setCategory] = useState('all');
  return (
    <FilterChips
      label="Filter posts"
      showLabel={showLabel}
      options={categories}
      value={category}
      onChange={setCategory}
    />
  );
}

/** Any number of filters. */
function MultipleFilterExample() {
  const [selectedCategories, setSelectedCategories] = useState(['design']);
  return (
    <FilterChips
      label="Filter posts"
      multiple
      options={categories.slice(1)}
      value={selectedCategories}
      onChange={setSelectedCategories}
    />
  );
}

const meta = {
  component: FilterChips,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof FilterChips>;

export default meta;
type Story = StoryObj<typeof meta>;

// The chip someone clicks is the radio or checkbox's label.
const chipFor = (input: HTMLElement) => input.closest('label')!;

/** One at a time: a radio group. The selected chip gets the accent pill. */
export const Default: Story = {
  args: {
    label: 'Filter posts',
    options: categories,
    value: 'all',
    onChange: () => {},
  },
  render: () => <SingleFilterExample />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Filter posts' });
    await expect(within(group).getAllByRole('radio')).toHaveLength(4);
    const all = canvas.getByRole('radio', { name: 'All 24' });
    const design = canvas.getByRole('radio', { name: 'Design 8' });
    await expect(all).toBeChecked();

    await userEvent.click(chipFor(design));
    await expect(design).toBeChecked();
    await expect(all).not.toBeChecked();

    // Selected: text, border and fill change, and the count follows the text.
    const designStyles = getComputedStyle(chipFor(design));
    await expect(designStyles.backgroundColor).toBe(
      computedTokenColor('--accent-subtle-bg-color')
    );
    await expect(designStyles.borderColor).toBe(
      computedTokenColor('--accent-subtle-border-color')
    );
    await expect(
      getComputedStyle(within(chipFor(design)).getByText('8')).color
    ).toBe(computedTokenColor('--accent-subtle-text-color'));
    // Not selected: body text, a muted count, and a visible outline.
    const allChip = chipFor(all);
    await expect(getComputedStyle(allChip).color).toBe(
      computedTokenColor('--body-text-color')
    );
    await expect(getComputedStyle(within(allChip).getByText('24')).color).toBe(
      computedTokenColor('--muted-text-color')
    );
    await expect(getComputedStyle(allChip).borderColor).toBe(
      computedTokenColor('--border-color')
    );
    // ChoiceGroup defines every property it reads, so none is left unset.
    for (const property of [
      '--choice-group-gap',
      '--choice-group-padding',
      '--choice-group-border-color',
      '--choice-group-radius',
      '--choice-option-width',
      '--choice-option-min-height',
      '--choice-option-padding-inline',
      '--choice-option-border-color',
      '--choice-option-radius',
    ]) {
      await expect(
        getComputedStyle(allChip).getPropertyValue(property),
        property
      ).not.toBe('');
    }
    // Compact: 32px tall, which meets the 24px WCAG 2.5.8 minimum target
    // size, with small padding either side of the text.
    await expect(allChip.getBoundingClientRect().height).toBe(32);
    await expect(getComputedStyle(allChip).paddingLeft).toBe('8px');
    // Rounded rectangles, not pills, so chips don't read as badges.
    await expect(getComputedStyle(allChip).borderTopLeftRadius).toBe('8px');
  },
};

/** Tab reaches the selected chip; arrow keys move to the others and select them. */
export const KeyboardNavigation: Story = {
  args: Default.args,
  render: () => <SingleFilterExample />,
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'All 24' })).toHaveFocus();

    // The input is hidden, so the focus ring shows on the chip.
    const allChip = chipFor(canvas.getByRole('radio', { name: 'All 24' }));
    await expect(getComputedStyle(allChip).outlineColor).toBe(
      computedTokenColor('--focus-ring-color')
    );

    await userEvent.keyboard('{ArrowRight}');
    const design = canvas.getByRole('radio', { name: 'Design 8' });
    await expect(design).toHaveFocus();
    await expect(design).toBeChecked();
  },
};

/**
 * Several at once: checkboxes. Selected chips also get a tick, so selection
 * isn't shown by colour alone.
 */
export const Multiple: Story = {
  args: Default.args,
  render: () => <MultipleFilterExample />,
  play: async ({ canvas }) => {
    const design = canvas.getByRole('checkbox', { name: 'Design 8' });
    const code = canvas.getByRole('checkbox', { name: 'Code 12' });
    await expect(design).toBeChecked();
    await expect(code).not.toBeChecked();

    // The tick is decorative: the checkbox already says it's checked.
    const tickFor = (input: HTMLElement) =>
      chipFor(input).querySelector('svg')!;
    await expect(tickFor(design)).toHaveAttribute('aria-hidden', 'true');
    await expect(tickFor(design)).toBeVisible();
    // Unselected chips keep the tick's space, so clicking doesn't resize them.
    await expect(tickFor(code)).not.toBeVisible();
    const codeWidth = chipFor(code).getBoundingClientRect().width;

    await userEvent.click(chipFor(code));
    await expect(code).toBeChecked();
    await expect(design).toBeChecked();
    await expect(tickFor(code)).toBeVisible();
    await expect(chipFor(code).getBoundingClientRect().width).toBe(codeWidth);

    // Clicking focused Code. Tab moves between checkboxes; Space toggles.
    await expect(code).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(design).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(design).not.toBeChecked();
    await userEvent.tab();
    await expect(code).toHaveFocus();
  },
};

/** The label can show before the chips, in muted text. */
export const WithVisibleLabel: Story = {
  args: Default.args,
  render: () => <SingleFilterExample showLabel />,
  play: async ({ canvas }) => {
    const legend = canvas.getByText('Filter posts');
    await expect(legend).toBeVisible();
    await expect(getComputedStyle(legend).color).toBe(
      computedTokenColor('--muted-text-color')
    );
    // It sits in the row, before the first chip.
    const firstChip = chipFor(canvas.getByRole('radio', { name: 'All 24' }));
    await expect(legend.getBoundingClientRect().right).toBeLessThanOrEqual(
      firstChip.getBoundingClientRect().left
    );
    await expect(
      canvas.getByRole('group', { name: 'Filter posts' })
    ).toBeVisible();
  },
};

/** On a phone, chips wrap onto more lines instead of scrolling sideways. */
export const WrapsOnMobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  args: Default.args,
  render: () => <SingleFilterExample showLabel />,
  play: async ({ canvas }) => {
    const all = chipFor(canvas.getByRole('radio', { name: 'All 24' }));
    const notes = chipFor(canvas.getByRole('radio', { name: 'Notes 4' }));
    await expect(notes.getBoundingClientRect().top).toBeGreaterThan(
      all.getBoundingClientRect().top
    );
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth
    );
  },
};
