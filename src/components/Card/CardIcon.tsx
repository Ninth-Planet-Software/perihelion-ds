interface CardIconProps {
  children: React.ReactNode;
  size?: "base" | "small" | "medium" | "large";
}

function CardIcon({ children, size = "base" }: CardIconProps) {
  return <div className={size}>{children}</div>;
}

export { CardIcon };
