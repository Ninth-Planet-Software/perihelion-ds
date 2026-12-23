import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
  Monitor,
  Moon,
  Pencil,
  Plus,
  Settings,
  Sun,
  Trash,
  UserRound,
} from 'lucide-react';
import type { LinkComponentProps } from '@util/linkComponent';
import { Button } from '@components/Button/Button';
import Modal from '@components/Modal/Modal';
import { Menu } from './Menu';

/** A Modal with a menu in it, to check the two top-layer elements together. */
function MenuInModal() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open dialog</Button>
      <Modal isOpen={isOpen} onRequestClose={() => setIsOpen(false)}>
        <Modal.Title>Edit post</Modal.Title>
        <Modal.Content>
          <OptionsMenu />
        </Modal.Content>
      </Modal>
    </>
  );
}

const meta = {
  component: Menu,
  parameters: { layout: 'padded' },
  args: { trigger: 'Options', children: null },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

const onRename = fn();
const onDuplicate = fn();
const onDelete = fn();

function OptionsMenu() {
  return (
    <Menu trigger="Options">
      <Menu.Item icon={Pencil} onSelect={onRename}>
        Rename
      </Menu.Item>
      <Menu.Item icon={Plus} onSelect={onDuplicate}>
        Duplicate
      </Menu.Item>
      <Menu.Separator />
      <Menu.Item icon={Trash} onSelect={onDelete}>
        Delete
      </Menu.Item>
    </Menu>
  );
}

const menuButton = (canvas: ReturnType<typeof within>) =>
  canvas.getByRole('button', { name: 'Options' });

/** Click to open: focus moves to the first item. Arrow keys, Home, End and letters move it; Enter chooses. */
export const Default: Story = {
  render: () => <OptionsMenu />,
  play: async ({ canvas }) => {
    const button = menuButton(canvas);
    await expect(button).toHaveAttribute('aria-haspopup', 'menu');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('menu')).toBeNull();

    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const menu = canvas.getByRole('menu', { name: 'Options' });
    await expect(button).toHaveAttribute('aria-controls', menu.id);
    const [rename, duplicate, remove] = within(menu).getAllByRole('menuitem');
    await expect(rename).toHaveFocus();

    // Arrow keys move and wrap; Home and End jump.
    await userEvent.keyboard('{ArrowDown}');
    await expect(duplicate).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(rename).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(remove).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(rename).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(remove).toHaveFocus();

    // Typing a letter jumps to the next item starting with it.
    await userEvent.keyboard('d');
    await expect(duplicate).toHaveFocus();
    await userEvent.keyboard('d');
    await expect(remove).toHaveFocus();

    // Tab doesn't stop on items: the menu handles focus.
    await expect(rename).toHaveAttribute('tabindex', '-1');

    // Enter chooses: the action runs, the menu closes, focus goes back.
    await userEvent.keyboard('{ArrowUp}{Enter}');
    await expect(onDuplicate).toHaveBeenCalledOnce();
    await expect(canvas.queryByRole('menu')).toBeNull();
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  },
};

/** From the keyboard: Enter, Space or Down opens on the first item, Up on the last. Escape closes. */
export const Keyboard: Story = {
  render: () => <OptionsMenu />,
  play: async ({ canvas }) => {
    const button = menuButton(canvas);
    await userEvent.tab();
    await expect(button).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    let items = canvas.getAllByRole('menuitem');
    await expect(items[2]).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('menu')).toBeNull();
    await expect(button).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    items = canvas.getAllByRole('menuitem');
    await expect(items[0]).toHaveFocus();
    await userEvent.keyboard('{Escape}');

    await userEvent.keyboard(' ');
    items = canvas.getAllByRole('menuitem');
    await expect(items[0]).toHaveFocus();
    await userEvent.keyboard('{Escape}');

    await userEvent.keyboard('{Enter}');
    await expect(canvas.getAllByRole('menuitem')[0]).toHaveFocus();
  },
};

/** Tab closes the menu and moves on, and so does a click outside it. */
export const Closing: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem' }}>
      <OptionsMenu />
      <button type="button">Next</button>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = menuButton(canvas);
    await userEvent.click(button);
    await userEvent.tab();
    await expect(canvas.queryByRole('menu')).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Next' })).toHaveFocus();

    await userEvent.click(button);
    await expect(canvas.getByRole('menu')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await expect(canvas.queryByRole('menu')).toBeNull();

    // Clicking the button again closes it too.
    await userEvent.click(button);
    await userEvent.click(button);
    await expect(canvas.queryByRole('menu')).toBeNull();
  },
};

/** One choice from a set, like a Theme menu. The chosen one has a tick. */
export const RadioGroup: Story = {
  render: function ThemeMenu() {
    const [theme, setTheme] = useState('system');
    return (
      <Menu trigger="Theme">
        <Menu.RadioGroup label="Theme" value={theme} onChange={setTheme}>
          <Menu.Radio value="light" icon={Sun}>
            Light
          </Menu.Radio>
          <Menu.Radio value="dark" icon={Moon}>
            Dark
          </Menu.Radio>
          <Menu.Radio value="system" icon={Monitor}>
            System
          </Menu.Radio>
        </Menu.RadioGroup>
      </Menu>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Theme' }));
    const group = canvas.getByRole('group', { name: 'Theme' });
    const choices = within(group).getAllByRole('menuitemradio');
    await expect(choices).toHaveLength(3);
    const system = canvas.getByRole('menuitemradio', { name: 'System' });
    const dark = canvas.getByRole('menuitemradio', { name: 'Dark' });
    await expect(system).toHaveAttribute('aria-checked', 'true');
    await expect(dark).toHaveAttribute('aria-checked', 'false');

    // Every choice keeps the tick's space; only the chosen one shows it.
    const tickOf = (choice: HTMLElement) => choice.querySelector('svg')!;
    await expect(getComputedStyle(tickOf(system)).visibility).toBe('visible');
    await expect(getComputedStyle(tickOf(dark)).visibility).toBe('hidden');

    await userEvent.click(dark);
    await expect(canvas.queryByRole('menu')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Theme' }));
    await expect(
      canvas.getByRole('menuitemradio', { name: 'Dark' })
    ).toHaveAttribute('aria-checked', 'true');
  },
};

/** A trigger with richer content, named for screen readers with label. Groups, links and actions together. */
export const ProfileSwitcher: Story = {
  render: function ProfileMenu() {
    const [profile, setProfile] = useState('sam');
    const names: Record<string, string> = { sam: 'Sam', alex: 'Alex' };
    return (
      <Menu
        trigger={
          <>
            <UserRound aria-hidden="true" size={16} />
            {names[profile]}
          </>
        }
        label={`Switch profile, current: ${names[profile]}`}
      >
        <Menu.RadioGroup
          label="Switch to"
          value={profile}
          onChange={setProfile}
        >
          <Menu.Radio value="sam">Sam</Menu.Radio>
          <Menu.Radio value="alex">Alex</Menu.Radio>
        </Menu.RadioGroup>
        <Menu.Separator />
        <Menu.Link href="#settings" icon={Settings}>
          Profile settings
        </Menu.Link>
        <Menu.Item icon={Plus} onSelect={() => {}}>
          Add profile
        </Menu.Item>
      </Menu>
    );
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', {
      name: 'Switch profile, current: Sam',
    });
    await userEvent.click(button);
    const menu = canvas.getByRole('menu', {
      name: 'Switch profile, current: Sam',
    });
    await expect(within(menu).getByRole('separator')).toBeInTheDocument();
    const settings = within(menu).getByRole('menuitem', {
      name: 'Profile settings',
    });
    await expect(settings.tagName).toBe('A');
    await expect(settings).toHaveAttribute('href', '#settings');

    // Arrow keys cross from the group into the other items.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(settings).toHaveFocus();

    await userEvent.click(canvas.getByRole('menuitemradio', { name: 'Alex' }));
    await expect(
      canvas.getByRole('button', { name: 'Switch profile, current: Alex' })
    ).toHaveFocus();
  },
};

function RouterLink({ href, ...props }: LinkComponentProps) {
  return <a href={href} data-router-link="" {...props} />;
}

/** Menu.Link renders with linkComponent, for client-side navigation. */
export const RouterLinks: Story = {
  render: () => (
    <Menu trigger="Go to" linkComponent={RouterLink}>
      <Menu.Link href="#docs">Docs</Menu.Link>
      <Menu.Link href="#blog">Blog</Menu.Link>
    </Menu>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Go to' }));
    const docs = canvas.getByRole('menuitem', { name: 'Docs' });
    await expect(docs).toHaveAttribute('data-router-link');
    await expect(docs).toHaveAttribute('tabindex', '-1');
  },
};

/** Items meet the 44px target size, and the menu is at least as wide as its button. */
export const Size: Story = {
  render: () => <OptionsMenu />,
  play: async ({ canvas }) => {
    const button = menuButton(canvas);
    await userEvent.click(button);
    for (const item of canvas.getAllByRole('menuitem')) {
      await expect(item.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        44
      );
    }
    const menu = canvas.getByRole('menu');
    await expect(menu.getBoundingClientRect().width).toBeGreaterThanOrEqual(
      button.getBoundingClientRect().width
    );
  },
};

/** Near the bottom right of the screen, the menu opens above the button and lines up with its end. */
export const NearTheEdge: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
        height: '100vh',
        padding: '1rem',
        boxSizing: 'border-box',
      }}
    >
      <OptionsMenu />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = menuButton(canvas);
    await userEvent.click(button);
    const menu = canvas.getByRole('menu');
    await expect(menu).toHaveAttribute('data-side', 'top');
    await expect(menu).toHaveAttribute('data-align', 'end');
    const menuRect = menu.getBoundingClientRect();
    await expect(menuRect.bottom).toBeLessThanOrEqual(
      button.getBoundingClientRect().top
    );
    await expect(menuRect.right).toBeLessThanOrEqual(window.innerWidth);
  },
};

/** Inside a box with overflow: hidden, the menu still shows in full: it opens in the top layer. */
export const InsideOverflowHidden: Story = {
  render: () => (
    <div
      data-testid="clipping-box"
      style={{
        overflow: 'hidden',
        height: '4rem',
        padding: 'var(--space-2)',
        border: '1px solid var(--border-color)',
      }}
    >
      <OptionsMenu />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = menuButton(canvas);
    await userEvent.click(button);
    const menu = canvas.getByRole('menu');
    await expect(menu.matches(':popover-open')).toBe(true);
    const boxRect = canvas.getByTestId('clipping-box').getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    // It reaches past the box's bottom edge, and nothing covers its last item.
    await expect(menuRect.bottom).toBeGreaterThan(boxRect.bottom);
    const items = canvas.getAllByRole('menuitem');
    const lastRect = items[items.length - 1].getBoundingClientRect();
    const hit = document.elementFromPoint(
      lastRect.left + lastRect.width / 2,
      lastRect.top + lastRect.height / 2
    );
    await expect(items[items.length - 1].contains(hit)).toBe(true);
    // Just below the button, lined up with its start.
    const buttonRect = button.getBoundingClientRect();
    await expect(menuRect.top).toBeGreaterThanOrEqual(buttonRect.bottom);
    await expect(menuRect.top - buttonRect.bottom).toBeLessThanOrEqual(8);
    await expect(Math.round(menuRect.left)).toBe(Math.round(buttonRect.left));

    await userEvent.keyboard('{Escape}');
    await expect(menu.matches(':popover-open')).toBe(false);
    await expect(button).toHaveFocus();
  },
};

/** In a Modal, the menu opens above the dialog, and Escape closes only the menu. */
export const InsideModal: Story = {
  render: () => <MenuInModal />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open dialog' }));
    const dialog = canvas.getByRole('dialog', { name: 'Edit post' });
    const button = within(dialog).getByRole('button', { name: 'Options' });
    await userEvent.click(button);
    const menu = within(dialog).getByRole('menu');
    const items = within(menu).getAllByRole('menuitem');
    const itemRect = items[0].getBoundingClientRect();
    const hit = document.elementFromPoint(
      itemRect.left + itemRect.width / 2,
      itemRect.top + itemRect.height / 2
    );
    await expect(items[0].contains(hit)).toBe(true);
    await expect(items[0]).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect(menu.matches(':popover-open')).toBe(false);
    await expect(dialog).toBeVisible();
    await expect(button).toHaveFocus();
  },
};

const onAPhone = { viewport: { value: 'mobile2', isRotated: false } };

/** On a phone, the items open in a bottom Sheet, with the same keys and choosing. */
export const OnAPhone: Story = {
  globals: onAPhone,
  render: () => <OptionsMenu />,
  play: async ({ canvas }) => {
    const button = menuButton(canvas);
    await userEvent.click(button);
    const sheet = canvas.getByRole('dialog', { name: 'Options' });
    const menu = within(sheet).getByRole('menu', { name: 'Options' });
    const [rename, duplicate] = within(menu).getAllByRole('menuitem');
    await expect(rename).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(duplicate).toHaveFocus();

    // Items fill the sheet's width.
    await expect(rename.getBoundingClientRect().width).toBeGreaterThan(
      window.innerWidth * 0.8
    );

    // A tap on the sheet's title doesn't close it.
    await userEvent.click(
      within(sheet).getByRole('heading', { name: 'Options' })
    );
    await expect(sheet).toHaveAttribute('open');

    // Choosing closes the sheet and returns focus to the button.
    onDuplicate.mockClear();
    await userEvent.click(duplicate);
    await expect(onDuplicate).toHaveBeenCalledOnce();
    await expect(sheet).not.toHaveAttribute('open');
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    // Escape, the close button and the backdrop close it too.
    await userEvent.click(button);
    await userEvent.keyboard('{Escape}');
    await expect(sheet).not.toHaveAttribute('open');
    await expect(button).toHaveFocus();

    await userEvent.click(button);
    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }));
    await expect(sheet).not.toHaveAttribute('open');

    await userEvent.click(button);
    await userEvent.click(sheet);
    await expect(sheet).not.toHaveAttribute('open');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  },
};

/** mobile="dropdown" keeps the dropdown on phones. */
export const DropdownOnAPhone: Story = {
  globals: onAPhone,
  render: () => (
    <Menu trigger="Options" mobile="dropdown">
      <Menu.Item onSelect={() => {}}>Rename</Menu.Item>
    </Menu>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(menuButton(canvas));
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(canvas.getByRole('menu')).toBeVisible();
  },
};
