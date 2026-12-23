import type { LucideIcon } from 'lucide-react';
import styles from './Nav.module.css';
import { Icon } from '@components/Icon/Icon';
import { Tooltip } from '@components/Tooltip/Tooltip';
import type { NavCurrent } from '@util/navCurrent';
import { useNavContext } from './NavContext';

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
  /**
   * 'page' for the page you're on; 'section' for a link to the section it's
   * in, e.g. Blog while reading a post. navCurrent() works this out from a path.
   */
  current?: NavCurrent;
  /** A decorative icon before the text, e.g. for a sidebar. Needed in a collapsed Nav. */
  icon?: LucideIcon;
}

/** One link in a Nav. Renders its own list item. */
function NavLink({ href, children, current, icon }: NavLinkProps) {
  const { linkComponent: LinkComponent, isCollapsed } = useNavContext();
  // ARIA has no 'section' value; 'true' means "the current item in this set".
  const ariaCurrent =
    current === 'page' ? 'page' : current === 'section' ? 'true' : undefined;

  const link = (
    <LinkComponent
      href={href}
      className={styles.navLink}
      aria-current={ariaCurrent}
    >
      {icon && <Icon icon={icon} />}
      {/* Collapsed: the text still names the link for screen readers. */}
      {isCollapsed ? (
        <span className="visually-hidden">{children}</span>
      ) : (
        children
      )}
    </LinkComponent>
  );

  return (
    <li className={styles.navItem}>
      {/* The tooltip shows the hidden text; it repeats the name, so it's a label. */}
      {isCollapsed && typeof children === 'string' ? (
        <Tooltip content={children} kind="label" side="end">
          {link}
        </Tooltip>
      ) : (
        link
      )}
    </li>
  );
}

export { NavLink };
