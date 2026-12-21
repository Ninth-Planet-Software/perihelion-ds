import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { X } from 'lucide-react';
import { Button } from '@components/Button/Button';
import { Icon } from '@components/Icon/Icon';
import { contrastRatio } from '../../foundations/tokenUtils';
import { Tooltip } from './Tooltip';

const meta = {
  component: Tooltip,
  parameters: { layout: 'centered' },
  args: {
    content: 'Saves a draft. Publish it separately.',
    children: <></>,
  },
  argTypes: { children: { control: false } },
  render: (args) => (
    <Tooltip {...args}>
      <Button onClick={fn()}>Save</Button>
    </Tooltip>
  ),
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Converts a computed `rgb(r, g, b)` colour to hex, for contrastRatio. */
function rgbToHex(rgb: string): string {
  const channels = rgb.match(/\d+/g)!.slice(0, 3).map(Number);
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

/** The tooltip is in the page while hidden, so check what's actually visible. */
async function expectTooltipShown(tooltip: HTMLElement, isShown: boolean) {
  await waitFor(() =>
    expect(getComputedStyle(tooltip).visibility).toBe(
      isShown ? 'visible' : 'hidden'
    )
  );
}

/** Shows on hover and hides when the pointer leaves. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Save' });
    const tooltip = canvas.getByRole('tooltip', { hidden: true });
    await expectTooltipShown(tooltip, false);

    // Screen readers hear the tooltip as the button's description, even before it shows.
    await expect(button).toHaveAccessibleDescription(
      'Saves a draft. Publish it separately.'
    );

    await userEvent.hover(button);
    await expectTooltipShown(tooltip, true);

    // Text contrast passes WCAG AA.
    const tooltipStyles = getComputedStyle(tooltip);
    const ratio = contrastRatio(
      rgbToHex(tooltipStyles.color),
      rgbToHex(tooltipStyles.backgroundColor)
    );
    await expect(ratio).toBeGreaterThanOrEqual(4.5);

    await userEvent.unhover(button);
    await expectTooltipShown(tooltip, false);
  },
};

/** Keyboard focus shows it; Escape hides it without moving focus. */
export const KeyboardFocus: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Save' });
    const tooltip = canvas.getByRole('tooltip', { hidden: true });

    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expectTooltipShown(tooltip, true);

    await userEvent.keyboard('{Escape}');
    await expectTooltipShown(tooltip, false);
    await expect(button).toHaveFocus();

    // Focus leaving hides it too.
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expectTooltipShown(tooltip, true);
    await userEvent.tab();
    await expectTooltipShown(tooltip, false);
  },
};

/** The pointer can move onto the tooltip, to read it or zoom in, without it closing. */
export const Hoverable: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Save' });
    const tooltip = canvas.getByRole('tooltip', { hidden: true });
    await userEvent.hover(button);
    await expectTooltipShown(tooltip, true);
    await userEvent.hover(tooltip);
    await expectTooltipShown(tooltip, true);
  },
};

/** At the top of the screen there's no room above, so it shows below. */
export const FlipsBelow: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div style={{ padding: 'var(--space-2)' }}>
      <Tooltip {...args}>
        <Button onClick={fn()}>Save</Button>
      </Tooltip>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Save' });
    const tooltip = canvas.getByRole('tooltip', { hidden: true });
    await userEvent.hover(button);
    await expectTooltipShown(tooltip, true);
    await expect(tooltip.getBoundingClientRect().top).toBeGreaterThan(
      button.getBoundingClientRect().bottom
    );
  },
};

/** Near the left edge, it slides right to stay on screen. */
export const StaysOnScreen: Story = {
  parameters: { layout: 'fullscreen' },
  args: {
    content:
      'A longer tooltip that would run off the left edge if it stayed centred.',
  },
  render: (args) => (
    <div style={{ padding: 'var(--space-10) var(--space-1)' }}>
      <Tooltip {...args}>
        <Button onClick={fn()}>Save</Button>
      </Tooltip>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Save' });
    const tooltip = canvas.getByRole('tooltip', { hidden: true });
    await userEvent.hover(button);
    await expectTooltipShown(tooltip, true);
    const tooltipRect = tooltip.getBoundingClientRect();
    await expect(tooltipRect.left).toBeGreaterThanOrEqual(8);
    await expect(tooltipRect.right).toBeLessThanOrEqual(
      document.documentElement.clientWidth - 8
    );
  },
};

/** As a label, it repeats the trigger's name, so screen readers skip it. */
export const AsLabel: Story = {
  args: { content: 'Delete', kind: 'label' },
  render: (args) => (
    <Tooltip {...args}>
      <Button onClick={fn()} aria-label="Delete">
        <Icon icon={X} />
      </Button>
    </Tooltip>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Delete' });
    await expect(button).not.toHaveAttribute('aria-describedby');
    await expect(canvas.queryByRole('tooltip', { hidden: true })).toBeNull();
    await userEvent.hover(button);
    await expectTooltipShown(canvas.getByText('Delete'), true);
  },
};

/** Inside a parent that stretches its children, it still centres on the trigger. */
export const InStretchingParent: Story = {
  parameters: { layout: 'padded' },
  render: (args) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        paddingTop: 'var(--space-10)',
      }}
    >
      <Tooltip {...args}>
        <Button onClick={fn()}>Save</Button>
      </Tooltip>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Save' });
    const tooltip = canvas.getByRole('tooltip', { hidden: true });
    await userEvent.hover(button);
    await expectTooltipShown(tooltip, true);
    const buttonRect = button.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const buttonCentre = buttonRect.left + buttonRect.width / 2;
    const tooltipCentre = tooltipRect.left + tooltipRect.width / 2;
    // Centred, unless it had to slide to stay on screen.
    const isCentred = Math.abs(tooltipCentre - buttonCentre) < 1;
    const touchesEdge = Math.round(tooltipRect.left) === 8;
    await expect(isCentred || touchesEdge).toBe(true);
  },
};
