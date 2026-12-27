import { useEffect, useId, useState } from 'react';

interface UseComboboxOptions {
  /** How many items the list shows now: matching options, plus "Add" if offered. */
  itemCount: number;
  /** Called with the index of the item chosen by Enter. */
  onChoose: (index: number) => void;
}

/**
 * Open state, the highlighted item and the keyboard for a WAI-ARIA
 * combobox with a list. Focus stays in the input; aria-activedescendant
 * points at the highlighted item.
 */
export function useCombobox({ itemCount, onChoose }: UseComboboxOptions) {
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const isShowing = isOpen && itemCount > 0;
  const optionId = (index: number) => `${listId}-option-${index}`;

  // Keep the highlighted item in view as the arrow keys move through a long list.
  useEffect(() => {
    if (isShowing && activeIndex >= 0) {
      document
        .getElementById(`${listId}-option-${activeIndex}`)
        ?.scrollIntoView({ block: 'nearest' });
    }
  }, [isShowing, activeIndex, listId]);

  const close = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };

  /** After typing: show the list with nothing highlighted. */
  const openFresh = () => {
    setIsOpen(true);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!isShowing) {
          setIsOpen(true);
          setActiveIndex(itemCount > 0 ? 0 : -1);
        } else {
          setActiveIndex((index) => Math.min(index + 1, itemCount - 1));
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!isShowing) {
          setIsOpen(true);
          setActiveIndex(itemCount - 1);
        } else {
          setActiveIndex((index) => Math.max(index - 1, 0));
        }
        break;
      case 'Enter':
        if (isShowing && activeIndex >= 0) {
          event.preventDefault();
          onChoose(activeIndex);
          close();
        }
        break;
      case 'Escape':
        if (isShowing) {
          event.preventDefault();
          close();
        }
        break;
    }
  };

  return {
    listId,
    optionId,
    isShowing,
    activeIndex,
    setActiveIndex,
    openFresh,
    close,
    handleKeyDown,
  };
}
