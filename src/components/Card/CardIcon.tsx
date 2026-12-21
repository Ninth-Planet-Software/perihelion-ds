import styles from './CardIcon.module.css';
import { useClassNames } from '@util/useClassNames';

interface CardIconProps {
  children: React.ReactNode;
  size?: 'base' | 'small' | 'medium' | 'large';
  /** Accessible name. Leave out for decorative icons, which are hidden from screen readers. */
  label?: string;
}

function CardIcon({ children, size = 'base', label }: CardIconProps) {
  const iconClass = useClassNames(styles.cardIcon, styles[size]);
  const accessibilityProps = label
    ? { role: 'img', 'aria-label': label }
    : { 'aria-hidden': true };
  return (
    <div className={iconClass} {...accessibilityProps}>
      {children}
    </div>
  );
}

export { CardIcon };
