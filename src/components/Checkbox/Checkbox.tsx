import { Check } from 'lucide-react';
import clsx from 'clsx';
import styles from './Checkbox.module.css';
import { Icon } from '@components/Icon/Icon';

interface CheckboxProps {
  /** The visible label. The box and label are one click target. */
  label: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Disabled checkboxes can't be changed or focused. */
  disabled?: boolean;
  /** For form submission: the field name. */
  name?: string;
  /** For form submission: the value sent when checked. Defaults to "on". */
  value?: string;
  className?: string;
}

/**
 * A native checkbox, styled, inside its label. The real input keeps keyboard
 * use, form submission and screen reader announcements.
 */
function Checkbox({
  label,
  checked,
  onChange,
  disabled = false,
  name,
  value,
  className,
}: CheckboxProps) {
  return (
    <label
      className={clsx(
        styles.checkbox,
        { [styles.checkboxDisabled]: disabled },
        className
      )}
    >
      <span className={styles.checkboxBox}>
        <input
          type="checkbox"
          className={styles.checkboxInput}
          checked={checked}
          onChange={(event) => onChange(event.currentTarget.checked)}
          disabled={disabled}
          name={name}
          value={value}
        />
        <Icon icon={Check} size="sm" className={styles.checkboxTick} />
      </span>
      <span>{label}</span>
    </label>
  );
}

export { Checkbox };
