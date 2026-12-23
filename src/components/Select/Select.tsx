import { ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import fieldStyles from '@components/Field/Field.module.css';
import styles from './Select.module.css';
import { Field, type FieldProps } from '@components/Field/Field';
import { Icon } from '@components/Icon/Icon';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps
  extends
    Omit<FieldProps, 'children'>,
    Omit<
      React.SelectHTMLAttributes<HTMLSelectElement>,
      'onChange' | 'value' | 'id' | 'className' | 'required' | 'multiple'
    > {
  options: SelectOption[];
  value?: string;
  /** Called with the chosen option's value. */
  onChange?: (
    value: string,
    event: React.ChangeEvent<HTMLSelectElement>
  ) => void;
  /**
   * A first, empty option such as "Choose a country". With required, the
   * form won't submit until something else is chosen.
   */
  placeholder?: string;
  ref?: React.Ref<HTMLSelectElement>;
}

/**
 * A native select, styled to match the text inputs. The browser's own list
 * keeps keyboard use, typeahead and the phone pickers.
 */
function Select({
  label,
  hint,
  error,
  required,
  labelHidden,
  className,
  options,
  onChange,
  placeholder,
  ...selectProps
}: SelectProps) {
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
        <span className={styles.select}>
          <select
            {...selectProps}
            {...controlProps}
            className={clsx(fieldStyles.fieldControl, styles.selectControl)}
            onChange={(event) => onChange?.(event.currentTarget.value, event)}
          >
            {placeholder !== undefined && (
              <option value="">{placeholder}</option>
            )}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
          <Icon icon={ChevronDown} size="sm" className={styles.selectChevron} />
        </span>
      )}
    </Field>
  );
}

export { Select };
