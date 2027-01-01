import { useState } from 'react';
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
    variant: {
      options: ['pill', 'underline'],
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

/**
 * variant="underline": plain text that underlines on hover. The current link
 * stays underlined, with a thicker line.
 */
export const Underline: Story = {
  args: { variant: 'underline', children: <NavLinks pathname="/blog" /> },
  play: async ({ canvas }) => {
    const blog = canvas.getByRole('link', { name: 'Blog' });
    const home = canvas.getByRole('link', { name: 'Home' });
    await expect(blog).toHaveAttribute('aria-current', 'page');

    const blogStyles = getComputedStyle(blog);
    await expect(blogStyles.textDecorationLine).toBe('underline');
    await expect(blogStyles.textDecorationThickness).toBe('2px');
    await expect(blogStyles.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(blogStyles.borderTopColor).toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(home).textDecorationLine).toBe('none');
    await expect(home.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44
    );
  },
};

/** Collapsed, there's no text to underline, so the current link keeps the pill. */
export const UnderlineCollapsed: Story = {
  args: {
    label: 'Sidebar',
    orientation: 'vertical',
    variant: 'underline',
    collapsed: true,
    children: <NavLinks pathname="/projects" icons />,
  },
  play: async ({ canvas }) => {
    const projects = canvas.getByRole('link', { name: 'Projects' });
    await expect(getComputedStyle(projects).backgroundColor).toBe(
      computedTokenColor('--accent-subtle-bg-color')
    );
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

/** Waits for a fade or slide to finish, even one replaced mid-way. */
async function settled(element: Element) {
  for (let round = 0; round < 10; round++) {
    const animations = element.getAnimations();
    if (animations.length === 0) {
      return;
    }
    await Promise.allSettled(animations.map((animation) => animation.finished));
  }
}

/**
 * collapsed: icon-only links. Each keeps its text for screen readers, and
 * shows it in a tooltip beside the icon on hover or keyboard focus.
 */
export const Collapsed: Story = {
  args: {
    label: 'Sidebar',
    orientation: 'vertical',
    collapsed: true,
    children: <NavLinks pathname="/projects" icons />,
  },
  play: async ({ canvas }) => {
    const home = canvas.getByRole('link', { name: 'Home' });
    const homeRect = home.getBoundingClientRect();
    await expect(homeRect.width).toBe(44);
    await expect(homeRect.height).toBe(44);
    await expect(
      canvas.getByRole('link', { name: 'Projects' })
    ).toHaveAttribute('aria-current', 'page');

    // Tab to the first link: its tooltip shows beside it.
    await userEvent.tab();
    await expect(home).toHaveFocus();
    const tooltip = home.nextElementSibling as HTMLElement;
    await settled(tooltip);
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveTextContent('Home');
    await expect(tooltip).toHaveAttribute('aria-hidden', 'true');
    const tooltipRect = tooltip.getBoundingClientRect();
    await expect(tooltipRect.left).toBeGreaterThan(homeRect.right);
    await expect(
      Math.abs(
        tooltipRect.top +
          tooltipRect.height / 2 -
          (homeRect.top + homeRect.height / 2)
      )
    ).toBeLessThan(2);
  },
};

/** Holds the collapsed state, like an app would. */
function CollapsibleSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Nav
      label="Sidebar"
      orientation="vertical"
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
    >
      <NavLinks pathname="/" icons />
    </Nav>
  );
}

/** onCollapsedChange adds a button to collapse and expand the sidebar. */
export const CollapseToggle: Story = {
  render: () => <CollapsibleSidebar />,
  play: async ({ canvas }) => {
    const home = canvas.getByRole('link', { name: 'Home' });
    await expect(home).toHaveTextContent('Home');
    await userEvent.click(
      canvas.getByRole('button', { name: 'Collapse sidebar' })
    );
    // The link is a new element inside its tooltip now: find it again.
    const collapsedHome = canvas.getByRole('link', { name: 'Home' });
    await expect(collapsedHome.getBoundingClientRect().width).toBe(44);
    await expect(collapsedHome).toBeVisible();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Expand sidebar' })
    );
    await expect(
      canvas.getByRole('link', { name: 'Home' }).getBoundingClientRect().width
    ).toBeGreaterThan(44);
  },
};

/**
 * mobile="sheet": on a phone, a Menu button opens the full links in a Sheet
 * from the start edge. Following a link closes it.
 */
export const SheetOnAPhone: Story = {
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  args: {
    label: 'Sidebar',
    orientation: 'vertical',
    mobile: 'sheet',
    collapsed: true,
    children: <NavLinks pathname="/blog" icons />,
  },
  play: async ({ canvas }) => {
    const navigation = canvas.getByRole('navigation', { name: 'Sidebar' });
    await expect(within(navigation).queryByRole('link')).toBeNull();

    await userEvent.click(
      within(navigation).getByRole('button', { name: 'Menu' })
    );
    const sheet = canvas.getByRole('dialog', { name: 'Sidebar' });
    await settled(sheet);
    await expect(Math.round(sheet.getBoundingClientRect().left)).toBe(0);
    // Full links in the sheet, even though the sidebar is collapsed.
    const blog = within(sheet).getByRole('link', { name: 'Blog' });
    await expect(blog).toHaveTextContent('Blog');
    await expect(blog).toHaveAttribute('aria-current', 'page');

    // The links go nowhere in the story: stop the page from navigating.
    const about = within(sheet).getByRole('link', { name: 'About' });
    about.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    });
    await userEvent.click(about);
    await settled(sheet);
    await expect(sheet).not.toBeVisible();
  },
};

/** mobile="sheet" only changes phones: on a wide screen it's the usual column. */
export const SheetOptionOnDesktop: Story = {
  args: {
    label: 'Sidebar',
    orientation: 'vertical',
    mobile: 'sheet',
    children: <NavLinks pathname="/blog" icons />,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
    await expect(canvas.getAllByRole('link')).toHaveLength(4);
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
