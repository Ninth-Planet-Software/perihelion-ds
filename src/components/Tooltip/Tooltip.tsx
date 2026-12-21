import { cloneElement, useId } from 'react';
import clsx from 'clsx';
import styles from './Tooltip.module.css';
import { useTooltip, type TooltipSide } from './useTooltip';

export type TooltipKind = 'description' | 'label';

interface TooltipProps {
  /** The tooltip text. Keep it short: a few words, or one sentence. */
  content: string;
  /** The element the tooltip belongs to. It must be focusable, such as a button or link. */
  children: React.ReactElement<{ 'aria-describedby'?: string }>;
  /** Preferred side. It flips if there isn't room. */
  side?: TooltipSide;
  /**
   * `description` (default): the tooltip adds information, read after the
   * trigger's name. `label`: the tooltip repeats the trigger's name, such as
   * an icon button's label, so screen readers skip it.
   */
  kind?: TooltipKind;
}

function Tooltip({
  content,
  children,
  side = 'top',
  kind = 'description',
}: TooltipProps) {
  const tooltipId = useId();
  const { isOpen, tooltipRef, anchorHandlers } = useTooltip(side);

  const isDescription = kind === 'description';
  const existingDescription = children.props['aria-describedby'];
  const trigger = isDescription
    ? cloneElement(children, {
        'aria-describedby': clsx(existingDescription, tooltipId),
      })
    : children;

  return (
    <span className={styles.tooltipAnchor} {...anchorHandlers}>
      {trigger}
      <span
        ref={tooltipRef}
        id={tooltipId}
        role={isDescription ? 'tooltip' : undefined}
        aria-hidden={isDescription ? undefined : true}
        className={clsx(styles.tooltip, isOpen && styles.tooltipOpen)}
      >
        {content}
      </span>
    </span>
  );
}

export { Tooltip };
