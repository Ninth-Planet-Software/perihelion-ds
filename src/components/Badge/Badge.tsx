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

/** Colours with no meaning, to tell categories apart, e.g. post topics. */
export type BadgeCategory =
  | 'blue'
  | 'green'
  | 'yellow'
  | 'amber'
  | 'coral'
  | 'indigo';

interface BadgeBaseProps {
  /** The badge text. It carries the meaning, so colour is never the only cue. */
  children: React.ReactNode;
  /** An optional icon before the text. It's decorative: the text says what it means. */
  icon?: LucideIcon;
  className?: string;
}

interface BadgeToneProps extends BadgeBaseProps {
  /** Colour by meaning: neutral (default), accent, success, warning, danger or info. */
  tone?: BadgeTone;
  category?: never;
}

interface BadgeCategoryProps extends BadgeBaseProps {
  /**
   * Colour by category instead of meaning, e.g. one colour per post topic.
   * Use either tone or category, not both.
   */
  category: BadgeCategory;
  tone?: never;
}

type BadgeProps = BadgeToneProps | BadgeCategoryProps;

const toneClassNames: Record<BadgeTone, string> = {
  neutral: styles.badgeNeutral,
  accent: styles.badgeAccent,
  success: styles.badgeSuccess,
  warning: styles.badgeWarning,
  danger: styles.badgeDanger,
  info: styles.badgeInfo,
};

const categoryClassNames: Record<BadgeCategory, string> = {
  blue: styles.badgeCategoryBlue,
  green: styles.badgeCategoryGreen,
  yellow: styles.badgeCategoryYellow,
  amber: styles.badgeCategoryAmber,
  coral: styles.badgeCategoryCoral,
  indigo: styles.badgeCategoryIndigo,
};

function Badge({
  children,
  tone = 'neutral',
  category,
  icon,
  className = '',
}: BadgeProps) {
  const colourClass = category
    ? categoryClassNames[category]
    : toneClassNames[tone];
  const badgeClass = useClassNames(styles.badge, colourClass, {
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
