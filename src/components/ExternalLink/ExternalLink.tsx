import { ExternalLink as ExternalLinkIcon } from 'lucide-react';
import styles from './ExternalLink.module.css';
import { Icon } from '@components/Icon/Icon';
import { NewTabNotice } from './NewTabNotice';

interface ExternalLinkProps {
  href: string;
  children: React.ReactNode;
}

/**
 * A text link to another site that opens in a new tab. An icon shows that
 * it opens a new tab, and hidden text says so to screen readers.
 */
function ExternalLink({ href, children }: ExternalLinkProps) {
  return (
    // noopener: the new page can't reach this one through window.opener.
    // noreferrer: the other site isn't told which page sent the visitor.
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <Icon
        icon={ExternalLinkIcon}
        size="sm"
        className={styles.externalLinkIcon}
      />
      <NewTabNotice />
    </a>
  );
}

export { ExternalLink };
