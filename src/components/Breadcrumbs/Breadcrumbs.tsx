import { ChevronRight } from 'lucide-react';
import styles from './Breadcrumbs.module.css';
import { Icon } from '@components/Icon/Icon';

export interface BreadcrumbItem {
  label: string;
  /** Leave out for a page with no link. The last item is the current page. */
  href?: string;
}

/** Props Breadcrumbs passes to each link. Router links, such as Next.js Link, accept these. */
export interface BreadcrumbLinkProps {
  href: string;
  'aria-current'?: 'page';
  children: React.ReactNode;
}

interface BreadcrumbsProps {
  /** From the top of the site down to the current page, which is last. */
  items: BreadcrumbItem[];
  /** Names the navigation landmark for screen readers. */
  label?: string;
  /**
   * Renders the links. Defaults to a plain <a>; pass a router's link
   * component, such as Next.js Link, for client-side navigation.
   */
  linkComponent?: React.ElementType<BreadcrumbLinkProps>;
}

function Breadcrumbs({
  items,
  label = 'Breadcrumb',
  linkComponent: LinkComponent = 'a',
}: BreadcrumbsProps) {
  const lastIndex = items.length - 1;

  return (
    <nav aria-label={label}>
      <ol className={styles.breadcrumbList}>
        {items.map((item, index) => {
          const isCurrentPage = index === lastIndex;
          return (
            <li
              key={`${index}-${item.label}`}
              className={styles.breadcrumbItem}
            >
              {item.href ? (
                <LinkComponent
                  href={item.href}
                  aria-current={isCurrentPage ? 'page' : undefined}
                >
                  {item.label}
                </LinkComponent>
              ) : (
                <span
                  className={styles.breadcrumbCurrent}
                  aria-current={isCurrentPage ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
              {/* After each item but the last, so a wrapped line starts with a page name. */}
              {!isCurrentPage && (
                <Icon
                  icon={ChevronRight}
                  size="sm"
                  className={styles.breadcrumbSeparator}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export { Breadcrumbs };
