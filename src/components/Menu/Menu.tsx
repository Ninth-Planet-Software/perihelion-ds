import { useId, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import styles from './Menu.module.css';
import buttonStyles from '@components/Button/Button.module.css';
import { Icon } from '@components/Icon/Icon';
import type { LinkComponentType } from '@util/linkComponent';
import { MenuContext } from './MenuContext';
import { useMenu } from './useMenu';
import {
  MenuGroup,
  MenuItem,
  MenuLink,
  MenuRadio,
  MenuRadioGroup,
  MenuSeparator,
} from './MenuItems';

interface MenuProps {
  /** The button's content, e.g. "Options", or an avatar and a name. A chevron follows it. */
  trigger: React.ReactNode;
  /**
   * Names the button for screen readers when its content isn't enough,
   * e.g. "Switch profile, current: Sam". It also names the menu.
   */
  label?: string;
  /** Menu.Item, Menu.Link, Menu.RadioGroup, Menu.Group and Menu.Separator elements. */
  children: React.ReactNode;
  /**
   * Renders Menu.Link items. Defaults to a plain <a>; pass a router's link
   * component, such as Next.js Link, for client-side navigation.
   */
  linkComponent?: LinkComponentType;
}

/** A button that opens a menu of actions, links and choices. */
function Menu({ trigger, label, children, linkComponent = 'a' }: MenuProps) {
  const buttonId = useId();
  const menuId = useId();
  const {
    isOpen,
    buttonRef,
    menuRef,
    handleButtonClick,
    handleButtonKeyDown,
    handleMenuKeyDown,
    handleMenuClick,
  } = useMenu();
  const contextValue = useMemo(() => ({ linkComponent }), [linkComponent]);

  return (
    <div className={styles.menu}>
      <button
        ref={buttonRef}
        id={buttonId}
        type="button"
        className={clsx(buttonStyles.buttonBase, styles.menuButton)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={handleButtonClick}
        onKeyDown={handleButtonKeyDown}
      >
        {trigger}
        <Icon icon={ChevronDown} size="sm" className={styles.menuChevron} />
      </button>
      {/* The key and click handlers catch events from the items inside. */}
      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        aria-labelledby={buttonId}
        hidden={!isOpen}
        className={styles.menuPanel}
        onKeyDown={handleMenuKeyDown}
        onClick={handleMenuClick}
      >
        <MenuContext value={contextValue}>{children}</MenuContext>
      </div>
    </div>
  );
}

Menu.Item = MenuItem;
Menu.Link = MenuLink;
Menu.RadioGroup = MenuRadioGroup;
Menu.Radio = MenuRadio;
Menu.Group = MenuGroup;
Menu.Separator = MenuSeparator;

export { Menu };
