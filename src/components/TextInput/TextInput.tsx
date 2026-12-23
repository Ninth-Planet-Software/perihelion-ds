import fieldStyles from '@components/Field/Field.module.css';
import { Field, type FieldProps } from '@components/Field/Field';

interface TextInputProps
  extends
    Omit<FieldProps, 'children'>,
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      'onChange' | 'value' | 'type' | 'id' | 'className' | 'required'
    > {
  value?: string;
  /** Called with the new text on every change. */
  onChange?: (
    value: string,
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  /** Kinds of text input. Use autoComplete and inputMode for the rest. */
  type?: 'text' | 'email' | 'url' | 'tel' | 'password' | 'search';
  ref?: React.Ref<HTMLInputElement>;
}

/** A one-line text input with a label, and optional hint and error. */
function TextInput({
  label,
  hint,
  error,
  required,
  labelHidden,
  className,
  onChange,
  type = 'text',
  ...inputProps
}: TextInputProps) {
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
        <input
          {...inputProps}
          {...controlProps}
          type={type}
          className={fieldStyles.fieldControl}
          onChange={(event) => onChange?.(event.currentTarget.value, event)}
        />
      )}
    </Field>
  );
}

export { TextInput };
