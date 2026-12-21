import styles from './Card.module.css';
import { CardTitle } from './CardTitle';
import { CardContent } from './CardContent';
import { CardIcon } from './CardIcon';
import { CardTag } from './CardTag';
import { CardStatus } from './CardStatus';
import { isValidUrl } from '@util/url';
import { NewTabNotice } from '@components/ExternalLink/NewTabNotice';

interface CardProps {
  children: React.ReactNode;
  url?: string;
}

function Card({ url, children }: CardProps) {
  if (url && isValidUrl(url)) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.cardBase}
      >
        {children}
        <NewTabNotice />
      </a>
    );
  }
  return <div className={styles.cardBase}>{children}</div>;
}

Card.Icon = CardIcon;
Card.Tag = CardTag;
Card.Title = CardTitle;
Card.Content = CardContent;
Card.Status = CardStatus;

export { Card };
