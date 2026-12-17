import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { Card } from './Card';

const meta = {
  component: Card,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <Card.Title>Card Title</Card.Title>
        <Card.Content>This is the card body content.</Card.Content>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Card Title')).toBeVisible();
    await expect(canvas.getByText('This is the card body content.')).toBeVisible();
  },
};

/** Dark theme tokens apply when data-theme="dark" is set on <html>. */
export const DarkTheme: Story = {
  ...Default,
  globals: { theme: 'dark' },
  // Test-only: pins the theme/brand, so hidden from the sidebar ('!dev') but still run by vitest.
  tags: ['!dev'],
  play: async ({ canvas }) => {
    const card = canvas.getByText('Card Title').closest('div')!;
    // --surface-bg-color in dark = --color-gray-900 (#1c1c21)
    await expect(getComputedStyle(card).backgroundColor).toBe('rgb(28, 28, 33)');
    // --body-text-color in dark = --color-gray-100 (#ececee)
    await expect(getComputedStyle(document.body).color).toBe('rgb(236, 236, 238)');
  },
};

/** Light theme is the default when no theme is forced. */
export const LightTheme: Story = {
  ...Default,
  globals: { theme: 'light' },
  // Test-only: pins the theme/brand, so hidden from the sidebar ('!dev') but still run by vitest.
  tags: ['!dev'],
  play: async ({ canvas }) => {
    const card = canvas.getByText('Card Title').closest('div')!;
    // --surface-bg-color in light = --color-gray-0 (#ffffff)
    await expect(getComputedStyle(card).backgroundColor).toBe('rgb(255, 255, 255)');
  },
};

/** Brand themes: accent roles follow data-brand on <html>. Amber is the default. */
const brandSample = (
  <>
    <Card.Title>Brand Card</Card.Title>
    <Card.Content>Accent colours come from the brand scale.</Card.Content>
    <Card.Status>Active</Card.Status>
  </>
);

export const DefaultBrand: Story = {
  args: { children: brandSample },
  globals: { theme: 'light', brand: 'amber' },
  // Test-only: pins the theme/brand, so hidden from the sidebar ('!dev') but still run by vitest.
  tags: ['!dev'],
  play: async ({ canvas }) => {
    // Light accent text = --brand-700 = --color-amber-700 (#b03f09)
    await expect(getComputedStyle(canvas.getByText('Active')).color).toBe('rgb(176, 63, 9)');
    await expect(document.documentElement).not.toHaveAttribute('data-brand');
  },
};

export const CoralBrand: Story = {
  args: { children: brandSample },
  globals: { theme: 'light', brand: 'coral' },
  // Test-only: pins the theme/brand, so hidden from the sidebar ('!dev') but still run by vitest.
  tags: ['!dev'],
  play: async ({ canvas }) => {
    // Light accent text = --brand-700 = --color-coral-700 (#c12d0d)
    await expect(getComputedStyle(canvas.getByText('Active')).color).toBe('rgb(193, 45, 13)');
  },
};

export const IndigoBrandDark: Story = {
  args: { children: brandSample },
  globals: { theme: 'dark', brand: 'indigo' },
  // Test-only: pins the theme/brand, so hidden from the sidebar ('!dev') but still run by vitest.
  tags: ['!dev'],
  play: async ({ canvas }) => {
    // Dark accent text = --brand-300 = --color-indigo-300 (#a5b4fc)
    await expect(getComputedStyle(canvas.getByText('Active')).color).toBe('rgb(165, 180, 252)');
  },
};

export const WithIcon: Story = {
  args: {
    children: (
      <>
        <Card.Icon>★</Card.Icon>
        <Card.Title>Card with Icon</Card.Title>
        <Card.Content>Icon appears above the title.</Card.Content>
      </>
    ),
  },
  play: async ({ canvas }) => {
    // Decorative icons are hidden from screen readers.
    await expect(canvas.getByText('★')).toHaveAttribute('aria-hidden', 'true');
    await expect(canvas.queryByRole('img')).toBeNull();
  },
};

export const WithLabelledIcon: Story = {
  args: {
    children: (
      <>
        <Card.Icon label="Featured">★</Card.Icon>
        <Card.Title>Card with Labelled Icon</Card.Title>
        <Card.Content>The icon has an accessible name.</Card.Content>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Featured' })).toBeVisible();
  },
};

export const WithTag: Story = {
  args: {
    children: (
      <>
        <Card.Tag>New</Card.Tag>
        <Card.Title>Tagged Card</Card.Title>
        <Card.Content>This card has a tag.</Card.Content>
      </>
    ),
  },
};

export const WithStatus: Story = {
  args: {
    children: (
      <>
        <Card.Title>Card with Status</Card.Title>
        <Card.Content>Status shown below content.</Card.Content>
        <Card.Status>Active</Card.Status>
      </>
    ),
  },
};

export const AsLink: Story = {
  args: {
    url: 'https://example.com',
    children: (
      <>
        <Card.Title>Linked Card</Card.Title>
        <Card.Content>This card renders as an anchor tag.</Card.Content>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', 'https://example.com');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAccessibleName(/opens in a new tab/i);
    // No browser link styling: no underline, text colour matches the page.
    await expect(getComputedStyle(link).textDecorationLine).toBe('none');
    await expect(getComputedStyle(link).color).toBe(getComputedStyle(document.body).color);

    // Accent line along the top appears on keyboard focus (same rule as
    // :hover; simulated pointer events can't trigger CSS :hover).
    const accentLineOpacity = () => getComputedStyle(link, '::before').opacity;
    await expect(accentLineOpacity()).toBe('0');
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await waitFor(() => expect(accentLineOpacity()).toBe('1'));
    await userEvent.tab();
    await waitFor(() => expect(accentLineOpacity()).toBe('0'));
  },
};

export const FullComposition: Story = {
  args: {
    children: (
      <>
        <Card.Icon size="medium">★</Card.Icon>
        <Card.Tag>Featured</Card.Tag>
        <Card.Title>Full Card</Card.Title>
        <Card.Content>All sub-components composed together.</Card.Content>
        <Card.Status>Published</Card.Status>
      </>
    ),
  },
  play: async ({ canvas }) => {
    // size="medium" = 2rem
    const icon = canvas.getByText('★');
    await expect(getComputedStyle(icon).width).toBe('32px');
    await expect(getComputedStyle(icon).height).toBe('32px');
  },
};
