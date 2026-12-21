import styles from './Eyebrow.module.css';
import { useClassNames } from '@util/useClassNames';

export type EyebrowTone = 'accent' | 'muted';

interface EyebrowProps {
  /** Short text, such as a section name or category. */
  children: React.ReactNode;
  /** accent (default) for page headers; muted where the title is already accent, such as cards. */
  tone?: EyebrowTone;
  /** A paragraph by default; a span inside other text; a dt as a term's label. */
  as?: 'p' | 'span' | 'dt';
  className?: string;
}

const toneClassNames: Record<EyebrowTone, string> = {
  accent: styles.eyebrowAccent,
  muted: styles.eyebrowMuted,
};

/**
 * A short uppercase label above a title. The capitals come from CSS, so
 * screen readers read the text as written, not letter by letter.
 */
function Eyebrow({
  children,
  tone = 'accent',
  as: Element = 'p',
  className = '',
}: EyebrowProps) {
  const eyebrowClass = useClassNames(styles.eyebrow, toneClassNames[tone], {
    [className]: className !== '',
  });
  return <Element className={eyebrowClass}>{children}</Element>;
}

export { Eyebrow };
