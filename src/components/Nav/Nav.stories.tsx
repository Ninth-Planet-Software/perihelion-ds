import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { BookOpen, FolderKanban, House, Settings, User } from 'lucide-react';
import { computedTokenColor } from '@util/computedTokenColor';
import type { LinkComponentProps } from '@util/linkComponent';
import { navCurrent } from '@util/navCurrent';
import { Nav } from './Nav';

const meta = {
  component: Nav,
  parameters: { layout: 'padded' },
  args: { label: 'Main', children: null },
  argTypes: {
    orientation: {
      options: ['horizontal', 'vertical'],
      control: { type: 'inline-radio' },
    },
    children: { control: false },
    linkComponent: { control: false },
  },
} satisfies Meta<typeof Nav>;

export default meta;
type Story = StoryObj<typeof meta>;

const pages = [
  { href: '/', label: 'Home', icon: House },
  { href: '/blog', label: 'Blog', icon: BookOpen },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/about', label: 'About', icon: User },
];

/** Renders the example links, working out the current one from a path. */
function NavLinks({
  pathname,
  icons = false,
}: {
  pathname: string;
  icons?: boolean;
}) {
  return pages.map(({ href, label, icon }) => (
    <Nav.Link
      key={href}
      href={href}
      current={navCurrent(pathname, href)}
      icon={icons ? icon : undefined}
    >
      {label}
    </Nav.Link>
  ));
}

/** A header nav. The current page has aria-current="page" and the accent pill. */
export const Default: Story = {
  args: { children: <NavLinks pathname="/blog" /> },
  play: async ({ canvas }) => {
    const navigation = canvas.getByRole('navigation', { name: 'Main' });
    const list = within(navigation).getByRole('list');
    await expect(within(list).getAllByRole('listitem')).toHaveLength(4);

    const blog = canvas.getByRole('link', { name: 'Blog' });
    const home = canvas.getByRole('link', { name: 'Home' });
    await expect(blog).toHaveAttribute('aria-current', 'page');
    await expect(home).not.toHaveAttribute('aria-current');

    // The current link changes text, border and fill, not just colour.
    const blogStyles = getComputedStyle(blog);
    await expect(blogStyles.color).toBe(
      computedTokenColor('--accent-subtle-text-color')
    );
    await expect(blogStyles.backgroundColor).toBe(
      computedTokenColor('--accent-subtle-bg-color')
    );
    await expect(blogStyles.borderColor).toBe(
      computedTokenColor('--accent-subtle-border-color')
    );
    await expect(getComputedStyle(home).color).toBe(
      computedTokenColor('--body-text-color')
    );

    // A row, at least 44px tall: the WCAG 2.5.5 enhanced target size.
    const homeBox = home.getBoundingClientRect();
    await expect(blog.getBoundingClientRect().top).toBe(homeBox.top);
    await expect(homeBox.height).toBeGreaterThanOrEqual(44);
  },
};

/** Tab moves through every link in order, including the current one. */
export const KeyboardNavigation: Story = {
  args: { children: <NavLinks pathname="/" /> },
  play: async ({ canvas }) => {
    for (const { label } of pages) {
      await userEvent.tab();
      await expect(canvas.getByRole('link', { name: label })).toHaveFocus();
    }
  },
};

/**
 * On a page inside a section, such as a blog post, the section's link gets
 * aria-current="true": it's the current item, but not this exact page.
 */
export const CurrentSection: Story = {
  args: { children: <NavLinks pathname="/blog/building-a-design-system" /> },
  play: async ({ canvas }) => {
    const blog = canvas.getByRole('link', { name: 'Blog' });
    await expect(blog).toHaveAttribute('aria-current', 'true');
    await expect(getComputedStyle(blog).backgroundColor).toBe(
      computedTokenColor('--accent-subtle-bg-color')
    );
    await expect(
      canvas.getByRole('link', { name: 'Home' })
    ).not.toHaveAttribute('aria-current');

    // navCurrent() matches Home only on '/', and whole path segments only.
    await expect(navCurrent('/', '/')).toBe('page');
    await expect(navCurrent('/blog/', '/blog')).toBe('page');
    await expect(navCurrent('/blog/post', '/blog')).toBe('section');
    await expect(navCurrent('/blog/post', '/')).toBeUndefined();
    await expect(navCurrent('/blogroll', '/blog')).toBeUndefined();
  },
};

/** A sidebar: a column of full-width links with icons. */
export const Vertical: Story = {
  args: {
    label: 'Sidebar',
    orientation: 'vertical',
    children: (
      <>
        <NavLinks pathname="/projects" icons />
        <Nav.Link href="/settings" icon={Settings}>
          Settings
        </Nav.Link>
      </>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const home = canvas.getByRole('link', { name: 'Home' });
    const blog = canvas.getByRole('link', { name: 'Blog' });
    await expect(blog.getBoundingClientRect().top).toBeGreaterThan(
      home.getBoundingClientRect().top
    );
    await expect(home.getBoundingClientRect().width).toBe(
      canvasElement.querySelector('ul')!.getBoundingClientRect().width
    );
    // Icons are decorative: the link's name is just its text.
    const icons = canvasElement.querySelectorAll('svg');
    await expect(icons).toHaveLength(5);
    for (const icon of icons) {
      await expect(icon).toHaveAttribute('aria-hidden', 'true');
    }
  },
};

/** On a phone, a header nav wraps instead of scrolling sideways. */
export const WrapsOnMobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  args: {
    children: (
      <>
        <NavLinks pathname="/" />
        <Nav.Link href="/contact">Contact</Nav.Link>
        <Nav.Link href="/uses">Uses</Nav.Link>
      </>
    ),
  },
  play: async () => {
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth
    );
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
  args: { linkComponent: RouterLink, children: <NavLinks pathname="/about" /> },
  play: async ({ canvas }) => {
    const about = canvas.getByRole('link', { name: 'About' });
    for (const { label } of pages) {
      await expect(canvas.getByRole('link', { name: label })).toHaveAttribute(
        'data-router-link'
      );
    }
    // Class and aria-current reach the router's link, so it's still styled.
    await expect(about).toHaveAttribute('aria-current', 'page');
    await expect(getComputedStyle(about).backgroundColor).toBe(
      computedTokenColor('--accent-subtle-bg-color')
    );
  },
};
