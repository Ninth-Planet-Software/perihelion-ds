import { useMemo } from 'react';
import clsx from 'clsx';
import styles from './Card.module.css';
import { CardTitle } from './CardTitle';
import { CardContent } from './CardContent';
import { CardIcon } from './CardIcon';
import { CardTag } from './CardTag';
import { CardStatus } from './CardStatus';
import { CardLinkContext } from './CardLinkContext';
import type { LinkComponentType } from '@util/linkComponent';
import { isExternalUrl } from '@util/url';
import { usePageOrigin } from '@util/usePageOrigin';

interface CardProps {
  children: React.ReactNode;
  /**
   * Makes the whole card a link. Card.Title holds the link, so screen
   * readers announce it by the title, and it stretches over the card, so
   * the whole card is clickable. Paths such as /blog/my-post, and URLs on
   * this site, open in the same tab through linkComponent. Other sites
   * open in a new tab, with an icon and hidden text that say so.
   */
  url?: string;
  /**
   * Renders an internal link. Defaults to a plain <a>; pass a router's
   * link component, such as Next.js Link, for client-side navigation.
   */
  linkComponent?: LinkComponentType;
}

/**
 * A boxed piece of content. With url, a link: give it a Card.Title. Other
 * links and buttons inside it stay clickable on their own.
 */
function Card({ url, linkComponent = 'a', children }: CardProps) {
  const pageOrigin = usePageOrigin();
  const cardLink = useMemo(
    () =>
      url
        ? {
            href: url,
            external: isExternalUrl(url, pageOrigin),
            linkComponent,
          }
        : null,
    [url, pageOrigin, linkComponent]
  );

  return (
    <div className={clsx(styles.cardBase, { [styles.cardLinked]: cardLink })}>
      <CardLinkContext value={cardLink}>{children}</CardLinkContext>
    </div>
  );
}

Card.Icon = CardIcon;
Card.Tag = CardTag;
Card.Title = CardTitle;
Card.Content = CardContent;
Card.Status = CardStatus;

export { Card };
