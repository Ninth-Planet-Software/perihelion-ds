import { useState } from 'react';
import clsx from 'clsx';
import styles from './Avatar.module.css';
import type { BadgeCategory } from '@components/Badge/Badge';
import { initialsOf } from '@util/initialsOf';

export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarColour = BadgeCategory;

interface AvatarProps {
  /** The person's or profile's name. Gives the initials, and the text alternative. */
  name: string;
  /** A photo. If it's missing or fails to load, the initials show instead. */
  src?: string;
  /** sm 32px, md (default) 44px or lg 48px, matching the control heights. */
  size?: AvatarSize;
  /** One of the category colours. Defaults to one picked from the name, so it stays the same. */
  colour?: AvatarColour;
  /**
   * Hide it from screen readers when the name is already written beside it,
   * as in a profile menu. Otherwise it's an image named by `name`.
   */
  decorative?: boolean;
  className?: string;
}

const colours: AvatarColour[] = [
  'blue',
  'green',
  'yellow',
  'amber',
  'coral',
  'indigo',
];

const colourClassNames: Record<AvatarColour, string> = {
  blue: styles.avatarBlue,
  green: styles.avatarGreen,
  yellow: styles.avatarYellow,
  amber: styles.avatarAmber,
  coral: styles.avatarCoral,
  indigo: styles.avatarIndigo,
};

const sizeClassNames: Record<AvatarSize, string> = {
  sm: styles.avatarSm,
  md: styles.avatarMd,
  lg: styles.avatarLg,
};

/** The same name always gets the same colour. */
function colourFor(name: string): AvatarColour {
  let total = 0;
  for (const character of name) {
    total += character.codePointAt(0) ?? 0;
  }
  return colours[total % colours.length];
}

/** A round picture of a person or profile: their photo, or their initials. */
function Avatar({
  name,
  src,
  size = 'md',
  colour,
  decorative = false,
  className,
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const showImage = src !== undefined && src !== failedSrc;
  const avatarClass = clsx(
    styles.avatar,
    sizeClassNames[size],
    colourClassNames[colour ?? colourFor(name)],
    className
  );

  if (showImage) {
    return (
      <img
        src={src}
        alt={decorative ? '' : name}
        className={avatarClass}
        onError={() => setFailedSrc(src)}
      />
    );
  }

  return (
    <span
      className={avatarClass}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative ? true : undefined}
    >
      {initialsOf(name)}
    </span>
  );
}

export { Avatar };
