import { useMemo } from 'react';
import { Check, type LucideIcon } from 'lucide-react';
import styles from './Menu.module.css';
import { Eyebrow } from '@components/Eyebrow/Eyebrow';
import { Icon } from '@components/Icon/Icon';
import {
  MenuRadioGroupContext,
  useMenuContext,
  useMenuRadioGroup,
} from './MenuContext';

// Items take tabIndex -1: the menu moves focus with the arrow keys, so Tab
// never stops on them. Icons are 16px, the size of a Menu.Radio tick, so
// every item's text lines up.

interface MenuItemProps {
  children: React.ReactNode;
  /** Runs when the item is chosen. The menu then closes. */
  onSelect: () => void;
  /** A decorative icon before the text. */
  icon?: LucideIcon;
}

/** An action, such as Rename or Add profile. */
function MenuItem({ children, onSelect, icon }: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      className={styles.menuItem}
      onClick={onSelect}
    >
      {icon && <Icon icon={icon} size="sm" />}
      {children}
    </button>
  );
}

interface MenuLinkProps {
  href: string;
  children: React.ReactNode;
  /** A decorative icon before the text. */
  icon?: LucideIcon;
}

/** A link to another page. Rendered with the Menu's linkComponent. */
function MenuLink({ href, children, icon }: MenuLinkProps) {
  const { linkComponent: LinkComponent } = useMenuContext();
  return (
    <LinkComponent
      href={href}
      role="menuitem"
      tabIndex={-1}
      className={styles.menuItem}
    >
      {icon && <Icon icon={icon} size="sm" />}
      {children}
    </LinkComponent>
  );
}

interface MenuGroupProps {
  /** Names the group, shown above its items, e.g. "Switch to". */
  label: string;
  children: React.ReactNode;
}

/** A labelled set of items. */
function MenuGroup({ label, children }: MenuGroupProps) {
  return (
    <div role="group" aria-label={label} className={styles.menuGroup}>
      {/* The group's aria-label already names it for screen readers. */}
      <span aria-hidden="true" className={styles.menuGroupLabel}>
        <Eyebrow as="span" tone="muted">
          {label}
        </Eyebrow>
      </span>
      {children}
    </div>
  );
}

interface MenuRadioGroupProps {
  /** Names the choice, shown above it, e.g. "Theme". */
  label: string;
  /** The chosen Menu.Radio's value. */
  value: string;
  onChange: (value: string) => void;
  /** Menu.Radio elements. */
  children: React.ReactNode;
}

/** A labelled set of Menu.Radio items, one of which is chosen. */
function MenuRadioGroup({
  label,
  value,
  onChange,
  children,
}: MenuRadioGroupProps) {
  const contextValue = useMemo(() => ({ value, onChange }), [value, onChange]);
  return (
    <MenuGroup label={label}>
      <MenuRadioGroupContext value={contextValue}>
        {children}
      </MenuRadioGroupContext>
    </MenuGroup>
  );
}

interface MenuRadioProps {
  value: string;
  children: React.ReactNode;
  /** A decorative icon before the text. */
  icon?: LucideIcon;
}

/** One choice in a Menu.RadioGroup. The chosen one shows a tick. */
function MenuRadio({ value, children, icon }: MenuRadioProps) {
  const group = useMenuRadioGroup();
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={group.value === value}
      tabIndex={-1}
      className={styles.menuItem}
      onClick={() => group.onChange(value)}
    >
      {/* Always there, so the text lines up whether ticked or not. */}
      <Icon icon={Check} size="sm" className={styles.menuRadioTick} />
      {icon && <Icon icon={icon} size="sm" />}
      {children}
    </button>
  );
}

/** A line between sets of items. */
function MenuSeparator() {
  return <div role="separator" className={styles.menuSeparator} />;
}

export {
  MenuGroup,
  MenuItem,
  MenuLink,
  MenuRadio,
  MenuRadioGroup,
  MenuSeparator,
};
