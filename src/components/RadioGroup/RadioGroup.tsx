import { useId } from 'react';
import { CircleAlert } from 'lucide-react';
import clsx from 'clsx';
import fieldStyles from '@components/Field/Field.module.css';
import styles from './RadioGroup.module.css';
import { Icon } from '@components/Icon/Icon';

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  /** A line of help under this option's label. */
  hint?: React.ReactNode;
  disabled?: boolean;
}

interface RadioGroupProps {
  /** The question, shown as the group's legend. */
  label: React.ReactNode;
  options: RadioOption[];
  /** The chosen option's value. Empty or missing: none chosen yet. */
  value?: string;
  onChange: (value: string) => void;
  /** Help under the legend. */
  hint?: React.ReactNode;
  /** What's wrong, such as nothing chosen. Marks the group invalid. */
  error?: React.ReactNode;
  /** Adds "(required)" to the legend; forms won't submit until one is chosen. */
  required?: boolean;
  /** Disables every option. */
  disabled?: boolean;
  /** Side by side instead of stacked. Use for two or three short options. */
  orientation?: 'vertical' | 'horizontal';
  /** For form submission. Defaults to a unique name. */
  name?: string;
  className?: string;
}

/**
 * Native radio buttons in a fieldset. Tab reaches the chosen one (or the
 * first), and arrow keys move between them, as browsers do for radios.
 */
function RadioGroup({
  label,
  options,
  value,
  onChange,
  hint,
  error,
  required = false,
  disabled = false,
  orientation = 'vertical',
  name,
  className,
}: RadioGroupProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = clsx({ [hintId]: hint, [errorId]: error }) || undefined;
  const groupName = name ?? `${id}-name`;

  return (
    <fieldset
      className={clsx(styles.radioGroup, className)}
      role="radiogroup"
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      aria-required={required || undefined}
      disabled={disabled}
    >
      <legend className={styles.radioGroupLegend}>
        {label}
        {required && (
          <>
            {' '}
            <span className={fieldStyles.fieldRequired}>(required)</span>
          </>
        )}
      </legend>
      {hint && (
        <p id={hintId} className={fieldStyles.fieldHint}>
          {hint}
        </p>
      )}
      <div
        className={clsx(styles.radioGroupOptions, {
          [styles.radioGroupHorizontal]: orientation === 'horizontal',
        })}
      >
        {options.map((option) => {
          const optionHintId = `${id}-${option.value}-hint`;
          return (
            <div key={option.value} className={styles.radioOption}>
              <label
                className={clsx(styles.radio, {
                  [styles.radioDisabled]: disabled || option.disabled,
                })}
              >
                <span className={styles.radioCircle}>
                  <input
                    type="radio"
                    className={styles.radioInput}
                    name={groupName}
                    value={option.value}
                    checked={value === option.value}
                    onChange={() => onChange(option.value)}
                    disabled={option.disabled}
                    required={required}
                    aria-describedby={option.hint ? optionHintId : undefined}
                  />
                </span>
                {option.label}
              </label>
              {/* Outside the label, so it describes the radio rather than naming it. */}
              {option.hint && (
                <p
                  id={optionHintId}
                  className={clsx(fieldStyles.fieldHint, styles.radioHint)}
                >
                  {option.hint}
                </p>
              )}
            </div>
          );
        })}
      </div>
      {error && (
        <p id={errorId} className={fieldStyles.fieldError}>
          <Icon icon={CircleAlert} size="sm" />
          {error}
        </p>
      )}
    </fieldset>
  );
}

export { RadioGroup };
