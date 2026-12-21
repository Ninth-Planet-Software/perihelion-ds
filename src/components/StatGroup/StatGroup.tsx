import styles from './StatGroup.module.css';
import { Stat } from './Stat';

interface StatGroupProps {
  /** Stat elements. */
  children: React.ReactNode;
}

/**
 * A row of stats: a description list, so screen readers pair each label with
 * its value. As many columns as fit, down to one on a phone.
 */
function StatGroup({ children }: StatGroupProps) {
  return <dl className={styles.statGroup}>{children}</dl>;
}

StatGroup.Stat = Stat;

export { StatGroup };
