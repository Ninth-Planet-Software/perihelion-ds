import { Monitor, Moon, Sun } from 'lucide-react';
import styles from './ThemeToggle.module.css';
import {
  ChoiceGroup,
  type ChoiceOption,
} from '@components/ChoiceGroup/ChoiceGroup';
import { Icon } from '@components/Icon/Icon';
import { isThemeChoice, THEME_STORAGE_KEY } from '@util/theme';
import { useThemeChoice } from './useThemeChoice';

interface ThemeToggleProps {
  /** Names the group for screen readers. */
  label?: string;
  /** Where the choice is saved in localStorage. Pass the same key to themeScript(). */
  storageKey?: string;
}

const themeOptions: ChoiceOption[] = [
  { value: 'light', label: 'Light', visual: <Icon icon={Sun} /> },
  { value: 'dark', label: 'Dark', visual: <Icon icon={Moon} /> },
  { value: 'system', label: 'System', visual: <Icon icon={Monitor} /> },
];

/**
 * Light, dark, or follow the OS. A radio group, so arrow keys move between
 * the options and screen readers announce which one is selected.
 */
function ThemeToggle({
  label = 'Theme',
  storageKey = THEME_STORAGE_KEY,
}: ThemeToggleProps) {
  const [themeChoice, chooseTheme] = useThemeChoice(storageKey);

  return (
    <ChoiceGroup
      label={label}
      type="radio"
      options={themeOptions}
      selected={[themeChoice]}
      onToggle={(value) => {
        if (isThemeChoice(value)) chooseTheme(value);
      }}
      labelHidden
      className={styles.themeToggle}
    />
  );
}

export { ThemeToggle };
