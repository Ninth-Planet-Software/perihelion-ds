import type { Meta, StoryObj } from '@storybook/react-vite';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { computedTokenColor } from '@util/computedTokenColor';
import { themeScript } from '@util/theme';
import { ThemeToggle } from './ThemeToggle';

// A key of its own, so the stories never touch a real saved theme.
const storageKey = 'perihelion-theme-story';

const meta = {
  component: ThemeToggle,
  parameters: { layout: 'centered' },
  args: { storageKey },
  // Put the page's theme and the saved choice back after each story.
  beforeEach: () => {
    const rootElement = document.documentElement;
    const themeBefore = rootElement.dataset.theme;
    localStorage.removeItem(storageKey);
    return () => {
      localStorage.removeItem(storageKey);
      if (themeBefore) {
        rootElement.dataset.theme = themeBefore;
      } else {
        delete rootElement.dataset.theme;
      }
    };
  },
} satisfies Meta<typeof ThemeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

const pageTheme = () => document.documentElement.dataset.theme;

/**
 * A radio group: Light, Dark and System. System is selected until someone
 * picks, so the OS setting decides.
 */
export const Default: Story = {
  globals: { theme: 'system' },
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Theme' });
    const radios = within(group).getAllByRole('radio');
    await expect(radios.map((radio) => radio.getAttribute('value'))).toEqual([
      'light',
      'dark',
      'system',
    ]);
    await expect(canvas.getByRole('radio', { name: 'System' })).toBeChecked();
    await expect(pageTheme()).toBeUndefined();

    // Each option is 44px square: the WCAG 2.5.5 enhanced target size. The
    // exact width shows ThemeToggle's overrides beat ChoiceGroup's chip defaults.
    for (const radio of radios) {
      const option = radio.closest('label')!.getBoundingClientRect();
      await expect(option.width).toBe(44);
      await expect(option.height).toBe(44);
    }
    await expect(getComputedStyle(group).borderTopColor).toBe(
      computedTokenColor('--border-color')
    );
    // Icons are decorative; each radio's name is its hidden text.
    for (const icon of group.querySelectorAll('svg')) {
      await expect(icon).toHaveAttribute('aria-hidden', 'true');
    }
  },
};

/** Choosing a theme applies it to the page and saves it. System clears both. */
export const ChooseTheme: Story = {
  globals: { theme: 'system' },
  play: async ({ canvas }) => {
    // People click the visible option, which is the radio's label.
    const dark = canvas.getByRole('radio', { name: 'Dark' });
    await userEvent.click(dark.closest('label')!);
    await expect(dark).toBeChecked();
    await expect(pageTheme()).toBe('dark');
    await expect(localStorage.getItem(storageKey)).toBe('dark');
    await expect(getComputedStyle(document.body).backgroundColor).toBe(
      computedTokenColor('--page-bg-color')
    );

    // The selected option gets the accent pill.
    await expect(getComputedStyle(dark.closest('label')!).backgroundColor).toBe(
      computedTokenColor('--accent-subtle-bg-color')
    );

    await userEvent.click(
      canvas.getByRole('radio', { name: 'System' }).closest('label')!
    );
    await expect(pageTheme()).toBeUndefined();
    await expect(localStorage.getItem(storageKey)).toBeNull();
  },
};

/** Tab reaches the selected option; arrow keys move to the others and apply them. */
export const KeyboardNavigation: Story = {
  globals: { theme: 'system' },
  play: async ({ canvas }) => {
    const system = canvas.getByRole('radio', { name: 'System' });
    await userEvent.tab();
    await expect(system).toHaveFocus();

    // The radio is hidden, so the focus ring shows on its option.
    const systemOption = system.closest('label')!;
    await expect(getComputedStyle(systemOption).outlineStyle).toBe('solid');
    await expect(getComputedStyle(systemOption).outlineColor).toBe(
      computedTokenColor('--focus-ring-color')
    );

    await userEvent.keyboard('{ArrowLeft}');
    const dark = canvas.getByRole('radio', { name: 'Dark' });
    await expect(dark).toHaveFocus();
    await expect(dark).toBeChecked();
    await expect(pageTheme()).toBe('dark');

    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('radio', { name: 'Light' })).toBeChecked();
    await expect(pageTheme()).toBe('light');
  },
};

/** It starts from the theme the page already shows. */
export const StartsFromPageTheme: Story = {
  globals: { theme: 'dark' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Dark' })).toBeChecked();
  },
};

/** A choice made in another tab is followed here. */
export const FollowsOtherTabs: Story = {
  globals: { theme: 'system' },
  play: async ({ canvas }) => {
    localStorage.setItem(storageKey, 'light');
    window.dispatchEvent(
      new StorageEvent('storage', { key: storageKey, newValue: 'light' })
    );
    await waitFor(() =>
      expect(canvas.getByRole('radio', { name: 'Light' })).toBeChecked()
    );
    await expect(pageTheme()).toBe('light');
  },
};

/**
 * themeScript() goes at the top of <head>. It applies a saved theme before
 * the first paint, so there's no flash of the wrong theme.
 */
export const HeadScript: Story = {
  globals: { theme: 'system' },
  play: async () => {
    localStorage.setItem(storageKey, 'dark');
    new Function(themeScript(storageKey))();
    await expect(pageTheme()).toBe('dark');

    // Nothing saved, or something unexpected: the page follows the OS.
    delete document.documentElement.dataset.theme;
    localStorage.setItem(storageKey, 'purple');
    new Function(themeScript(storageKey))();
    await expect(pageTheme()).toBeUndefined();
  },
};

/**
 * includeSystem={false}: only Light and Dark. Until someone picks, the
 * theme the OS gives is shown as selected.
 */
export const WithoutSystem: Story = {
  globals: { theme: 'system' },
  args: { includeSystem: false },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('radio')).toHaveLength(2);
    await expect(canvas.queryByRole('radio', { name: 'System' })).toBeNull();
    const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
    await expect(
      canvas.getByRole('radio', { name: prefersDark ? 'Dark' : 'Light' })
    ).toBeChecked();

    const dark = canvas.getByRole('radio', { name: 'Dark' });
    await userEvent.click(dark.closest('label')!);
    await expect(dark).toBeChecked();
    await expect(pageTheme()).toBe('dark');
    await expect(localStorage.getItem(storageKey)).toBe('dark');
  },
};

/**
 * display="menu": one button showing the current theme. It opens a Menu,
 * a bottom Sheet on phones.
 */
export const AsMenu: Story = {
  globals: { theme: 'system' },
  args: { display: 'menu' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Theme: System' });
    await userEvent.click(button);
    const group = canvas.getByRole('group', { name: 'Theme' });
    await expect(within(group).getAllByRole('menuitemradio')).toHaveLength(3);
    await expect(
      canvas.getByRole('menuitemradio', { name: 'System' })
    ).toHaveAttribute('aria-checked', 'true');

    await userEvent.click(canvas.getByRole('menuitemradio', { name: 'Dark' }));
    await expect(pageTheme()).toBe('dark');
    await expect(localStorage.getItem(storageKey)).toBe('dark');
    await expect(
      canvas.getByRole('button', { name: 'Theme: Dark' })
    ).toHaveFocus();
  },
};

/** As a menu, without System. */
export const AsMenuWithoutSystem: Story = {
  globals: { theme: 'system' },
  args: { display: 'menu', includeSystem: false },
  play: async ({ canvas }) => {
    const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
    await userEvent.click(
      canvas.getByRole('button', {
        name: `Theme: ${prefersDark ? 'Dark' : 'Light'}`,
      })
    );
    await expect(canvas.getAllByRole('menuitemradio')).toHaveLength(2);
    await expect(
      canvas.queryByRole('menuitemradio', { name: 'System' })
    ).toBeNull();
  },
};

/**
 * Server rendering, as in the Next.js App Router. The server can't know the
 * visitor's choice, so its HTML marks nothing as chosen. CSS shows the option
 * for <html data-theme> as selected until React hydrates, then the choice is
 * real, and the server's HTML and the first browser render match.
 */
async function serverRenderThenHydrate(
  canvasElement: HTMLElement,
  toggle: React.ReactElement,
  checkBeforeHydrating: (host: HTMLElement) => Promise<void>
) {
  const host = document.createElement('div');
  canvasElement.append(host);
  host.innerHTML = renderToString(toggle);
  // What a server-rendered <html data-theme="dark">, or themeScript, does.
  document.documentElement.dataset.theme = 'dark';
  await checkBeforeHydrating(host);

  const consoleError = spyOn(console, 'error');
  const recoverableErrors: unknown[] = [];
  const root = hydrateRoot(host, toggle, {
    onRecoverableError: (error) => recoverableErrors.push(error),
  });
  return {
    host,
    // React reports hydration mismatches through these two.
    expectNoHydrationErrors: async () => {
      await expect(recoverableErrors).toEqual([]);
      await expect(consoleError).not.toHaveBeenCalled();
      consoleError.mockRestore();
      root.unmount();
    },
  };
}

export const HydratesServerHTML: Story = {
  globals: { theme: 'system' },
  args: { includeSystem: false },
  play: async ({ canvasElement, args }) => {
    const dark = (host: HTMLElement) =>
      within(host).getByRole('radio', { name: 'Dark' });
    // Read once the page is dark, as the colour depends on the theme.
    const selectedBg = () => computedTokenColor('--accent-subtle-bg-color');

    const { host, expectNoHydrationErrors } = await serverRenderThenHydrate(
      canvasElement,
      <ThemeToggle {...args} />,
      async (serverHost) => {
        // Nothing is checked yet, but Dark already looks selected.
        await expect(
          within(serverHost).queryByRole('radio', { checked: true })
        ).toBeNull();
        await expect(
          getComputedStyle(dark(serverHost).closest('label')!).backgroundColor
        ).toBe(selectedBg());
        await expect(
          getComputedStyle(
            within(serverHost)
              .getByRole('radio', { name: 'Light' })
              .closest('label')!
          ).backgroundColor
        ).not.toBe(selectedBg());
      }
    );

    await waitFor(() => expect(dark(host)).toBeChecked());
    await expect(
      getComputedStyle(dark(host).closest('label')!).backgroundColor
    ).toBe(selectedBg());
    await expectNoHydrationErrors();
  },
};

export const HydratesServerHTMLAsMenu: Story = {
  globals: { theme: 'system' },
  args: { display: 'menu' },
  play: async ({ canvasElement, args }) => {
    const shownIcons = (host: HTMLElement) =>
      [...host.querySelectorAll('button svg')].filter(
        (icon) => icon.getBoundingClientRect().width > 0
      );

    const { host, expectNoHydrationErrors } = await serverRenderThenHydrate(
      canvasElement,
      <ThemeToggle {...args} />,
      async (serverHost) => {
        // The moon shows (with the chevron); the button's name waits.
        const icons = shownIcons(serverHost);
        await expect(icons).toHaveLength(2);
        await expect(icons[0]).toHaveClass('lucide-moon');
        await expect(
          within(serverHost).getByRole('button', { name: 'Theme' })
        ).toBeVisible();
      }
    );

    await waitFor(() =>
      expect(
        within(host).getByRole('button', { name: 'Theme: Dark' })
      ).toBeVisible()
    );
    await expect(shownIcons(host)[0]).toHaveClass('lucide-moon');
    await expectNoHydrationErrors();
  },
};
