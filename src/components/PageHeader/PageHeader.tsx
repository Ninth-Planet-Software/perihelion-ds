import styles from './PageHeader.module.css';
import { Eyebrow } from '@components/Eyebrow/Eyebrow';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

interface PageHeaderProps {
  /** The page title, rendered as a heading. */
  title: React.ReactNode;
  /** A short line above the title, such as the section name. */
  eyebrow?: React.ReactNode;
  /** A sentence below the title. */
  subtitle?: React.ReactNode;
  /** Shown above the title, e.g. <Breadcrumbs />. */
  breadcrumbs?: React.ReactNode;
  /** Buttons for the page. Beside the title on wider screens, below it on phones. */
  actions?: React.ReactNode;
  /** Defaults to 1: one <h1> per page. */
  headingLevel?: HeadingLevel;
}

function PageHeader({
  title,
  eyebrow,
  subtitle,
  breadcrumbs,
  actions,
  headingLevel = 1,
}: PageHeaderProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <header className={styles.pageHeader}>
      {breadcrumbs}
      <div className={styles.pageHeaderMain}>
        {/* hgroup ties the eyebrow and subtitle to the heading. */}
        <hgroup className={styles.pageHeaderHeadings}>
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <Heading>{title}</Heading>
          {subtitle && <p className={styles.pageHeaderSubtitle}>{subtitle}</p>}
        </hgroup>
        {actions && <div className={styles.pageHeaderActions}>{actions}</div>}
      </div>
    </header>
  );
}

export { PageHeader };
