import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { Trash } from 'lucide-react';
import { computedTokenColor } from '@util/computedTokenColor';
import type { LinkComponentProps } from '@util/linkComponent';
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
    await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44
    );
  },
};

export const Primary: Story = {
  render: (args) => <Button.Primary {...args} />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: /button/i });
    await expect(button).toBeVisible();
  },
};

/** Checks for a transparent background and border, and no underline at rest. */
async function expectPlainText(element: HTMLElement) {
  const elementStyles = getComputedStyle(element);
  const transparent = 'rgba(0, 0, 0, 0)';
  await expect(elementStyles.backgroundColor).toBe(transparent);
  await expect(elementStyles.borderTopColor).toBe(transparent);
  await expect(elementStyles.textDecorationLine).toBe('none');
}

/** Low emphasis: plain text that underlines on hover, the same size as other buttons. */
export const Tertiary: Story = {
  args: { children: 'Cancel' },
  render: (args) => <Button.Tertiary {...args} />,
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Cancel' });
    await expectPlainText(button);
    await expect(getComputedStyle(button).color).toBe(
      computedTokenColor('--body-text-color')
    );
    await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44
    );
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/** Only the text greys out. */
export const TertiaryDisabled: Story = {
  args: { disabled: true, children: 'Disabled' },
  render: (args) => <Button.Tertiary {...args} />,
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Disabled' });
    await expectPlainText(button);
    await expect(button).toBeDisabled();
    await expect(getComputedStyle(button).color).toBe(
      computedTokenColor('--disabled-text-color')
    );
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onClick).not.toHaveBeenCalled();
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

async function expectDisabledButton(button: HTMLElement, onClick: () => void) {
  await expect(button).toBeDisabled();
  const buttonStyles = getComputedStyle(button);
  await expect(buttonStyles.color).toBe(
    computedTokenColor('--disabled-text-color')
  );
  await expect(buttonStyles.backgroundColor).toBe(
    computedTokenColor('--disabled-bg-color')
  );
  await expect(buttonStyles.borderTopColor).toBe(
    computedTokenColor('--disabled-border-color')
  );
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
    await expectDisabledButton(
      canvas.getByRole('button', { name: 'Disabled' }),
      args.onClick
    );
  },
};

export const PrimaryDisabled: Story = {
  args: { disabled: true, children: 'Disabled' },
  render: (args) => <Button.Primary {...args} />,
  play: async ({ canvas, args }) => {
    await expectDisabledButton(
      canvas.getByRole('button', { name: 'Disabled' }),
      args.onClick
    );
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
    await expect(
      canvas.getByRole('button', { name: 'Delete draft' })
    ).toBeVisible();
  },
};

async function expectIconButton(button: HTMLElement) {
  // Square, at --control-height-md (44px).
  const { width, height } = button.getBoundingClientRect();
  await expect(width).toBe(44);
  await expect(height).toBe(44);
  // The icon is decorative: the label is the only name.
  await expect(button.querySelector('svg')).toHaveAttribute(
    'aria-hidden',
    'true'
  );
}

/** Icon-only: a square button named by its label. */
export const IconOnly: Story = {
  render: (args) => (
    <Button.Icon icon={Trash} label="Delete" onClick={args.onClick} />
  ),
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Delete' });
    await expectIconButton(button);
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/** The label shows as a tooltip on hover, but screen readers hear it only once, as the name. */
export const IconOnlyTooltip: Story = {
  render: (args) => (
    <Button.Icon icon={Trash} label="Delete" onClick={args.onClick} />
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Delete' });
    await expect(button).not.toHaveAttribute('aria-describedby');
    const tooltip = canvas.getByText('Delete');
    await expect(tooltip).toHaveAttribute('aria-hidden', 'true');

    await userEvent.hover(button);
    await waitFor(() =>
      expect(getComputedStyle(tooltip).visibility).toBe('visible')
    );
    await userEvent.unhover(button);
    await waitFor(() =>
      expect(getComputedStyle(tooltip).visibility).toBe('hidden')
    );

    // Keyboard focus shows it too.
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await waitFor(() =>
      expect(getComputedStyle(tooltip).visibility).toBe('visible')
    );
  },
};

export const PrimaryIconOnly: Story = {
  render: (args) => (
    <Button.Icon icon={Trash} label="Delete" onClick={args.onClick} primary />
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Delete' });
    await expectIconButton(button);
    await expect(getComputedStyle(button).backgroundColor).toBe(
      computedTokenColor('--accent-bg-color')
    );
  },
};

export const DisabledIconOnly: Story = {
  render: (args) => (
    <Button.Icon icon={Trash} label="Delete" onClick={args.onClick} disabled />
  ),
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Delete' });
    await expectIconButton(button);
    await expectDisabledButton(button, args.onClick);
  },
};

/** A link styled as a button: a link to screen readers, a button to the eye. */
export const AsLink: Story = {
  render: (args) => (
    // flex-start, so the row doesn't stretch them to the same height.
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 'var(--space-3)',
      }}
    >
      <Button {...args}>Button</Button>
      <Button.Link href="/docs">Read the docs</Button.Link>
    </div>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Read the docs' });
    await expect(link).toHaveAttribute('href', '/docs');
    await expect(link).not.toHaveAttribute('target');

    // Button look: body text, a border, no underline, 44px tall.
    const linkStyles = getComputedStyle(link);
    await expect(linkStyles.textDecorationLine).toBe('none');
    await expect(linkStyles.color).toBe(
      computedTokenColor('--body-text-color')
    );
    await expect(linkStyles.borderTopColor).toBe(
      computedTokenColor('--body-text-color')
    );
    await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44
    );
    // The same size as a button. Links aren't border-box by default.
    await expect(link.getBoundingClientRect().height).toBe(
      canvas.getByRole('button').getBoundingClientRect().height
    );

    await userEvent.tab();
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};

export const PrimaryAsLink: Story = {
  render: () => (
    <Button.Link href="/signup" primary>
      Get started
    </Button.Link>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Get started' });
    const linkStyles = getComputedStyle(link);
    await expect(linkStyles.color).toBe(
      computedTokenColor('--on-accent-text-color')
    );
    await expect(linkStyles.backgroundColor).toBe(
      computedTokenColor('--accent-bg-color')
    );
    await expect(linkStyles.textDecorationLine).toBe('none');
  },
};

export const TertiaryAsLink: Story = {
  render: () => (
    <Button.Link href="/docs" tertiary>
      Read the docs
    </Button.Link>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Read the docs' });
    await expectPlainText(link);
    await expect(getComputedStyle(link).color).toBe(
      computedTokenColor('--body-text-color')
    );
  },
};

/** To another site: opens a new tab, with an icon and hidden text that say so. */
export const ExternalAsLink: Story = {
  render: () => (
    <Button.Link href="https://lucide.dev" external>
      Lucide icons
    </Button.Link>
  ),
  play: async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole('link', {
      name: 'Lucide icons (opens in a new tab)',
    });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    const icon = canvasElement.querySelector('svg')!;
    await expect(link).toContainElement(icon as unknown as HTMLElement);
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
  },
};

function RouterLink({ href, children, ...linkProps }: LinkComponentProps) {
  return (
    <a href={href} data-router-link="" {...linkProps}>
      {children}
    </a>
  );
}

/** Pass a router's link component for client-side navigation. It keeps the button style. */
export const AsRouterLink: Story = {
  render: () => (
    <Button.Link href="/docs" primary linkComponent={RouterLink}>
      Read the docs
    </Button.Link>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Read the docs' });
    await expect(link).toHaveAttribute('data-router-link');
    await expect(getComputedStyle(link).backgroundColor).toBe(
      computedTokenColor('--accent-bg-color')
    );
  },
};
