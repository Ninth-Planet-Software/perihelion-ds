import styles from "./CardContent.module.css";

interface CardContentProps {
  children: React.ReactNode;
}

function CardContent({ children }: CardContentProps) {
  return <div className={styles.cardContent}>{children}</div>;
}

export { CardContent };
