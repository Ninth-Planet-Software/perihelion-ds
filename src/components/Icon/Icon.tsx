import type { LucideIcon } from 'lucide-react';
import styles from './Icon.module.css';
import { useClassNames } from '@util/useClassNames';

export type IconSize = 'sm' | 'md' | 'lg' | 'xl';

interface IconProps {
  /** A Lucide icon component, e.g. `Trash` from lucide-react. */
  icon: LucideIcon;
  /** One of the --icon-size tokens: sm 16px, md 24px, lg 32px, xl 48px. */
  size?: IconSize;
  /**
   * Names the icon for screen readers. Leave it out when the icon is
   * decorative or sits next to text that already says the same thing.
   */
  label?: string;
  className?: string;
}

const sizeClassNames: Record<IconSize, string> = {
  sm: styles.iconSm,
  md: styles.iconMd,
  lg: styles.iconLg,
  xl: styles.iconXl,
};

function Icon({
  icon: IconGraphic,
  size = 'md',
  label,
  className = '',
}: IconProps) {
  const iconClass = useClassNames(styles.icon, sizeClassNames[size], {
    [className]: className !== '',
  });

  if (label) {
    return <IconGraphic className={iconClass} role="img" aria-label={label} />;
  }
  return <IconGraphic className={iconClass} aria-hidden="true" />;
}

export { Icon };
