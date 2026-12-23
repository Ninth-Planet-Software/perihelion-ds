import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '@components/Button/Button';
import { Sheet, type SheetSide } from './Sheet';

/** A button that opens a sheet, holding its own state like an app would. */
function SheetExample({
  side = 'bottom',
  paragraphs = 1,
}: {
  side?: SheetSide;
  paragraphs?: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open sheet</Button>
      <Sheet
        isOpen={isOpen}
        onRequestClose={() => setIsOpen(false)}
        title="Share project"
        side={side}
      >
        {[...Array(paragraphs).keys()].map((paragraphIndex) => (
          <p key={paragraphIndex}>
            Anyone with the link can view the project. Only people you invite
            can edit it.
          </p>
        ))}
        <Button.Primary onClick={() => setIsOpen(false)}>
          Copy link
        </Button.Primary>
      </Sheet>
    </>
  );
}

const meta = {
  component: Sheet,
  parameters: { layout: 'padded' },
  args: {
    isOpen: false,
    onRequestClose: fn(),
    title: 'Share project',
    children: null,
  },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Waits for the slide in or out to finish. A transition that's replaced
 * mid-way (as when a dragged sheet is let go) is cancelled, so wait for
 * whichever runs next instead.
 */
async function settled(element: Element) {
  for (let round = 0; round < 10; round++) {
    const animations = element.getAnimations();
    if (animations.length === 0) {
      return;
    }
    await Promise.allSettled(animations.map((animation) => animation.finished));
  }
}

/** Slides up from the bottom. Focus moves in; the close button, Escape or the backdrop closes it, and focus goes back. */
export const Default: Story = {
  render: () => <SheetExample />,
  play: async ({ canvas }) => {
    const opener = canvas.getByRole('button', { name: 'Open sheet' });
    await userEvent.click(opener);
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await expect(sheet).toHaveAttribute('open');
    // Focus starts on the title.
    await expect(within(sheet).getByRole('heading')).toHaveFocus();
    await settled(sheet);

    // The title is an h2 sized like a Heading 4.
    const title = within(sheet).getByRole('heading', { level: 2 });
    const heading4 = document.createElement('h4');
    document.body.append(heading4);
    await expect(getComputedStyle(title).fontSize).toBe(
      getComputedStyle(heading4).fontSize
    );
    heading4.remove();

    // Pinned to the bottom edge, full width.
    const sheetRect = sheet.getBoundingClientRect();
    await expect(Math.round(sheetRect.bottom)).toBe(window.innerHeight);
    await expect(Math.round(sheetRect.width)).toBe(window.innerWidth);

    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }));
    await expect(sheet).not.toHaveAttribute('open');
    await expect(opener).toHaveFocus();

    // Escape: the browser fires "cancel" on the dialog, and the sheet asks
    // to close. Dispatched directly, because a simulated Escape key only
    // sometimes triggers the browser's own cancel, which made this flaky.
    await userEvent.click(opener);
    const cancel = new Event('cancel', { cancelable: true });
    sheet.dispatchEvent(cancel);
    await expect(cancel.defaultPrevented).toBe(true);
    await expect(sheet).not.toHaveAttribute('open');
    await expect(opener).toHaveFocus();

    // Opened from the keyboard, focus starts on the title too.
    await userEvent.keyboard('{Enter}');
    await expect(sheet).toHaveAttribute('open');
    await expect(within(sheet).getByRole('heading')).toHaveFocus();
    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }));
    await expect(sheet).not.toHaveAttribute('open');

    // A tap on the backdrop: the <dialog> itself, outside the panel.
    await userEvent.click(opener);
    await userEvent.click(sheet);
    await expect(sheet).not.toHaveAttribute('open');
  },
};

/** Taps inside the sheet don't close it. */
export const TapInside: Story = {
  args: { isOpen: true, children: <p>Tapping this text does nothing.</p> },
  play: async ({ args, canvas }) => {
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await userEvent.click(canvas.getByText('Tapping this text does nothing.'));
    await userEvent.click(within(sheet).getByRole('heading'));
    await expect(args.onRequestClose).not.toHaveBeenCalled();
  },
};

/** Slides down from the top edge. */
export const Top: Story = {
  render: () => <SheetExample side="top" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    await expect(Math.round(sheet.getBoundingClientRect().top)).toBe(0);
  },
};

/** Slides in from the start edge (the left here), full height, e.g. for a navigation drawer. */
export const Start: Story = {
  render: () => <SheetExample side="start" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    const sheetRect = sheet.getBoundingClientRect();
    await expect(Math.round(sheetRect.left)).toBe(0);
    await expect(Math.round(sheetRect.top)).toBe(0);
    await expect(Math.round(sheetRect.height)).toBe(window.innerHeight);
    // 22rem wide, leaving the rest of the page showing.
    await expect(Math.round(sheetRect.width)).toBe(352);

    // Below the short content is still the sheet, not the backdrop.
    const hit = document.elementFromPoint(
      sheetRect.left + sheetRect.width / 2,
      sheetRect.bottom - 20
    );
    await expect(hit).not.toBe(sheet);
    await expect(sheet.contains(hit)).toBe(true);
  },
};

/** Slides in from the end edge (the right here). */
export const End: Story = {
  render: () => <SheetExample side="end" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    const sheetRect = sheet.getBoundingClientRect();
    await expect(Math.round(sheetRect.right)).toBe(window.innerWidth);
    await expect(Math.round(sheetRect.height)).toBe(window.innerHeight);

    await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
    await settled(sheet);
    await expect(sheet).not.toBeVisible();
  },
};

/** In a right-to-left page, start is the right edge. */
export const StartRightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <SheetExample side="start" />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    await expect(Math.round(sheet.getBoundingClientRect().right)).toBe(
      window.innerWidth
    );
  },
};

/** On a phone, a side sheet leaves a strip of the page showing. */
export const StartOnAPhone: Story = {
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  render: () => <SheetExample side="start" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    await expect(sheet.getBoundingClientRect().width).toBeLessThanOrEqual(
      window.innerWidth * 0.85 + 1
    );
  },
};

/** Drags from a point by a distance, with pointer events, as a finger would. */
function drag(
  element: Element,
  from: { x: number; y: number },
  by: { x: number; y: number }
) {
  const pointer = { pointerId: 1, bubbles: true, isPrimary: true, button: 0 };
  element.dispatchEvent(
    new PointerEvent('pointerdown', {
      ...pointer,
      clientX: from.x,
      clientY: from.y,
    })
  );
  const steps = 5;
  for (let step = 1; step <= steps; step++) {
    element.dispatchEvent(
      new PointerEvent('pointermove', {
        ...pointer,
        clientX: from.x + (by.x * step) / steps,
        clientY: from.y + (by.y * step) / steps,
      })
    );
  }
  element.dispatchEvent(
    new PointerEvent('pointerup', {
      ...pointer,
      clientX: from.x + by.x,
      clientY: from.y + by.y,
    })
  );
}

/** Drag the header down to close a bottom sheet. A short drag slides back. */
export const SwipeToClose: Story = {
  render: () => <SheetExample />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    const title = within(sheet).getByRole('heading', { name: 'Share project' });
    const header = title.parentElement!;
    const headerRect = header.getBoundingClientRect();
    const start = { x: headerRect.left + 40, y: headerRect.top + 10 };

    // A short drag: it stays open and slides back.
    drag(header, start, { x: 0, y: 10 });
    await settled(sheet);
    await expect(sheet).toHaveAttribute('open');
    await expect(sheet.style.translate).toBe('');

    // Dragging up does nothing: it only moves towards its edge.
    drag(header, start, { x: 0, y: -200 });
    await settled(sheet);
    await expect(sheet).toHaveAttribute('open');

    // Far enough down: it closes, and focus goes back.
    drag(header, start, { x: 0, y: sheet.getBoundingClientRect().height / 2 });
    await settled(sheet);
    await expect(sheet).not.toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'Open sheet' })
    ).toHaveFocus();
  },
};

/** While dragged, the sheet follows the pointer. */
export const SwipeFollowsPointer: Story = {
  render: () => <SheetExample />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    const header = within(sheet).getByRole('heading').parentElement!;
    const headerRect = header.getBoundingClientRect();
    const pointer = { pointerId: 1, bubbles: true, isPrimary: true, button: 0 };
    header.dispatchEvent(
      new PointerEvent('pointerdown', {
        ...pointer,
        clientX: headerRect.left + 40,
        clientY: headerRect.top + 10,
      })
    );
    header.dispatchEvent(
      new PointerEvent('pointermove', {
        ...pointer,
        clientX: headerRect.left + 40,
        clientY: headerRect.top + 40,
      })
    );
    await expect(sheet.style.translate).toBe('0px 30px');
    await expect(sheet).toHaveAttribute('data-dragging');
    header.dispatchEvent(new PointerEvent('pointercancel', pointer));
    await expect(sheet).not.toHaveAttribute('data-dragging');
  },
};

/** A start sheet closes by dragging towards the start edge. */
export const SwipeStartSheet: Story = {
  render: () => <SheetExample side="start" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    const header = within(sheet).getByRole('heading').parentElement!;
    const headerRect = header.getBoundingClientRect();
    drag(
      header,
      { x: headerRect.left + 100, y: headerRect.top + 10 },
      { x: -200, y: 0 }
    );
    await settled(sheet);
    await expect(sheet).not.toBeVisible();
  },
};

/** Dragging that starts on the close button is a click, not a swipe. */
export const SwipeIgnoresCloseButton: Story = {
  render: () => <SheetExample />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    const close = within(sheet).getByRole('button', { name: 'Close' });
    const closeRect = close.getBoundingClientRect();
    drag(
      close,
      { x: closeRect.left + 5, y: closeRect.top + 5 },
      { x: 0, y: 300 }
    );
    await expect(sheet).not.toHaveAttribute('data-dragging');
    await expect(sheet.style.translate).toBe('');
  },
};

/** Long content scrolls inside the sheet, which leaves a strip of the page showing. */
export const LongContent: Story = {
  render: () => <SheetExample paragraphs={20} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    await expect(sheet.getBoundingClientRect().height).toBeLessThanOrEqual(
      window.innerHeight * 0.85 + 1
    );
    const panel = sheet.firstElementChild as HTMLElement;
    await expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
  },
};

/** On a phone-sized screen. */
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  render: () => <SheetExample />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    const sheet = canvas.getByRole('dialog', { name: 'Share project' });
    await settled(sheet);
    await expect(Math.round(sheet.getBoundingClientRect().width)).toBe(
      window.innerWidth
    );
  },
};
