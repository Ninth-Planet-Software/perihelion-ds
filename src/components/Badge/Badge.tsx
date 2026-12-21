import type { LucideIcon } from 'lucide-react';
import styles from './Badge.module.css';
import { useClassNames } from '@util/useClassNames';
import { Icon } from '@components/Icon/Icon';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

interface BadgeProps {
  /** The badge text. It carries the meaning, so colour is never the only cue. */
  children: React.ReactNode;
  /** Colour by meaning: neutral (default), accent, success, warning, danger or info. */
  tone?: BadgeTone;
  /** An optional icon before the text. It's decorative: the text says what it means. */
  icon?: LucideIcon;
  className?: string;
}

const toneClassNames: Record<BadgeTone, string> = {
  neutral: styles.badgeNeutral,
  accent: styles.badgeAccent,
  success: styles.badgeSuccess,
  warning: styles.badgeWarning,
  danger: styles.badgeDanger,
  info: styles.badgeInfo,
};

function Badge({
  children,
  tone = 'neutral',
  icon,
  className = '',
}: BadgeProps) {
  const badgeClass = useClassNames(styles.badge, toneClassNames[tone], {
    [className]: className !== '',
  });
  return (
    <span className={badgeClass}>
      {icon && <Icon icon={icon} size="sm" />}
      {children}
    </span>
  );
}

export { Badge };
