import { Fragment, useId } from 'react';
import clsx from 'clsx';
import styles from './ChoiceGroup.module.css';
import { Tooltip } from '@components/Tooltip/Tooltip';

export interface ChoiceOption {
  value: string;
  /** The option's name for screen readers. Visible unless labelHidden is set. */
  label: string;
  /** Shown before the label, or instead of it with labelHidden, e.g. an icon. */
  visual?: React.ReactNode;
  /** Shown after the label, e.g. a count. */
  detail?: React.ReactNode;
}

interface ChoiceGroupProps {
  /** Names the group: the fieldset's legend. */
  label: string;
  /** Show the legend; otherwise only screen readers get it. */
  showLabel?: boolean;
  /** radio: one selected, arrow keys move between them. checkbox: any number. */
  type: 'radio' | 'checkbox';
  options: ChoiceOption[];
  /** The selected values. */
  selected: string[];
  onToggle: (value: string, checked: boolean) => void;
  /** Hide each label, showing it as a tooltip instead, for icon-only options. */
  labelHidden?: boolean;
  className?: string;
}

/**
 * Shared by ThemeToggle and FilterChips: a fieldset of real radio buttons or
 * checkboxes, each hidden inside a styled label. Native inputs give keyboard
 * use and screen reader announcements for free.
 */
function ChoiceGroup({
  label,
  showLabel = false,
  type,
  options,
  selected,
  onToggle,
  labelHidden = false,
  className,
}: ChoiceGroupProps) {
  const groupName = useId();

  return (
    <fieldset className={clsx(styles.choiceGroup, className)}>
      <legend
        className={showLabel ? styles.choiceGroupLegend : 'visually-hidden'}
      >
        {label}
      </legend>
      {options.map((option) => {
        const choice = (
          <label className={styles.choiceOption}>
            <input
              type={type}
              name={groupName}
              value={option.value}
              checked={selected.includes(option.value)}
              onChange={(event) =>
                onToggle(option.value, event.currentTarget.checked)
              }
              className={styles.choiceOptionInput}
            />
            {option.visual}
            <span className={labelHidden ? 'visually-hidden' : undefined}>
              {option.label}
            </span>
            {option.detail}
          </label>
        );
        // The tooltip repeats the hidden label, so screen readers skip it.
        return labelHidden ? (
          <Tooltip key={option.value} content={option.label} kind="label">
            {choice}
          </Tooltip>
        ) : (
          <Fragment key={option.value}>{choice}</Fragment>
        );
      })}
    </fieldset>
  );
}

export { ChoiceGroup };
