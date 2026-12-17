import styles from "./Card.module.css";
import { CardTitle } from "./CardTitle";
import { CardContent } from "./CardContent";
import { CardIcon } from "./CardIcon";
import { CardTag } from "./CardTag";
import { CardStatus } from "./CardStatus";
import { isValidUrl } from "@util/url";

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
        <span className="visually-hidden"> (opens in a new tab)</span>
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
