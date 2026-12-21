import { useMemo } from 'react';
import styles from './Nav.module.css';
import { useClassNames } from '@util/useClassNames';
import type { LinkComponentType } from '@util/linkComponent';
import { NavContext } from './NavContext';
import { NavLink } from './NavLink';

export type NavOrientation = 'horizontal' | 'vertical';

interface NavProps {
  /** Names the navigation landmark, e.g. "Main" or "Account". */
  label: string;
  /** Nav.Link elements. */
  children: React.ReactNode;
  /** horizontal (default) for a header, vertical for a sidebar. */
  orientation?: NavOrientation;
  /**
   * Renders the links. Defaults to a plain <a>; pass a router's link
   * component, such as Next.js Link, for client-side navigation.
   */
  linkComponent?: LinkComponentType;
}

/** A navigation landmark holding a list of links. */
function Nav({
  label,
  children,
  orientation = 'horizontal',
  linkComponent = 'a',
}: NavProps) {
  const listClass = useClassNames(styles.navList, {
    [styles.navListVertical]: orientation === 'vertical',
  });
  const contextValue = useMemo(() => ({ linkComponent }), [linkComponent]);

  return (
    <nav aria-label={label}>
      <NavContext value={contextValue}>
        <ul className={listClass}>{children}</ul>
      </NavContext>
    </nav>
  );
}

Nav.Link = NavLink;

export { Nav };
