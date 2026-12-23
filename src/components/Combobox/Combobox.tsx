import { Plus } from 'lucide-react';
import clsx from 'clsx';
import fieldStyles from '@components/Field/Field.module.css';
import styles from './Combobox.module.css';
import { Field, type FieldProps } from '@components/Field/Field';
import { Icon } from '@components/Icon/Icon';
import { useCombobox } from './useCombobox';

export interface ComboboxOption {
  value: string;
  label: string;
  /** A second line of detail, such as a company's industry. */
  description?: string;
}

interface ComboboxProps extends Omit<FieldProps, 'children'> {
  /** The text in the input. */
  value: string;
  /** Called with the text as it's typed. */
  onChange: (text: string) => void;
  /** The suggestions. The ones containing the typed text are shown. */
  options: ComboboxOption[];
  /** Called with the suggestion chosen. Set the text from it, e.g. to option.label. */
  onSelect: (option: ComboboxOption) => void;
  /**
   * Offers "Add “text”" when the text matches no suggestion exactly, and
   * calls this with the text when it's chosen.
   */
  onCreate?: (text: string) => void;
  /** Names the list of suggestions for screen readers. Default "Suggestions". */
  listLabel?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

/** Shows the options whose label contains the text, ignoring case. */
function matching(options: ComboboxOption[], text: string) {
  const query = text.trim().toLowerCase();
  if (query === '') {
    return options;
  }
  return options.filter((option) => option.label.toLowerCase().includes(query));
}

/**
 * A text input that suggests options as you type, from a list. People can
 * pick one with the arrow keys and Enter, or the pointer, or keep typing.
 */
function Combobox({
  label,
  hint,
  error,
  required,
  labelHidden,
  className,
  value,
  onChange,
  options,
  onSelect,
  onCreate,
  listLabel = 'Suggestions',
  placeholder,
  name,
  disabled,
  ref,
}: ComboboxProps) {
  const shown = matching(options, value);
  const trimmed = value.trim();
  const hasExactMatch = options.some(
    (option) => option.label.toLowerCase() === trimmed.toLowerCase()
  );
  const offersCreate =
    onCreate !== undefined && trimmed !== '' && !hasExactMatch;
  const itemCount = shown.length + (offersCreate ? 1 : 0);

  const choose = (index: number) => {
    if (index < shown.length) {
      onSelect(shown[index]);
    } else if (offersCreate) {
      onCreate?.(trimmed);
    }
  };

  const {
    listId,
    optionId,
    isShowing,
    activeIndex,
    setActiveIndex,
    openFresh,
    close,
    handleKeyDown,
  } = useCombobox({ itemCount, onChoose: choose });

  const itemProps = (index: number) => ({
    id: optionId(index),
    role: 'option',
    'aria-selected': index === activeIndex,
    className: styles.comboboxOption,
    // mousedown, not click, so the input keeps focus.
    onMouseDown: (event: React.MouseEvent) => {
      event.preventDefault();
      choose(index);
      close();
    },
    onMouseMove: () => setActiveIndex(index),
  });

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
        <div className={styles.combobox}>
          <input
            {...controlProps}
            ref={ref}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={isShowing}
            aria-controls={listId}
            aria-activedescendant={
              isShowing && activeIndex >= 0 ? optionId(activeIndex) : undefined
            }
            className={fieldStyles.fieldControl}
            value={value}
            placeholder={placeholder}
            name={name}
            disabled={disabled}
            onChange={(event) => {
              onChange(event.currentTarget.value);
              openFresh();
            }}
            onKeyDown={handleKeyDown}
            onBlur={close}
          />
          <ul
            id={listId}
            role="listbox"
            aria-label={listLabel}
            className={styles.comboboxList}
            hidden={!isShowing}
          >
            {shown.map((option, index) => (
              <li key={option.value} {...itemProps(index)}>
                <span>{option.label}</span>
                {option.description && (
                  <span className={styles.comboboxDescription}>
                    {option.description}
                  </span>
                )}
              </li>
            ))}
            {offersCreate && (
              <li
                {...itemProps(shown.length)}
                className={clsx(styles.comboboxOption, styles.comboboxCreate)}
              >
                <Icon icon={Plus} size="sm" />
                Add “{trimmed}”
              </li>
            )}
          </ul>
          {/* Says how many suggestions there are as they change. */}
          <span className="visually-hidden" aria-live="polite">
            {isShowing
              ? `${itemCount} ${itemCount === 1 ? 'suggestion' : 'suggestions'}`
              : ''}
          </span>
        </div>
      )}
    </Field>
  );
}

export { Combobox };
