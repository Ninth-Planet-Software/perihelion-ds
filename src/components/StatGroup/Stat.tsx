import clsx from 'clsx';
import styles from './StatGroup.module.css';
import { Eyebrow } from '@components/Eyebrow/Eyebrow';

export type StatDetailTone = 'neutral' | 'success' | 'warning' | 'danger';

interface StatProps {
  /** What's being counted, e.g. "Posts written". */
  label: string;
  /** The number. An icon needs its own label, e.g. <Icon label="Forever" />. */
  value: React.ReactNode;
  /** A line below, e.g. "this year" or "+12% this month". */
  detail?: React.ReactNode;
  /**
   * Colours the detail by meaning. The words should say it too: colour
   * alone doesn't reach everyone.
   */
  detailTone?: StatDetailTone;
}

const detailToneClassNames: Record<StatDetailTone, string> = {
  neutral: styles.statDetailNeutral,
  success: styles.statDetailSuccess,
  warning: styles.statDetailWarning,
  danger: styles.statDetailDanger,
};

/** One stat in a StatGroup: a label, a big value, and an optional detail line. */
function Stat({ label, value, detail, detailTone = 'neutral' }: StatProps) {
  return (
    <div className={styles.stat}>
      <Eyebrow as="dt" tone="muted">
        {label}
      </Eyebrow>
      <dd className={styles.statValue}>{value}</dd>
      {detail && (
        <dd
          className={clsx(styles.statDetail, detailToneClassNames[detailTone])}
        >
          {detail}
        </dd>
      )}
    </div>
  );
}

export { Stat };
