import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** top and bottom flip if there isn't room; end sits beside the trigger. */
export type TooltipSide = 'top' | 'bottom' | 'end';

/** Keep tooltips at least this far from the edge of the viewport, in px. */
const viewportMargin = 8;

/**
 * Open state and event handlers for a tooltip. It shows on mouse hover and on
 * keyboard focus, stays open while the pointer is over the tooltip itself, and
 * Escape hides it (WCAG 1.4.13).
 */
export function useTooltip(preferredSide: TooltipSide) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  // Focus that follows a click shouldn't open the tooltip; only keyboard focus.
  const pointerPressedRef = useRef(false);

  const isOpen = (isHovered || isFocused) && !isDismissed;

  // Escape hides the tooltip without moving focus or the pointer.
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // Only this Escape press: an open dialog stays open.
        event.preventDefault();
        event.stopPropagation();
        setIsDismissed(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen]);

  // Flip to the other side, or slide sideways, to stay inside the viewport.
  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    if (!tooltip) {
      return;
    }
    tooltip.dataset.side = preferredSide;
    tooltip.style.setProperty('--tooltip-shift', '0px');
    // Beside the trigger, as in a narrow sidebar, there's room by design.
    if (!isOpen || preferredSide === 'end') {
      return;
    }

    const preferredRect = tooltip.getBoundingClientRect();
    if (preferredSide === 'top' && preferredRect.top < viewportMargin) {
      tooltip.dataset.side = 'bottom';
    } else if (
      preferredSide === 'bottom' &&
      preferredRect.bottom > window.innerHeight - viewportMargin
    ) {
      tooltip.dataset.side = 'top';
    }

    const placedRect = tooltip.getBoundingClientRect();
    const rightLimit = document.documentElement.clientWidth - viewportMargin;
    let shift = 0;
    if (placedRect.left < viewportMargin) {
      shift = viewportMargin - placedRect.left;
    } else if (placedRect.right > rightLimit) {
      shift = rightLimit - placedRect.right;
    }
    tooltip.style.setProperty('--tooltip-shift', `${shift}px`);
  }, [isOpen, preferredSide]);

  const anchorHandlers = {
    onPointerEnter: (event: React.PointerEvent) => {
      // A tap fires enter and leave together, so touch only uses focus.
      if (event.pointerType !== 'touch') {
        setIsHovered(true);
        setIsDismissed(false);
      }
    },
    onPointerLeave: () => setIsHovered(false),
    onPointerDown: () => {
      pointerPressedRef.current = true;
    },
    onFocus: () => {
      if (!pointerPressedRef.current) {
        setIsFocused(true);
        setIsDismissed(false);
      }
      pointerPressedRef.current = false;
    },
    onBlur: (event: React.FocusEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        setIsFocused(false);
      }
    },
  };

  return { isOpen, tooltipRef, anchorHandlers };
}
