import * as React from 'react';
import { createContext, useContext, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { Icon } from '@components/Icon/Icon';
import styles from './Modal.module.css';
import { getChildFromChildren } from '@util/getChildFromChildren';
import { useModalDialog } from './useModalDialog';

// A plain object, not an enum: erasableSyntaxOnly allows only TypeScript
// syntax that compiles away.
const DisplayNames = {
  TITLE: 'TITLE',
  CONTENT: 'CONTENT',
  ACTIONS: 'ACTIONS',
} as const;

interface ModalProps {
  children?: React.ReactNode;
  isOpen: boolean;
  /** Called for the close button, the Escape key and clicks on the backdrop. */
  onRequestClose: VoidFunction;
}

// Gives Modal.Title the id that labels the dialog.
const ModalTitleIdContext = createContext<string | undefined>(undefined);

function ModalTitle({ children }: Pick<ModalProps, 'children'>) {
  const titleId = useContext(ModalTitleIdContext);
  return (
    <h2 id={titleId} className={styles.modalTitle}>
      {children}
    </h2>
  );
}

function ModalContent({ children }: Pick<ModalProps, 'children'>) {
  return <div className={styles.modalContent}>{children}</div>;
}

function ModalActions({ children }: Pick<ModalProps, 'children'>) {
  return <div className={styles.modalActions}>{children}</div>;
}

function Modal({ isOpen, children, onRequestClose }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useModalDialog(dialogRef, isOpen);

  const TitleChild = getChildFromChildren(children, DisplayNames.TITLE);
  const ContentChild = getChildFromChildren(children, DisplayNames.CONTENT);
  const ActionsChild = getChildFromChildren(children, DisplayNames.ACTIONS);

  // Escape fires "cancel". Leave closing to the parent, which owns isOpen.
  const handleCancel = (event: React.SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onRequestClose();
  };

  // The browser can still close the dialog itself (for example a second
  // Escape press). Tell the parent so isOpen stays in step.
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
    // The backdrop click is a mouse shortcut; keyboard users close with
    // Escape or the close button.
    <dialog
      ref={dialogRef}
      className={styles.modalDialog}
      aria-labelledby={TitleChild ? titleId : undefined}
      onCancel={handleCancel}
      onClose={handleClose}
      onClick={handleBackdropClick}
    >
      {isOpen && (
        <ModalTitleIdContext value={titleId}>
          <div className={styles.modalPanel}>
            <div className={styles.modalCloseContainer}>
              <button
                type="button"
                className={styles.modalCloseButton}
                onClick={onRequestClose}
                aria-label="Close"
              >
                <Icon icon={X} />
              </button>
            </div>
            {TitleChild}
            {ContentChild}
            {ActionsChild}
          </div>
        </ModalTitleIdContext>
      )}
    </dialog>
  );
}

ModalTitle.displayName = DisplayNames.TITLE;
ModalContent.displayName = DisplayNames.CONTENT;
ModalActions.displayName = DisplayNames.ACTIONS;

Modal.Title = ModalTitle;
Modal.Content = ModalContent;
Modal.Actions = ModalActions;

export { ModalTitle, ModalContent, ModalActions };
export default Modal;
