import styles from './Button.module.css';
import { useClassNames } from '@util/useClassNames';

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  /** Disabled buttons can't be clicked or focused. */
  disabled?: boolean;
}

function Primary({ onClick, children, className = '', disabled = false }: ButtonProps) {
  const btnClass = useClassNames(styles.primary, {
    [className]: className !== '',
  });
  return (
    <Button onClick={onClick} className={btnClass} disabled={disabled}>
      {children}
    </Button>
  );
}

function Button({ onClick, children, className = '', disabled = false }: ButtonProps) {
  const btnClass = useClassNames(styles.buttonBase, {
    [className]: className !== '',
  });
  return (
    <button type="button" className={btnClass} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

Button.Primary = Primary;

export { Button };
