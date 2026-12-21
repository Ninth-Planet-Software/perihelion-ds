import type { LucideIcon } from 'lucide-react';
import styles from './Nav.module.css';
import { Icon } from '@components/Icon/Icon';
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
  /** A decorative icon before the text, e.g. for a sidebar. */
  icon?: LucideIcon;
}

/** One link in a Nav. Renders its own list item. */
function NavLink({ href, children, current, icon }: NavLinkProps) {
  const { linkComponent: LinkComponent } = useNavContext();
  // ARIA has no 'section' value; 'true' means "the current item in this set".
  const ariaCurrent =
    current === 'page' ? 'page' : current === 'section' ? 'true' : undefined;

  return (
    <li className={styles.navItem}>
      <LinkComponent
        href={href}
        className={styles.navLink}
        aria-current={ariaCurrent}
      >
        {icon && <Icon icon={icon} />}
        {children}
      </LinkComponent>
    </li>
  );
}

export { NavLink };
