import type { LucideIcon } from 'lucide-react';
import styles from './Button.module.css';
import { useClassNames } from '@util/useClassNames';
import { Icon } from '@components/Icon/Icon';

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  /** Disabled buttons can't be clicked or focused. */
  disabled?: boolean;
  /**
   * Names the button for screen readers. Needed when the button has no
   * visible text, such as an icon-only button.
   */
  'aria-label'?: string;
}

function Primary({ onClick, children, className = '', disabled = false, 'aria-label': ariaLabel }: ButtonProps) {
  const btnClass = useClassNames(styles.primary, {
    [className]: className !== '',
  });
  return (
    <Button onClick={onClick} className={btnClass} disabled={disabled} aria-label={ariaLabel}>
      {children}
    </Button>
  );
}

function Button({ onClick, children, className = '', disabled = false, 'aria-label': ariaLabel }: ButtonProps) {
  const btnClass = useClassNames(styles.buttonBase, {
    [className]: className !== '',
  });
  return (
    <button type="button" className={btnClass} onClick={onClick} disabled={disabled} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

interface IconButtonProps extends Omit<ButtonProps, 'children' | 'aria-label'> {
  /** A Lucide icon component, e.g. `Trash` from lucide-react. */
  icon: LucideIcon;
  /** Required: the button has no visible text, so this is its only name. */
  label: string;
  /** Use the primary style. */
  primary?: boolean;
}

/** A square button showing only an icon. The label names it for screen readers. */
function IconButton({ icon, label, onClick, className = '', disabled = false, primary = false }: IconButtonProps) {
  const iconButtonClass = useClassNames(styles.iconButton, {
    [className]: className !== '',
  });
  const ButtonStyle = primary ? Primary : Button;
  return (
    <ButtonStyle onClick={onClick} className={iconButtonClass} disabled={disabled} aria-label={label}>
      <Icon icon={icon} />
    </ButtonStyle>
  );
}

Button.Primary = Primary;
Button.Icon = IconButton;

export { Button };
