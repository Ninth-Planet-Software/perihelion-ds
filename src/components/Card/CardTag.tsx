import styles from "./CardTag.module.css";

interface CardTagProps {
  children: React.ReactNode;
}

function CardTag({ children }: CardTagProps) {
  return <div className={styles.cardTag}>{children}</div>;
}

export { CardTag };
