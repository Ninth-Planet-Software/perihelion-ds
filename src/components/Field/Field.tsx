import { useId } from 'react';
import { CircleAlert } from 'lucide-react';
import clsx from 'clsx';
import styles from './Field.module.css';
import { Icon } from '@components/Icon/Icon';

/** The attributes Field passes to its control, to tie it to the label, hint and error. */
export interface FieldControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  required?: boolean;
}

export interface FieldProps {
  /** The visible label. Every control needs one. */
  label: React.ReactNode;
  /** Help shown under the label, such as the format expected. */
  hint?: React.ReactNode;
  /** What's wrong with the value. Marks the control invalid. */
  error?: React.ReactNode;
  /** Marks the control required, and adds "(required)" to the label. */
  required?: boolean;
  /** Hide the label visually; screen readers still read it. Only when the context makes it obvious, as in a search bar. */
  labelHidden?: boolean;
  className?: string;
  /** Renders the control, given the id and aria attributes to put on it. */
  children: (controlProps: FieldControlProps) => React.ReactNode;
}

/**
 * A label, optional hint and error, and the control they describe. The
 * control is rendered by children, so any input can use it.
 */
function Field({
  label,
  hint,
  error,
  required = false,
  labelHidden = false,
  className,
  children,
}: FieldProps) {
  const id = useId();
  const controlId = `${id}-control`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = clsx({ [hintId]: hint, [errorId]: error }) || undefined;

  return (
    <div className={clsx(styles.field, className)}>
      <label
        htmlFor={controlId}
        className={clsx({ 'visually-hidden': labelHidden })}
      >
        {label}
        {required && (
          <>
            {' '}
            <span className={styles.fieldRequired}>(required)</span>
          </>
        )}
      </label>
      {hint && (
        <p id={hintId} className={styles.fieldHint}>
          {hint}
        </p>
      )}
      {children({
        id: controlId,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        required: required || undefined,
      })}
      {error && (
        <p id={errorId} className={styles.fieldError}>
          <Icon icon={CircleAlert} size="sm" />
          {error}
        </p>
      )}
    </div>
  );
}

export { Field };
