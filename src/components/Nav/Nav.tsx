import { useMemo, useState } from 'react';
import { Menu as MenuIcon, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import clsx from 'clsx';
import styles from './Nav.module.css';
import { Button } from '@components/Button/Button';
import { Icon } from '@components/Icon/Icon';
import { Sheet } from '@components/Sheet/Sheet';
import type { LinkComponentType } from '@util/linkComponent';
import { useMediaQuery } from '@util/useMediaQuery';
import { NavContext } from './NavContext';
import { NavLink } from './NavLink';

export type NavOrientation = 'horizontal' | 'vertical';
export type NavVariant = 'pill' | 'underline';

interface NavProps {
  /** Names the navigation landmark, e.g. "Main" or "Account". */
  label: string;
  /** Nav.Link elements. */
  children: React.ReactNode;
  /** horizontal (default) for a header, vertical for a sidebar. */
  orientation?: NavOrientation;
  /**
   * How links show hover and the current page: pill (default) fills them;
   * underline keeps them as plain text with a line under it. A collapsed Nav
   * always uses pill, since icons have no text to underline.
   */
  variant?: NavVariant;
  /**
   * Renders the links. Defaults to a plain <a>; pass a router's link
   * component, such as Next.js Link, for client-side navigation.
   */
  linkComponent?: LinkComponentType;
  /**
   * Vertical only: icon-only links, each with its text in a tooltip beside
   * it. Give every Nav.Link an icon.
   */
  collapsed?: boolean;
  /**
   * Vertical only: adds a button under the links to collapse or expand the
   * sidebar, calling this with the new state.
   */
  onCollapsedChange?: (collapsed: boolean) => void;
  /**
   * Vertical only, on phones (under 481px wide): sheet shows a Menu button
   * that opens the links in a Sheet from the start edge; inline (default)
   * keeps the column in the page.
   */
  mobile?: 'inline' | 'sheet';
}

/** A navigation landmark holding a list of links. */
function Nav({
  label,
  children,
  orientation = 'horizontal',
  variant = 'pill',
  linkComponent = 'a',
  collapsed = false,
  onCollapsedChange,
  mobile = 'inline',
}: NavProps) {
  const isVertical = orientation === 'vertical';
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  // Server rendering assumes a wide screen; phones switch once hydrated.
  const isWideScreen = useMediaQuery('(min-width: 481px)', true);
  const inSheet = isVertical && mobile === 'sheet' && !isWideScreen;
  const isCollapsed = isVertical && collapsed && !inSheet;

  const contextValue = useMemo(
    () => ({ linkComponent, isCollapsed }),
    [linkComponent, isCollapsed]
  );
  // In the Sheet, the links are always full: there's room for the text.
  const sheetContextValue = useMemo(
    () => ({ linkComponent, isCollapsed: false }),
    [linkComponent]
  );

  const listClass = clsx(styles.navList, {
    [styles.navListVertical]: isVertical,
    [styles.navListCollapsed]: isCollapsed,
    [styles.navListUnderline]: variant === 'underline' && !isCollapsed,
  });

  if (inSheet) {
    // Following a link closes the sheet, even when the router keeps the page.
    const handleSheetClick = (event: React.MouseEvent) => {
      if ((event.target as Element).closest('a')) {
        setIsSheetOpen(false);
      }
    };
    return (
      <nav aria-label={label}>
        <Button onClick={() => setIsSheetOpen(true)}>
          <span className={styles.navMenuButton}>
            <Icon icon={MenuIcon} />
            Menu
          </span>
        </Button>
        <Sheet
          side="start"
          isOpen={isSheetOpen}
          onRequestClose={() => setIsSheetOpen(false)}
          title={label}
        >
          <NavContext value={sheetContextValue}>
            <ul className={listClass} onClick={handleSheetClick}>
              {children}
            </ul>
          </NavContext>
        </Sheet>
      </nav>
    );
  }

  return (
    <nav
      aria-label={label}
      className={clsx({ [styles.navSidebar]: isVertical })}
    >
      <NavContext value={contextValue}>
        <ul className={listClass}>{children}</ul>
      </NavContext>
      {isVertical && onCollapsedChange && (
        <Button.Icon
          icon={collapsed ? PanelLeftOpen : PanelLeftClose}
          label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => onCollapsedChange(!collapsed)}
        />
      )}
    </nav>
  );
}

Nav.Link = NavLink;

export { Nav };
