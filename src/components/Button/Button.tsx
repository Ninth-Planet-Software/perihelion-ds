import type { LucideIcon } from 'lucide-react';
import styles from './Button.module.css';
import { useClassNames } from '@util/useClassNames';
import { Icon } from '@components/Icon/Icon';
import { Tooltip } from '@components/Tooltip/Tooltip';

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
  /** Points at text that describes the button, such as a Tooltip. */
  'aria-describedby'?: string;
}

function Primary({
  onClick,
  children,
  className = '',
  disabled = false,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
}: ButtonProps) {
  const btnClass = useClassNames(styles.primary, {
    [className]: className !== '',
  });
  return (
    <Button
      onClick={onClick}
      className={btnClass}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
    >
      {children}
    </Button>
  );
}

function Button({
  onClick,
  children,
  className = '',
  disabled = false,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
}: ButtonProps) {
  const btnClass = useClassNames(styles.buttonBase, {
    [className]: className !== '',
  });
  return (
    <button
      type="button"
      className={btnClass}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
    >
      {children}
    </button>
  );
}

interface IconButtonProps extends Omit<
  ButtonProps,
  'children' | 'aria-label' | 'aria-describedby'
> {
  /** A Lucide icon component, e.g. `Trash` from lucide-react. */
  icon: LucideIcon;
  /**
   * Required: the button's name for screen readers. It also shows as a
   * tooltip on hover and keyboard focus, since the button has no visible text.
   */
  label: string;
  /** Use the primary style. */
  primary?: boolean;
}

/** A square button showing only an icon. Its label names it, and shows as a tooltip. */
function IconButton({
  icon,
  label,
  onClick,
  className = '',
  disabled = false,
  primary = false,
}: IconButtonProps) {
  const iconButtonClass = useClassNames(styles.iconButton, {
    [className]: className !== '',
  });
  const ButtonStyle = primary ? Primary : Button;
  return (
    // The tooltip repeats the label, so screen readers hear the name only once.
    <Tooltip content={label} kind="label">
      <ButtonStyle
        onClick={onClick}
        className={iconButtonClass}
        disabled={disabled}
        aria-label={label}
      >
        <Icon icon={icon} />
      </ButtonStyle>
    </Tooltip>
  );
}

Button.Primary = Primary;
Button.Icon = IconButton;

export { Button };
