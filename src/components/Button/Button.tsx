import styles from './Button.module.css';
import { useClassNames } from '@util/useClassNames';

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}

function Primary({ onClick, children, className = '' }: ButtonProps) {
  const btnClass = useClassNames(styles.primary, {
    [className]: className !== '',
  });
  return (
    <Button onClick={onClick} className={btnClass}>
      {children}
    </Button>
  );
}

function Button({ onClick, children, className = '' }: ButtonProps) {
  const btnClass = useClassNames(styles.buttonBase, {
    [className]: className !== '',
  });
  return (
    <button className={btnClass} onClick={onClick}>
      {children}
    </button>
  );
}

Button.Primary = Primary;

export { Button };
