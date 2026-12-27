import { useRef } from 'react';
import type { SheetSide } from './Sheet';

/** Close once dragged this share of the sheet's size towards its edge. */
const closeDistanceShare = 0.25;
/** Or when flicked: let go moving at least this fast towards the edge, in
    px per ms, after moving at least flickDistance px, so a tap or a nudge
    never closes it. */
const closeVelocity = 0.5;
const flickDistance = 32;

interface DragState {
  pointerId: number;
  start: number;
  offset: number;
  lastPosition: number;
  lastTime: number;
  velocity: number;
}

/**
 * Drag a sheet towards its edge to close it, like a native sheet. Returns
 * pointer handlers for the drag area (the sheet's header). The sheet follows
 * the pointer; let go far enough or fast enough and it closes, otherwise it
 * slides back. It only moves towards its edge.
 */
export function useSheetSwipe(
  dialogRef: React.RefObject<HTMLDialogElement | null>,
  side: SheetSide,
  onClose: VoidFunction
) {
  const dragRef = useRef<DragState | null>(null);

  const isHorizontal = side === 'start' || side === 'end';

  // +1 when closing moves along the positive axis (down or right).
  const closingSign = () => {
    const dialog = dialogRef.current;
    const isRightToLeft =
      dialog !== null && getComputedStyle(dialog).direction === 'rtl';
    switch (side) {
      case 'bottom':
        return 1;
      case 'top':
        return -1;
      case 'start':
        return isRightToLeft ? 1 : -1;
      case 'end':
        return isRightToLeft ? -1 : 1;
    }
  };

  const positionOf = (event: React.PointerEvent) =>
    isHorizontal ? event.clientX : event.clientY;

  const setOffset = (offset: number) => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    const signed = offset * closingSign();
    dialog.style.translate = isHorizontal ? `${signed}px 0` : `0 ${signed}px`;
  };

  const endDrag = (shouldClose: boolean) => {
    const dialog = dialogRef.current;
    dragRef.current = null;
    if (!dialog) {
      return;
    }
    // Hand the position back to the stylesheet. With the transition back on,
    // it slides from where it was let go: closed, or back into place.
    delete dialog.dataset.dragging;
    dialog.style.removeProperty('translate');
    if (shouldClose) {
      onClose();
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    // Primary button only, and not on the close button or other controls.
    if (event.button !== 0 || (event.target as Element).closest('button')) {
      return;
    }
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Not an active pointer (e.g. a synthetic event); the drag still works
      // while the pointer stays over the drag area.
    }
    const position = positionOf(event);
    dragRef.current = {
      pointerId: event.pointerId,
      start: position,
      offset: 0,
      lastPosition: position,
      lastTime: event.timeStamp,
      velocity: 0,
    };
    if (dialogRef.current) {
      dialogRef.current.dataset.dragging = 'true';
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const position = positionOf(event);
    const sign = closingSign();
    // Only towards the edge: dragging the other way holds it in place.
    drag.offset = Math.max(0, (position - drag.start) * sign);
    const elapsed = event.timeStamp - drag.lastTime;
    if (elapsed > 0) {
      drag.velocity = ((position - drag.lastPosition) * sign) / elapsed;
    }
    drag.lastPosition = position;
    drag.lastTime = event.timeStamp;
    setOffset(drag.offset);
  };

  const onPointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const dialog = dialogRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !dialog) {
      return;
    }
    const rect = dialog.getBoundingClientRect();
    const size = isHorizontal ? rect.width : rect.height;
    const shouldClose =
      drag.offset > size * closeDistanceShare ||
      (drag.offset >= flickDistance && drag.velocity > closeVelocity);
    endDrag(shouldClose);
  };

  const onPointerCancel = () => {
    if (dragRef.current) {
      endDrag(false);
    }
  };

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}
