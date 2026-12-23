import { useId, useMemo, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import styles from './Menu.module.css';
import buttonStyles from '@components/Button/Button.module.css';
import { Icon } from '@components/Icon/Icon';
import { Sheet } from '@components/Sheet/Sheet';
import type { LinkComponentType } from '@util/linkComponent';
import { useMediaQuery } from '@util/useMediaQuery';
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
  /**
   * On phones (under 481px wide): sheet (default) opens the items in a bottom
   * Sheet, easier to reach and tap; dropdown keeps the dropdown, e.g. for a
   * short menu.
   */
  mobile?: 'sheet' | 'dropdown';
}

/**
 * A button that opens a menu of actions, links and choices: a dropdown, or on
 * phones a bottom Sheet.
 */
function Menu({
  trigger,
  label,
  children,
  linkComponent = 'a',
  mobile = 'sheet',
}: MenuProps) {
  const buttonId = useId();
  const menuId = useId();
  const sheetRef = useRef<HTMLDialogElement>(null);
  // Server rendering assumes a wide screen; phones switch once hydrated.
  const isWideScreen = useMediaQuery('(min-width: 481px)', true);
  const inSheet = mobile === 'sheet' && !isWideScreen;
  const {
    isOpen,
    closeMenu,
    buttonRef,
    menuRef,
    handleButtonClick,
    handleButtonKeyDown,
    handleMenuKeyDown,
    handleMenuClick,
  } = useMenu(sheetRef, !inSheet);
  const contextValue = useMemo(() => ({ linkComponent }), [linkComponent]);

  // The key and click handlers catch events from the items inside. In a
  // Sheet, the sheet does the hiding and placing; otherwise the menu is a
  // popover in the top layer, so overflow: hidden on a parent can't clip it.
  const menuList = (
    <div
      ref={menuRef}
      id={menuId}
      role="menu"
      aria-labelledby={buttonId}
      hidden={inSheet ? !isOpen : undefined}
      popover={inSheet ? undefined : 'manual'}
      className={inSheet ? styles.menuSheetList : styles.menuPanel}
      onKeyDown={handleMenuKeyDown}
      onClick={handleMenuClick}
    >
      <MenuContext value={contextValue}>{children}</MenuContext>
    </div>
  );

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
      {inSheet ? (
        <Sheet
          ref={sheetRef}
          isOpen={isOpen}
          onRequestClose={() => closeMenu(true)}
          title={label ?? trigger}
        >
          {menuList}
        </Sheet>
      ) : (
        menuList
      )}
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
