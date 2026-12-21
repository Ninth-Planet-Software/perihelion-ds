import { Eyebrow } from '@components/Eyebrow/Eyebrow';

interface CardTagProps {
  children: React.ReactNode;
}

/** A card's category, shown as a muted Eyebrow: the card title is already accent. */
function CardTag({ children }: CardTagProps) {
  return <Eyebrow tone="muted">{children}</Eyebrow>;
}

export { CardTag };
