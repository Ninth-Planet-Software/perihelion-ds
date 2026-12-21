import { Check } from 'lucide-react';
import styles from './FilterChips.module.css';
import {
  ChoiceGroup,
  type ChoiceOption,
} from '@components/ChoiceGroup/ChoiceGroup';
import { Icon } from '@components/Icon/Icon';

export interface FilterChipOption {
  value: string;
  label: string;
  /** How many items this filter shows, e.g. posts in a category. */
  count?: number;
}

interface FilterChipsBaseProps {
  /** Names the group, e.g. "Filter posts". */
  label: string;
  /** Show the label before the chips; otherwise only screen readers get it. */
  showLabel?: boolean;
  options: FilterChipOption[];
}

interface SingleFilterChipsProps extends FilterChipsBaseProps {
  /** One filter at a time: a radio group, arrow keys move between chips. */
  multiple?: false;
  value: string;
  onChange: (value: string) => void;
}

interface MultipleFilterChipsProps extends FilterChipsBaseProps {
  /** Any number of filters: checkboxes, Tab moves between chips. */
  multiple: true;
  value: string[];
  onChange: (value: string[]) => void;
}

type FilterChipsProps = SingleFilterChipsProps | MultipleFilterChipsProps;

/**
 * A row of chips that filter a list. The app filters the list and owns the
 * selected value; announcing the new result count is up to the page.
 */
function FilterChips(props: FilterChipsProps) {
  const { label, showLabel = false, options } = props;
  const selected = props.multiple ? props.value : [props.value];

  const choiceOptions: ChoiceOption[] = options.map((option) => ({
    value: option.value,
    label: option.label,
    // A tick on selected checkbox chips, so selection isn't shown by colour
    // alone. Every chip has one, hidden until selected, so chips keep their width.
    visual: props.multiple ? (
      <Icon icon={Check} size="sm" className={styles.filterChipTick} />
    ) : undefined,
    detail:
      option.count === undefined ? undefined : (
        <span className={styles.filterChipCount}>{option.count}</span>
      ),
  }));

  function toggleFilter(value: string, checked: boolean) {
    if (!props.multiple) {
      props.onChange(value);
    } else if (checked) {
      props.onChange([...props.value, value]);
    } else {
      props.onChange(
        props.value.filter((selectedValue) => selectedValue !== value)
      );
    }
  }

  return (
    <ChoiceGroup
      label={label}
      showLabel={showLabel}
      type={props.multiple ? 'checkbox' : 'radio'}
      options={choiceOptions}
      selected={selected}
      onToggle={toggleFilter}
    />
  );
}

export { FilterChips };
