import { Badge, type BadgeTone } from "@components/Badge/Badge";
import styles from "./CardStatus.module.css";

interface CardStatusProps {
  children: React.ReactNode;
  /** Badge colour by meaning. Defaults to accent. */
  tone?: BadgeTone;
}

/** A card's status, shown as a Badge at the top right, above the rest of the card. */
function CardStatus({ children, tone = "accent" }: CardStatusProps) {
  return (
    <Badge tone={tone} className={styles.cardStatus}>
      {children}
    </Badge>
  );
}

export { CardStatus };
