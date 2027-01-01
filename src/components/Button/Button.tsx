import {
  ExternalLink as ExternalLinkIcon,
  type LucideIcon,
} from 'lucide-react';
import styles from './Button.module.css';
import { useClassNames } from '@util/useClassNames';
import { Icon } from '@components/Icon/Icon';
import { Tooltip } from '@components/Tooltip/Tooltip';
import { NewTabNotice } from '@components/ExternalLink/NewTabNotice';
import type { LinkComponentType } from '@util/linkComponent';

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  /** Disabled buttons can't be clicked or focused. */
  disabled?: boolean;
  /**
   * Names the button for screen readers. Needed when the button has no
   * visible text, such as an icon-only button.
   */
  'aria-label'?: string;
  /** Points at text that describes the button, such as a Tooltip. */
  'aria-describedby'?: string;
}

function Primary({ className = '', ...buttonProps }: ButtonProps) {
  const btnClass = useClassNames(styles.primary, {
    [className]: className !== '',
  });
  return <Button {...buttonProps} className={btnClass} />;
}

/**
 * For low-emphasis actions, such as "Cancel" or "Show more": plain text that
 * underlines on hover. For page navigation, use Nav with variant="underline".
 */
function Tertiary({ className = '', ...buttonProps }: ButtonProps) {
  const btnClass = useClassNames(styles.tertiary, {
    [className]: className !== '',
  });
  return <Button {...buttonProps} className={btnClass} />;
}

function Button({
  onClick,
  children,
  className = '',
  disabled = false,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
}: ButtonProps) {
  const btnClass = useClassNames(styles.buttonBase, {
    [className]: className !== '',
  });
  return (
    <button
      type="button"
      className={btnClass}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
    >
      {children}
    </button>
  );
}

interface IconButtonProps extends Omit<
  ButtonProps,
  'children' | 'aria-label' | 'aria-describedby'
> {
  /** A Lucide icon component, e.g. `Trash` from lucide-react. */
  icon: LucideIcon;
  /**
   * Required: the button's name for screen readers. It also shows as a
   * tooltip on hover and keyboard focus, since the button has no visible text.
   */
  label: string;
  /** Use the primary style. */
  primary?: boolean;
}

/** A square button showing only an icon. Its label names it, and shows as a tooltip. */
function IconButton({
  icon,
  label,
  onClick,
  className = '',
  disabled = false,
  primary = false,
}: IconButtonProps) {
  const iconButtonClass = useClassNames(styles.iconButton, {
    [className]: className !== '',
  });
  const ButtonStyle = primary ? Primary : Button;
  return (
    // The tooltip repeats the label, so screen readers hear the name only once.
    <Tooltip content={label} kind="label">
      <ButtonStyle
        onClick={onClick}
        className={iconButtonClass}
        disabled={disabled}
        aria-label={label}
      >
        <Icon icon={icon} />
      </ButtonStyle>
    </Tooltip>
  );
}

interface ButtonLinkProps {
  href: string;
  children: React.ReactNode;
  /** Use the primary style. */
  primary?: boolean;
  /** Use the tertiary style: plain text that underlines on hover. primary wins over it. */
  tertiary?: boolean;
  /**
   * Another site: opens in a new tab, with an icon and hidden text that say
   * so. Always a plain <a>, whatever linkComponent is.
   */
  external?: boolean;
  /**
   * Renders the link. Defaults to a plain <a>; pass a router's link
   * component, such as Next.js Link, for client-side navigation.
   */
  linkComponent?: LinkComponentType;
  className?: string;
}

/**
 * A link styled as a button, for navigation such as "Read the docs". Use a
 * Button for actions. Links can't be disabled, so there's no disabled style.
 */
function ButtonLink({
  href,
  children,
  primary = false,
  tertiary = false,
  external = false,
  linkComponent: LinkComponent = 'a',
  className = '',
}: ButtonLinkProps) {
  const linkClass = useClassNames(styles.buttonBase, styles.buttonLink, {
    [styles.primary]: primary,
    [styles.tertiary]: tertiary && !primary,
    [className]: className !== '',
  });

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        {children}
        <Icon icon={ExternalLinkIcon} size="sm" />
        <NewTabNotice />
      </a>
    );
  }
  return (
    <LinkComponent href={href} className={linkClass}>
      {children}
    </LinkComponent>
  );
}

Button.Primary = Primary;
Button.Tertiary = Tertiary;
Button.Icon = IconButton;
Button.Link = ButtonLink;

export { Button, ButtonLink };
