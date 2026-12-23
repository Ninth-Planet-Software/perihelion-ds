import { useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import clsx from 'clsx';
import styles from './Sheet.module.css';
import { Button } from '@components/Button/Button';
import { useModalDialog } from '@components/Modal/useModalDialog';
import { useSheetSwipe } from './useSheetSwipe';

export type SheetSide = 'bottom' | 'top' | 'start' | 'end';

interface SheetProps {
  isOpen: boolean;
  /** Called for the close button, the Escape key and taps on the backdrop. */
  onRequestClose: VoidFunction;
  /** The heading at the top of the sheet. It names the sheet for screen readers. */
  title: React.ReactNode;
  /**
   * The edge it slides in from: bottom (default) or top, full width; start
   * or end (left or right in left-to-right pages), full height, e.g. for a
   * navigation drawer.
   */
  side?: SheetSide;
  children: React.ReactNode;
  /** The <dialog> element, e.g. to tell taps inside the sheet from taps outside. */
  ref?: React.Ref<HTMLDialogElement>;
}

const sideClassNames: Record<SheetSide, string> = {
  bottom: styles.sheetBottom,
  top: styles.sheetTop,
  start: styles.sheetStart,
  end: styles.sheetEnd,
};

/**
 * A panel that slides in from an edge of the screen, over the page. It's a
 * native modal <dialog>: focus moves into it and stays there, the page behind
 * is inert, and closing returns focus to where it was. Dragging its header
 * towards the edge closes it too.
 */
function Sheet({
  isOpen,
  onRequestClose,
  title,
  side = 'bottom',
  children,
  ref,
}: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  useModalDialog(dialogRef, isOpen);
  const swipeHandlers = useSheetSwipe(dialogRef, side, onRequestClose);

  // Start on the title, so screen readers hear what opened. Otherwise the
  // browser would focus the close button and show its tooltip, and the first
  // Escape would only hide the tooltip. A parent can still move focus on,
  // as Menu does to its first item.
  useLayoutEffect(() => {
    if (isOpen) {
      titleRef.current?.focus();
    }
  }, [isOpen]);

  const setDialogRef = (dialog: HTMLDialogElement | null) => {
    dialogRef.current = dialog;
    if (typeof ref === 'function') {
      ref(dialog);
    } else if (ref) {
      ref.current = dialog;
    }
  };

  // Escape fires "cancel". Leave closing to the parent, which owns isOpen.
  const handleCancel = (event: React.SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onRequestClose();
  };

  // The browser can still close the dialog itself. Keep isOpen in step.
  // The close event arrives a moment after the dialog closes. If it was
  // reopened meanwhile, the event is stale: ignore it.
  const handleClose = (event: React.SyntheticEvent<HTMLDialogElement>) => {
    if (isOpen && !event.currentTarget.open) {
      onRequestClose();
    }
  };

  // The panel fills the dialog, so a click on the <dialog> itself is on the backdrop.
  const handleBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) {
      onRequestClose();
    }
  };

  return (
    // The backdrop tap is a pointer shortcut; keyboard users close with
    // Escape or the close button.
    <dialog
      ref={setDialogRef}
      className={clsx(styles.sheetDialog, sideClassNames[side])}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClose={handleClose}
      onClick={handleBackdropClick}
    >
      <div className={styles.sheetPanel}>
        {/* The drag area: a pointer shortcut. The close button and Escape
            do the same for everyone. */}
        <div className={styles.sheetHeader} {...swipeHandlers}>
          {side === 'bottom' && (
            <span className={styles.sheetHandle} aria-hidden="true" />
          )}
          <h2
            ref={titleRef}
            id={titleId}
            tabIndex={-1}
            className={styles.sheetTitle}
          >
            {title}
          </h2>
          <Button.Icon icon={X} label="Close" onClick={onRequestClose} />
        </div>
        <div className={styles.sheetContent}>{children}</div>
      </div>
    </dialog>
  );
}

export { Sheet };
