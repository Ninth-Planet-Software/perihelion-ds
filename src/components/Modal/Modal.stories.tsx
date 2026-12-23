import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { useState } from 'react';
import Modal from './Modal';
import { Button } from '@components/Button/Button';

const meta = {
  component: Modal,
  parameters: { layout: 'fullscreen' },
  args: {
    isOpen: true,
    onRequestClose: fn(),
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <Modal.Title>Modal Title</Modal.Title>
        <Modal.Content>This is the modal body content.</Modal.Content>
        <Modal.Actions>
          <button>Cancel</button>
          <button>Confirm</button>
        </Modal.Actions>
      </>
    ),
  },
  play: async ({ canvas }) => {
    // A modal dialog, named by its title.
    const dialog = canvas.getByRole('dialog', { name: 'Modal Title' });
    await expect(dialog).toBeVisible();
    await expect(dialog.matches(':modal')).toBe(true);
    await expect(
      canvas.getByText(/this is the modal body content/i)
    ).toBeVisible();

    // Opening moves keyboard focus into the dialog.
    await expect(dialog.contains(document.activeElement)).toBe(true);
  },
};

export const TitleOnly: Story = {
  args: {
    children: <Modal.Title>Title Only</Modal.Title>,
  },
};

export const Closed: Story = {
  args: {
    isOpen: false,
    children: <Modal.Title>You should not see this</Modal.Title>,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(canvas.queryByRole('heading')).toBeNull();
  },
};

export const CloseButton: Story = {
  args: {
    children: (
      <>
        <Modal.Title>Close via button</Modal.Title>
        <Modal.Content>Click the × button to close.</Modal.Content>
      </>
    ),
  },
  play: async ({ canvas, args }) => {
    const closeButton = canvas.getByRole('button', { name: 'Close' });
    await userEvent.click(closeButton);
    await expect(args.onRequestClose).toHaveBeenCalledOnce();
  },
};

/** The close button has no visible text, so a tooltip shows its name on hover and keyboard focus. */
export const CloseTooltip: Story = {
  args: {
    isOpen: true,
    children: <Modal.Title>Close button tooltip</Modal.Title>,
  },
  play: async ({ canvas }) => {
    const dialog = canvas.getByRole('dialog', { name: 'Close button tooltip' });
    const tooltip = within(dialog).getByText('Close');
    await expect(tooltip).not.toBeVisible();
    // The tooltip repeats the button's name, so screen readers skip it.
    await expect(tooltip).toHaveAttribute('aria-hidden', 'true');
    // Focus starts on the title; the close button is just before it.
    await userEvent.tab({ shift: true });
    await expect(
      within(dialog).getByRole('button', { name: 'Close' })
    ).toHaveFocus();
    // It fades in.
    await Promise.all(
      tooltip.getAnimations().map((animation) => animation.finished)
    );
    await expect(tooltip).toBeVisible();
  },
};

/** Escape fires the dialog's "cancel" event; Modal hands it to onRequestClose. */
export const EscapeKey: Story = {
  args: {
    children: <Modal.Title>Press Escape to close</Modal.Title>,
  },
  play: async ({ canvas, args }) => {
    // Scripted key presses can't trigger the browser's own Escape handling,
    // so send the "cancel" event that a real Escape press produces.
    const dialog = canvas.getByRole('dialog');
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    await expect(args.onRequestClose).toHaveBeenCalledOnce();
    // The parent owns isOpen, so the dialog stays open until it says otherwise.
    await expect(dialog).toHaveAttribute('open');
  },
};

/** Clicking the backdrop closes; clicking inside the dialog doesn't. */
export const BackdropClick: Story = {
  args: {
    children: (
      <>
        <Modal.Title>Click outside to close</Modal.Title>
        <Modal.Content>Clicking this text does nothing.</Modal.Content>
      </>
    ),
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByText('Clicking this text does nothing.'));
    await expect(args.onRequestClose).not.toHaveBeenCalled();
    // The panel fills the dialog, so a click aimed at the <dialog> itself is the backdrop.
    await userEvent.click(canvas.getByRole('dialog'));
    await expect(args.onRequestClose).toHaveBeenCalledOnce();
  },
};

export const Interactive: Story = {
  parameters: { layout: 'centered' },
  render: () => {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Open Modal</Button>
        <Modal isOpen={isOpen} onRequestClose={() => setIsOpen(false)}>
          <Modal.Title>Interactive Modal</Modal.Title>
          <Modal.Content>This modal can be opened and closed.</Modal.Content>
          <Modal.Actions>
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button.Primary onClick={() => setIsOpen(false)}>
              Confirm
            </Button.Primary>
          </Modal.Actions>
        </Modal>
      </>
    );
  },
  play: async ({ canvas }) => {
    const openButton = canvas.getByRole('button', { name: 'Open Modal' });
    await userEvent.click(openButton);

    const dialog = await canvas.findByRole('dialog', {
      name: 'Interactive Modal',
    });
    await expect(dialog.matches(':modal')).toBe(true);
    // Focus starts on the title, not the close button, so its tooltip
    // doesn't open and take the first Escape press.
    await expect(
      canvas.getByRole('heading', { name: 'Interactive Modal' })
    ).toHaveFocus();
    await expect(within(dialog).getByText('Close')).not.toBeVisible();

    // The page behind is inert: its button can't take focus while the dialog is open.
    openButton.focus();
    await expect(openButton).not.toHaveFocus();

    // Closing hands focus back to the button that opened the dialog.
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(openButton).toHaveFocus();
  },
};

/** A title long enough to wrap onto two lines at desktop width. */
export const LongTitle: Story = {
  render: ({ isOpen, onRequestClose }) => (
    <Modal isOpen={isOpen} onRequestClose={onRequestClose}>
      <Modal.Title>
        Permanently delete all archived projects and their deploy history?
      </Modal.Title>
      <Modal.Content>
        <p>
          This removes 12 archived projects and every deploy log they contain.
          It can't be undone.
        </p>
      </Modal.Content>
      <Modal.Actions>
        <Button onClick={onRequestClose}>Cancel</Button>
        <Button.Primary onClick={() => {}}>Delete projects</Button.Primary>
      </Modal.Actions>
    </Modal>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByRole('heading', {
      name: /permanently delete all archived projects/i,
    });
    await expect(title).toBeVisible();

    // The title wraps rather than overflowing or stretching the dialog.
    const titleStyles = getComputedStyle(title);
    const lineCount = Math.round(
      title.getBoundingClientRect().height / parseFloat(titleStyles.lineHeight)
    );
    await expect(lineCount).toBeGreaterThanOrEqual(2);
    await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);

    // A full line of title text can't reach the close button. Checks the
    // title's text area (inside its padding), not where this copy happens to
    // break, so it holds at any viewport width.
    const closeBox = canvas
      .getByRole('button', { name: 'Close' })
      .getBoundingClientRect();
    const titleBox = title.getBoundingClientRect();
    const textAreaRight = titleBox.right - parseFloat(titleStyles.paddingRight);
    const sharesRowWithCloseButton =
      titleBox.top < closeBox.bottom && titleBox.bottom > closeBox.top;
    await expect(sharesRowWithCloseButton).toBe(true);
    await expect(textAreaRight).toBeLessThanOrEqual(closeBox.left);
  },
};

/** The long-title modal at desktop width: action buttons sit side by side. */
export const LongTitleActionsInRow: Story = {
  ...LongTitle,
  tags: ['!dev'],
  play: async ({ canvas }) => {
    const cancelBox = canvas
      .getByRole('button', { name: 'Cancel' })
      .getBoundingClientRect();
    const deleteBox = canvas
      .getByRole('button', { name: 'Delete projects' })
      .getBoundingClientRect();
    await expect(cancelBox.top).toBeCloseTo(deleteBox.top, 0);
    await expect(cancelBox.right).toBeLessThan(deleteBox.left);

    // The dialog stops at --container-width-sm (40rem, 640px).
    const dialogBox = canvas.getByRole('dialog').getBoundingClientRect();
    await expect(dialogBox.width).toBeLessThanOrEqual(640);
  },
};

/** Each action button's text sits on one line. */
async function expectSingleLineButtons(buttons: HTMLElement[]) {
  for (const button of buttons) {
    const buttonStyles = getComputedStyle(button);
    const textHeight =
      button.clientHeight -
      parseFloat(buttonStyles.paddingTop) -
      parseFloat(buttonStyles.paddingBottom);
    await expect(
      Math.round(textHeight / parseFloat(buttonStyles.lineHeight))
    ).toBe(1);
  }
}

/** The long-title modal on a 320px phone: action buttons stack and fill the width. */
export const SmallScreen: Story = {
  ...LongTitle,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async (context) => {
    await LongTitle.play?.(context);
    const { canvas } = context;
    const cancelButton = canvas.getByRole('button', { name: 'Cancel' });
    const deleteButton = canvas.getByRole('button', {
      name: 'Delete projects',
    });
    const actionsBox = cancelButton.parentElement!.getBoundingClientRect();

    // Stacked in DOM order, so the visual order matches the tab order.
    await expect(
      cancelButton.getBoundingClientRect().bottom
    ).toBeLessThanOrEqual(deleteButton.getBoundingClientRect().top);
    for (const button of [cancelButton, deleteButton]) {
      await expect(button.getBoundingClientRect().width).toBeCloseTo(
        actionsBox.width,
        0
      );
    }
    await expectSingleLineButtons([cancelButton, deleteButton]);

    // The dialog keeps at least --space-4 (16px) clear of each screen edge.
    const dialogBox = canvas.getByRole('dialog').getBoundingClientRect();
    await expect(dialogBox.left).toBeGreaterThanOrEqual(16);
    await expect(window.innerWidth - dialogBox.right).toBeGreaterThanOrEqual(
      16
    );
  },
};

/** Realistic copy and design-system buttons. */
const handleArchive = fn();

export const WithCopyAndActions: Story = {
  render: ({ isOpen, onRequestClose }) => (
    <Modal isOpen={isOpen} onRequestClose={onRequestClose}>
      <Modal.Title>Archive this project?</Modal.Title>
      <Modal.Content>
        <p>
          Archiving “Perihelion Launch Site” hides it from your dashboard and
          stops all scheduled deploys. Team members keep read-only access.
        </p>
        <p>You can restore it from Settings → Archived projects at any time.</p>
      </Modal.Content>
      <Modal.Actions>
        {/* Cancelling closes the modal. */}
        <Button onClick={onRequestClose}>Cancel</Button>
        <Button.Primary onClick={handleArchive}>Archive project</Button.Primary>
      </Modal.Actions>
    </Modal>
  ),
  play: async ({ canvas, args }) => {
    handleArchive.mockClear();
    await expect(
      canvas.getByRole('heading', { name: /archive this project/i })
    ).toBeVisible();
    await expect(
      canvas.getByText(/stops all scheduled deploys/i)
    ).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await expect(args.onRequestClose).toHaveBeenCalledOnce();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Archive project' })
    );
    await expect(handleArchive).toHaveBeenCalledOnce();
  },
};
