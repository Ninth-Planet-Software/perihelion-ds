import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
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
    await expect(canvas.getByRole('heading', { name: /modal title/i })).toBeVisible();
    await expect(canvas.getByText(/this is the modal body content/i)).toBeVisible();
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
    const closeButton = canvas.getByRole('button', { name: /close modal/i });
    await userEvent.click(closeButton);
    await expect(args.onRequestClose).toHaveBeenCalledOnce();
  },
};

export const Interactive: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <>
        <div style={{ padding: '2rem' }}>
          <button onClick={() => setIsOpen(true)}>Open Modal</button>
        </div>
        <Modal isOpen={isOpen} onRequestClose={() => setIsOpen(false)}>
          <Modal.Title>Interactive Modal</Modal.Title>
          <Modal.Content>This modal can be opened and closed.</Modal.Content>
          <Modal.Actions>
            <button onClick={() => setIsOpen(false)}>Cancel</button>
            <button onClick={() => setIsOpen(false)}>Confirm</button>
          </Modal.Actions>
        </Modal>
      </>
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
          Archiving “Perihelion Launch Site” hides it from your dashboard and stops all scheduled
          deploys. Team members keep read-only access.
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
    await expect(canvas.getByRole('heading', { name: /archive this project/i })).toBeVisible();
    await expect(canvas.getByText(/stops all scheduled deploys/i)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await expect(args.onRequestClose).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole('button', { name: 'Archive project' }));
    await expect(handleArchive).toHaveBeenCalledOnce();
  },
};
