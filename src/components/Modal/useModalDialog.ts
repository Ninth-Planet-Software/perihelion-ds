import { useEffect, useLayoutEffect } from 'react';

/**
 * Opens and closes a native <dialog> as a modal to match `isOpen`.
 *
 * showModal() puts the dialog in the top layer, moves focus into it and makes
 * the rest of the page inert (no Tab, clicks or screen reader access). close()
 * returns focus to whatever had it before the dialog opened.
 *
 * It opens in a layout effect, before the browser paints and before the
 * parent's own layout effects, so a parent can move focus to something
 * inside the dialog as soon as it opens (Menu does this in a Sheet).
 */
export function useModalDialog(
  dialogRef: React.RefObject<HTMLDialogElement | null>,
  isOpen: boolean
) {
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [dialogRef, isOpen]);

  // Close it if the component unmounts while open, so focus is restored.
  useEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, [dialogRef]);
}
