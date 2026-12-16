import styles from "./CardStatus.module.css";

interface CardStatusProps {
  children: React.ReactNode;
}

function CardStatus({ children }: CardStatusProps) {
  return <span className={styles.cardStatus}>{children}</span>;
}

export { CardStatus };
