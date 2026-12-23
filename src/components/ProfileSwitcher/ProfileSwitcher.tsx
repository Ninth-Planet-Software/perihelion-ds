import { Plus, Settings } from 'lucide-react';
import { Avatar, type AvatarColour } from '@components/Avatar/Avatar';
import { Menu } from '@components/Menu/Menu';
import type { LinkComponentType } from '@util/linkComponent';

export interface Profile {
  id: string;
  name: string;
  /** A photo for the avatar; initials show without one. */
  avatarSrc?: string;
  avatarColour?: AvatarColour;
}

interface ProfileSwitcherProps {
  profiles: Profile[];
  /** The id of the profile in use. */
  currentId: string;
  /** Called with the id of the profile chosen. */
  onSwitch: (id: string) => void;
  /** Adds an "Add profile" item that calls this, e.g. to open a form. */
  onAdd?: () => void;
  /** Adds a "Profile settings" link to this address. */
  settingsHref?: string;
  /** Renders the settings link, e.g. Next.js Link. */
  linkComponent?: LinkComponentType;
  /** Show only the avatar on the button, e.g. in a collapsed sidebar. */
  compact?: boolean;
}

/** A menu button showing the current profile, for switching to another or adding one. */
function ProfileSwitcher({
  profiles,
  currentId,
  onSwitch,
  onAdd,
  settingsHref,
  linkComponent,
  compact = false,
}: ProfileSwitcherProps) {
  const current =
    profiles.find((profile) => profile.id === currentId) ?? profiles[0];
  if (!current) {
    return null;
  }
  const hasExtras = onAdd !== undefined || settingsHref !== undefined;

  return (
    <Menu
      trigger={
        <>
          {/* The button's label names the profile, so the avatar is decorative. */}
          <Avatar
            name={current.name}
            src={current.avatarSrc}
            colour={current.avatarColour}
            size="sm"
            decorative
          />
          {!compact && current.name}
        </>
      }
      label={`Switch profile, current: ${current.name}`}
      linkComponent={linkComponent}
    >
      <Menu.RadioGroup label="Switch to" value={current.id} onChange={onSwitch}>
        {profiles.map((profile) => (
          <Menu.Radio key={profile.id} value={profile.id}>
            {profile.name}
          </Menu.Radio>
        ))}
      </Menu.RadioGroup>
      {hasExtras && <Menu.Separator />}
      {settingsHref !== undefined && (
        <Menu.Link href={settingsHref} icon={Settings}>
          Profile settings
        </Menu.Link>
      )}
      {onAdd !== undefined && (
        <Menu.Item icon={Plus} onSelect={onAdd}>
          Add profile
        </Menu.Item>
      )}
    </Menu>
  );
}

export { ProfileSwitcher };
