import styles from "./CardIcon.module.css";
import { useClassNames } from "@util/useClassNames";

interface CardIconProps {
  children: React.ReactNode;
  size?: "base" | "small" | "medium" | "large";
}

function CardIcon({ children, size = "base" }: CardIconProps) {
  const iconClass = useClassNames(styles.cardIcon, styles[size]);
  return <div className={iconClass}>{children}</div>;
}

export { CardIcon };
