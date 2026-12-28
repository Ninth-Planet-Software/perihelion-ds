import { Monitor, Moon, Sun } from 'lucide-react';
import clsx from 'clsx';
import styles from './ThemeToggle.module.css';
import {
  ChoiceGroup,
  type ChoiceOption,
} from '@components/ChoiceGroup/ChoiceGroup';
import { Icon } from '@components/Icon/Icon';
import { Menu } from '@components/Menu/Menu';
import {
  isThemeChoice,
  THEME_STORAGE_KEY,
  type ThemeChoice,
} from '@util/theme';
import { useMediaQuery } from '@util/useMediaQuery';
import { usePageThemeChoice } from './useThemeChoice';

interface ThemeToggleProps {
  /** Names the group for screen readers. */
  label?: string;
  /** Where the choice is saved in localStorage. Pass the same key to themeScript(). */
  storageKey?: string;
  /**
   * Offer System, which follows the OS setting. Default true. Without it,
   * a visitor who hasn't chosen sees their OS's theme selected.
   */
  includeSystem?: boolean;
  /**
   * buttons (default): a row of icon buttons, all visible. menu: one button
   * showing the current theme, which opens a Menu (a bottom Sheet on phones).
   */
  display?: 'buttons' | 'menu';
}

const themeIcons = { light: Sun, dark: Moon, system: Monitor };
const themeLabels: Record<ThemeChoice, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

/**
 * Light, dark, or follow the OS. As buttons, a radio group, so arrow keys
 * move between the options and screen readers announce which one is
 * selected; as a menu, a menu button with a radio group inside.
 *
 * Server rendering can't know the visitor's choice, so the server's HTML,
 * and the first browser render that hydrates it, mark nothing as chosen.
 * Until React renders again with the real choice, CSS shows the option that
 * matches <html data-theme> (which themeScript sets before paint) as
 * selected, so nothing flickers.
 */
function ThemeToggle({
  label = 'Theme',
  storageKey = THEME_STORAGE_KEY,
  includeSystem = true,
  display = 'buttons',
}: ThemeToggleProps) {
  const [themeChoice, chooseTheme] = usePageThemeChoice(storageKey);
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const choices: ThemeChoice[] = includeSystem
    ? ['light', 'dark', 'system']
    : ['light', 'dark'];
  // Without System, show the theme the OS gives when nothing is saved.
  // Null until the choice is known: see above.
  const shownChoice: ThemeChoice | null =
    themeChoice === 'system' && !includeSystem
      ? prefersDark
        ? 'dark'
        : 'light'
      : themeChoice;

  const handleChoice = (value: string) => {
    if (isThemeChoice(value)) chooseTheme(value);
  };

  if (display === 'menu') {
    return (
      <Menu
        trigger={
          shownChoice ? (
            <Icon icon={themeIcons[shownChoice]} />
          ) : (
            // Every icon; CSS shows the one for the page's theme.
            <span className={styles.themeIconPending}>
              {choices.map((choice) => (
                <span key={choice} data-theme-icon={choice}>
                  <Icon icon={themeIcons[choice]} />
                </span>
              ))}
            </span>
          )
        }
        label={shownChoice ? `${label}: ${themeLabels[shownChoice]}` : label}
      >
        <Menu.RadioGroup
          label={label}
          value={shownChoice ?? ''}
          onChange={handleChoice}
        >
          {choices.map((choice) => (
            <Menu.Radio key={choice} value={choice} icon={themeIcons[choice]}>
              {themeLabels[choice]}
            </Menu.Radio>
          ))}
        </Menu.RadioGroup>
      </Menu>
    );
  }

  const options: ChoiceOption[] = choices.map((choice) => ({
    value: choice,
    label: themeLabels[choice],
    visual: <Icon icon={themeIcons[choice]} />,
  }));

  return (
    <ChoiceGroup
      label={label}
      type="radio"
      options={options}
      selected={shownChoice ? [shownChoice] : []}
      onToggle={handleChoice}
      labelHidden
      className={clsx(styles.themeToggle, {
        [styles.themeTogglePending]: !shownChoice,
      })}
    />
  );
}

export { ThemeToggle };
