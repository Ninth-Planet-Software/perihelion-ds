import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import type { LinkComponentProps } from '@util/linkComponent';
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
    await expect(
      canvas.getByText('This is the card body content.')
    ).toBeVisible();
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
    await expect(getComputedStyle(card).backgroundColor).toBe(
      'rgb(28, 28, 33)'
    );
    // --body-text-color in dark = --color-gray-100 (#ececee)
    await expect(getComputedStyle(document.body).color).toBe(
      'rgb(236, 236, 238)'
    );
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
    await expect(getComputedStyle(card).backgroundColor).toBe(
      'rgb(255, 255, 255)'
    );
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
    // Card.Status is an accent Badge. Light text = --accent-subtle-text-color
    // = --brand-800 = --color-amber-800 (#8f320e)
    await expect(getComputedStyle(canvas.getByText('Active')).color).toBe(
      'rgb(143, 50, 14)'
    );
    await expect(document.documentElement).not.toHaveAttribute('data-brand');
  },
};

export const CoralBrand: Story = {
  args: { children: brandSample },
  globals: { theme: 'light', brand: 'coral' },
  // Test-only: pins the theme/brand, so hidden from the sidebar ('!dev') but still run by vitest.
  tags: ['!dev'],
  play: async ({ canvas }) => {
    // Light text = --accent-subtle-text-color = --brand-800 = --color-coral-800 (#a0280f)
    await expect(getComputedStyle(canvas.getByText('Active')).color).toBe(
      'rgb(160, 40, 15)'
    );
  },
};

export const IndigoBrandDark: Story = {
  args: { children: brandSample },
  globals: { theme: 'dark', brand: 'indigo' },
  // Test-only: pins the theme/brand, so hidden from the sidebar ('!dev') but still run by vitest.
  tags: ['!dev'],
  play: async ({ canvas }) => {
    // Dark text = --accent-subtle-text-color = --brand-300 = --color-indigo-300 (#a5b4fc)
    await expect(getComputedStyle(canvas.getByText('Active')).color).toBe(
      'rgb(165, 180, 252)'
    );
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
  play: async ({ canvas }) => {
    // Card.Tag is a muted Eyebrow, so it doesn't compete with the accent title.
    const tag = canvas.getByText('New');
    await expect(tag.tagName).toBe('P');
    await expect(getComputedStyle(tag).color).toBe(
      computedTokenColor('--muted-text-color')
    );
    await expect(getComputedStyle(tag).textTransform).toBe('uppercase');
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
  play: async ({ canvas }) => {
    // The status gets its own row at the top right, above the title, whatever its order in the markup.
    const status = canvas.getByText('Active');
    const title = canvas.getByRole('heading', { name: 'Card with Status' });
    const card = status.parentElement!;
    const statusRect = status.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const cardPaddingRight = parseFloat(getComputedStyle(card).paddingRight);
    await expect(Math.round(statusRect.right)).toBe(
      Math.round(cardRect.right - cardPaddingRight)
    );
    await expect(statusRect.bottom).toBeLessThanOrEqual(
      title.getBoundingClientRect().top
    );
  },
};

/** The status sits above everything else, including an icon and tag, and the title keeps the full width. */
export const WithStatusAndIcon: Story = {
  args: {
    children: (
      <>
        <Card.Icon>★</Card.Icon>
        <Card.Tag>Featured</Card.Tag>
        <Card.Title>
          A card title long enough to wrap onto a second line
        </Card.Title>
        <Card.Content>Content below.</Card.Content>
        <Card.Status>Active</Card.Status>
      </>
    ),
  },
  render: (args) => (
    <div style={{ width: '20rem' }}>
      <Card {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const statusRect = canvas.getByText('Active').getBoundingClientRect();
    const tag = canvas.getByText('Featured');
    await expect(statusRect.bottom).toBeLessThanOrEqual(
      tag.getBoundingClientRect().top
    );
    // The title isn't squeezed beside the status: it runs past the status's left edge.
    const title = canvas.getByRole('heading', { name: /long enough to wrap/ });
    await expect(title.getBoundingClientRect().right).toBeGreaterThan(
      statusRect.left
    );
  },
};

/** Card.Status takes any Badge tone. */
export const WithStatusTone: Story = {
  args: {
    children: (
      <>
        <Card.Title>Deploy failed</Card.Title>
        <Card.Content>The last build didn't finish.</Card.Content>
        <Card.Status tone="danger">Failed</Card.Status>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const status = canvas.getByText('Failed');
    await expect(getComputedStyle(status).color).toBe(
      computedTokenColor('--danger-text-color')
    );
  },
};

/** Accent line along the top, on keyboard focus (same rule as :hover;
 * simulated pointer events can't trigger CSS :hover). */
async function expectAccentLineOnFocus(link: HTMLElement) {
  const card = link.closest('h3')!.parentElement!;
  const accentLineOpacity = () => getComputedStyle(card, '::before').opacity;
  await expect(accentLineOpacity()).toBe('0');
  await userEvent.tab();
  await expect(link).toHaveFocus();
  await waitFor(() => expect(accentLineOpacity()).toBe('1'));
  // The focus ring goes round the whole card.
  await expect(getComputedStyle(card).outlineStyle).toBe('solid');
  await userEvent.tab();
  await waitFor(() => expect(accentLineOpacity()).toBe('0'));
}

/**
 * A path, or a URL on this site: a link in the same tab. Card.Title holds the
 * link, so screen readers announce just the title, and the link stretches
 * over the card, so clicking anywhere on it follows the link.
 */
export const AsLink: Story = {
  args: {
    url: '/blog/my-post',
    children: (
      <>
        <Card.Title>Linked Card</Card.Title>
        <Card.Content>
          Clicking anywhere on the card opens the post.
        </Card.Content>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link');
    await expect(link).toHaveAccessibleName('Linked Card');
    await expect(link).toHaveAttribute('href', '/blog/my-post');
    await expect(link).not.toHaveAttribute('target');
    await expect(link.querySelector('svg')).toBeNull();
    // No browser link styling: no underline, the title's accent colour.
    await expect(getComputedStyle(link).textDecorationLine).toBe('none');
    await expect(getComputedStyle(link).color).toBe(
      computedTokenColor('--accent-text-color')
    );

    // The link's target covers the card: the content is inside it.
    const card = link.closest('h3')!.parentElement!;
    const cardRect = card.getBoundingClientRect();
    const target = link.getBoundingClientRect();
    const stretched = getComputedStyle(link, '::after');
    await expect(stretched.position).toBe('absolute');
    await expect(
      document.elementFromPoint(
        cardRect.left + cardRect.width / 2,
        cardRect.bottom - 4
      )
    ).toBe(link);
    await expect(target.height).toBeLessThan(cardRect.height);

    await expectAccentLineOnFocus(link);
  },
};

/** An absolute URL on this site is a same-tab link too. */
export const AsLinkOnThisSite: Story = {
  args: { url: '/', children: <Card.Title>This site</Card.Title> },
  render: (args) => <Card {...args} url={`${window.location.origin}/about`} />,
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'This site' });
    await expect(link).not.toHaveAttribute('target');
  },
};

/** Another site: a new tab, with an icon and hidden text that say so. */
export const AsExternalLink: Story = {
  args: {
    url: 'https://example.com',
    children: (
      <>
        <Card.Title>External Card</Card.Title>
        <Card.Content>Opens example.com in a new tab.</Card.Content>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link');
    await expect(link).toHaveAttribute('href', 'https://example.com');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAccessibleName(
      'External Card (opens in a new tab)'
    );
    await expect(link.querySelector('svg')).toBeVisible();
    await expectAccentLineOnFocus(link);
  },
};

function RouterLink({ href, ...props }: LinkComponentProps) {
  return <a href={`#route:${href}`} data-router-link="" {...props} />;
}

/**
 * linkComponent renders internal links, so a router such as Next.js Link
 * can navigate without reloading. Links to other sites stay plain <a>s.
 */
export const WithLinkComponent: Story = {
  args: {
    url: '/blog/my-post',
    linkComponent: RouterLink,
    children: <Card.Title>Routed Card</Card.Title>,
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Routed Card' });
    await expect(link).toHaveAttribute('data-router-link');
    await expect(link).toHaveAttribute('href', '#route:/blog/my-post');
  },
};

/** Links and buttons inside a link card stay clickable on their own. */
export const WithLinkInside: Story = {
  args: {
    url: '/blog/my-post',
    children: (
      <>
        <Card.Title>Card with a link inside</Card.Title>
        <Card.Content>
          By <a href="#author">the author</a>.
        </Card.Content>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const inner = canvas.getByRole('link', { name: 'the author' });
    const innerRect = inner.getBoundingClientRect();
    await expect(
      document.elementFromPoint(
        innerRect.left + innerRect.width / 2,
        innerRect.top + innerRect.height / 2
      )
    ).toBe(inner);
    // Each is its own tab stop, the card's link first.
    await userEvent.tab();
    await expect(
      canvas.getByRole('link', { name: 'Card with a link inside' })
    ).toHaveFocus();
    await userEvent.tab();
    await expect(inner).toHaveFocus();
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
