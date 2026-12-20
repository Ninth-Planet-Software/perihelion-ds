import styles from './Button.module.css';
import { useClassNames } from '@util/useClassNames';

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

Button.Primary = Primary;

export { Button };
