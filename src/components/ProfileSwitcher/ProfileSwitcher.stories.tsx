import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ProfileSwitcher, type Profile } from './ProfileSwitcher';

const profiles: Profile[] = [
  { id: 'sam', name: 'Sam Rivers' },
  { id: 'alex', name: 'Alex Chen', avatarColour: 'coral' },
  { id: 'work', name: 'Work' },
];

const onAdd = fn();

function SwitcherExample({ compact = false }: { compact?: boolean }) {
  const [currentId, setCurrentId] = useState('sam');
  return (
    <ProfileSwitcher
      profiles={profiles}
      currentId={currentId}
      onSwitch={setCurrentId}
      onAdd={onAdd}
      settingsHref="#settings"
      compact={compact}
    />
  );
}

const meta = {
  component: ProfileSwitcher,
  parameters: { layout: 'padded' },
  args: { profiles, currentId: 'sam', onSwitch: fn() },
} satisfies Meta<typeof ProfileSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The button shows the current profile. The menu lists every profile, with the current one ticked. */
export const Default: Story = {
  render: () => <SwitcherExample />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', {
      name: 'Switch profile, current: Sam Rivers',
    });
    await expect(button).toHaveTextContent('Sam Rivers');
    // The avatar is decorative: the button's name already says who it is.
    await expect(within(button).queryByRole('img')).toBeNull();

    await userEvent.click(button);
    const group = canvas.getByRole('group', { name: 'Switch to' });
    await expect(within(group).getAllByRole('menuitemradio')).toHaveLength(3);
    await expect(
      canvas.getByRole('menuitemradio', { name: 'Sam Rivers' })
    ).toHaveAttribute('aria-checked', 'true');
    await expect(
      canvas.getByRole('menuitem', { name: 'Profile settings' })
    ).toHaveAttribute('href', '#settings');

    await userEvent.click(
      canvas.getByRole('menuitemradio', { name: 'Alex Chen' })
    );
    await expect(
      canvas.getByRole('button', { name: 'Switch profile, current: Alex Chen' })
    ).toHaveFocus();

    await userEvent.click(
      canvas.getByRole('button', { name: /Switch profile/ })
    );
    await userEvent.click(
      canvas.getByRole('menuitem', { name: 'Add profile' })
    );
    await expect(onAdd).toHaveBeenCalledOnce();
  },
};

/** compact: just the avatar on the button, e.g. in a collapsed sidebar. The button keeps its name. */
export const Compact: Story = {
  render: () => <SwitcherExample compact />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', {
      name: 'Switch profile, current: Sam Rivers',
    });
    await expect(button).not.toHaveTextContent('Sam Rivers');
    await expect(button).toHaveTextContent('SR');
  },
};

/** Without onAdd or settingsHref, the menu is only the profiles. */
export const ProfilesOnly: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: /Switch profile/ })
    );
    await expect(canvas.queryByRole('separator')).toBeNull();
    await expect(canvas.queryAllByRole('menuitem')).toHaveLength(0);
    await expect(canvas.getAllByRole('menuitemradio')).toHaveLength(3);
  },
};
