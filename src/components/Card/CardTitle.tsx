import { useContext } from 'react';
import { ExternalLink as ExternalLinkIcon } from 'lucide-react';
import styles from './CardTitle.module.css';
import cardStyles from './Card.module.css';
import { CardLinkContext } from './CardLinkContext';
import { Icon } from '@components/Icon/Icon';
import { NewTabNotice } from '@components/ExternalLink/NewTabNotice';

interface CardTitleProps {
  children: React.ReactNode;
}

/** The card's heading. In a link card, it holds the link. */
function CardTitle({ children }: CardTitleProps) {
  const cardLink = useContext(CardLinkContext);
  if (!cardLink) {
    return <h3 className={styles.cardTitle}>{children}</h3>;
  }

  const { href, external, linkComponent: LinkComponent } = cardLink;
  return (
    <h3 className={styles.cardTitle}>
      {external ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={cardStyles.cardLink}
        >
          {children}
          <Icon icon={ExternalLinkIcon} size="sm" />
          <NewTabNotice />
        </a>
      ) : (
        <LinkComponent href={href} className={cardStyles.cardLink}>
          {children}
        </LinkComponent>
      )}
    </h3>
  );
}

export { CardTitle };
