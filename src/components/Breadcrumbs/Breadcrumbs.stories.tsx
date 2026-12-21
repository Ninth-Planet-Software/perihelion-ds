import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import type { LinkComponentProps } from '@util/linkComponent';
import { Breadcrumbs } from './Breadcrumbs';

const meta = {
  component: Breadcrumbs,
  parameters: { layout: 'padded' },
  args: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'Blog', href: '/blog' },
      { label: 'Building a design system' },
    ],
  },
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A navigation landmark with an ordered list. The last item is the current page. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const navigation = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    const list = within(navigation).getByRole('list');
    await expect(list.tagName).toBe('OL');
    await expect(within(list).getAllByRole('listitem')).toHaveLength(3);

    // Earlier pages are links; the current page is text, marked as current.
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'href',
      '/'
    );
    await expect(canvas.getByRole('link', { name: 'Blog' })).toHaveAttribute(
      'href',
      '/blog'
    );
    await expect(
      canvas.queryByRole('link', { name: 'Building a design system' })
    ).toBeNull();
    await expect(canvas.getByText('Building a design system')).toHaveAttribute(
      'aria-current',
      'page'
    );

    // Separators are decorative: one between each pair, hidden from screen readers.
    const separators = navigation.querySelectorAll('svg');
    await expect(separators).toHaveLength(2);
    for (const separator of separators) {
      await expect(separator).toHaveAttribute('aria-hidden', 'true');
    }
  },
};

/** Tab moves through the links in order; the current page isn't a stop. */
export const KeyboardNavigation: Story = {
  play: async ({ canvas }) => {
    const home = canvas.getByRole('link', { name: 'Home' });
    const blog = canvas.getByRole('link', { name: 'Blog' });
    await userEvent.tab();
    await expect(home).toHaveFocus();
    await userEvent.tab();
    await expect(blog).toHaveFocus();
    await userEvent.tab();
    await expect(blog).not.toHaveFocus();

    // Each link is at least 24px tall: the WCAG 2.5.8 minimum target size.
    for (const link of [home, blog]) {
      await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        24
      );
    }
  },
};

/** If the current page has a link, it stays a link, marked as the current page. */
export const CurrentPageLinked: Story = {
  args: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'Projects', href: '/projects' },
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Projects' })
    ).toHaveAttribute('aria-current', 'page');
    await expect(
      canvas.getByRole('link', { name: 'Home' })
    ).not.toHaveAttribute('aria-current');
  },
};

function RouterLink({ href, children, ...linkProps }: LinkComponentProps) {
  return (
    <a href={href} data-router-link="" {...linkProps}>
      {children}
    </a>
  );
}

/** Pass a router's link component, such as Next.js Link, for client-side navigation. */
export const WithRouterLink: Story = {
  args: { linkComponent: RouterLink },
  play: async ({ canvas }) => {
    for (const name of ['Home', 'Blog']) {
      await expect(canvas.getByRole('link', { name })).toHaveAttribute(
        'data-router-link'
      );
    }
  },
};

/** A long trail wraps onto more lines on a phone instead of scrolling sideways. */
export const LongTrailOnMobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  args: {
    items: [
      { label: 'Home', href: '/' },
      { label: 'Documentation', href: '/docs' },
      { label: 'Components', href: '/docs/components' },
      { label: 'Navigation', href: '/docs/components/navigation' },
      { label: 'Breadcrumbs with a particularly long page title' },
    ],
  },
  play: async ({ canvas }) => {
    const navigation = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(navigation.scrollWidth).toBeLessThanOrEqual(
      navigation.clientWidth
    );
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth
    );
  },
};

/** One item: just the current page, with no separators. */
export const SingleItem: Story = {
  args: { items: [{ label: 'Home' }] },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('Home')).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(canvasElement.querySelectorAll('svg')).toHaveLength(0);
  },
};

/** A custom label names the landmark, e.g. when a page has more than one trail. */
export const CustomLabel: Story = {
  args: { label: 'Product category' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('navigation', { name: 'Product category' })
    ).toBeVisible();
  },
};
