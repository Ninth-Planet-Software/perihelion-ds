import clsx from 'clsx';
import fieldStyles from '@components/Field/Field.module.css';
import styles from './Textarea.module.css';
import { Field, type FieldProps } from '@components/Field/Field';

interface TextareaProps
  extends
    Omit<FieldProps, 'children'>,
    Omit<
      React.TextareaHTMLAttributes<HTMLTextAreaElement>,
      'onChange' | 'value' | 'id' | 'className' | 'required'
    > {
  value?: string;
  /** Called with the new text on every change. */
  onChange?: (
    value: string,
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => void;
  /** Visible lines before it scrolls. Default 4. It can be resized taller. */
  rows?: number;
  ref?: React.Ref<HTMLTextAreaElement>;
}

/** A multi-line text input with a label, and optional hint and error. */
function Textarea({
  label,
  hint,
  error,
  required,
  labelHidden,
  className,
  onChange,
  rows = 4,
  ...textareaProps
}: TextareaProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      labelHidden={labelHidden}
      className={className}
    >
      {(controlProps) => (
        <textarea
          {...textareaProps}
          {...controlProps}
          rows={rows}
          className={clsx(fieldStyles.fieldControl, styles.textarea)}
          onChange={(event) => onChange?.(event.currentTarget.value, event)}
        />
      )}
    </Field>
  );
}

export { Textarea };
