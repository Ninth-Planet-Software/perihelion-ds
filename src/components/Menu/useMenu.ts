import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

type FocusTarget = 'first' | 'last';

/** Keep the menu at least this far from the edge of the viewport, in px. */
const viewportMargin = 8;

const menuItemSelector = '[role="menuitem"], [role="menuitemradio"]';

/**
 * Open state, focus and keyboard handling for a menu button, following the
 * WAI-ARIA menu button pattern: arrow keys, Home, End and typing a letter move
 * between items; Escape and Tab close the menu and return focus to the button.
 *
 * sheetRef is the Sheet the items are in on phones, if any: taps inside it,
 * such as on its title, don't count as outside the menu.
 *
 * inPopover: the menu is a manual popover, shown in the top layer so a
 * parent's overflow can't clip it, and placed beside the button here.
 */
export function useMenu(
  sheetRef?: React.RefObject<HTMLDialogElement | null>,
  inPopover = false
) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // Which item gets focus when the menu opens.
  const focusTargetRef = useRef<FocusTarget>('first');

  const menuItems = useCallback(
    () =>
      Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>(menuItemSelector) ?? []
      ),
    []
  );

  const openMenu = (focusTarget: FocusTarget) => {
    focusTargetRef.current = focusTarget;
    setIsOpen(true);
  };

  const closeMenu = useCallback((returnFocus: boolean) => {
    setIsOpen(false);
    if (returnFocus) {
      buttonRef.current?.focus();
    }
  }, []);

  // Places the popover below the button, lined up with its start edge. If
  // it would leave the viewport, it flips above or lines up with the end.
  // data-side and data-align record the choice.
  const placeMenu = useCallback(() => {
    const menu = menuRef.current;
    const button = buttonRef.current;
    if (!inPopover || !menu || !button) {
      return;
    }
    delete menu.dataset.side;
    delete menu.dataset.align;
    const buttonRect = button.getBoundingClientRect();
    menu.style.setProperty('--menu-button-width', `${buttonRect.width}px`);
    const menuRect = menu.getBoundingClientRect();
    const gap =
      parseFloat(getComputedStyle(document.documentElement).fontSize) / 4;
    const isRightToLeft = getComputedStyle(button).direction === 'rtl';

    const spaceBelow = window.innerHeight - buttonRect.bottom;
    const fitsBelow =
      buttonRect.bottom + gap + menuRect.height <=
      window.innerHeight - viewportMargin;
    const onTop = !fitsBelow && buttonRect.top > spaceBelow;

    const startLeft = isRightToLeft
      ? buttonRect.right - menuRect.width
      : buttonRect.left;
    const endLeft = isRightToLeft
      ? buttonRect.left
      : buttonRect.right - menuRect.width;
    const fitsAtStart = isRightToLeft
      ? startLeft >= viewportMargin
      : startLeft + menuRect.width <= window.innerWidth - viewportMargin;

    if (onTop) {
      menu.dataset.side = 'top';
    }
    if (!fitsAtStart) {
      menu.dataset.align = 'end';
    }
    const top = onTop
      ? buttonRect.top - gap - menuRect.height
      : buttonRect.bottom + gap;
    menu.style.setProperty('--menu-top', `${top}px`);
    menu.style.setProperty(
      '--menu-left',
      `${fitsAtStart ? startLeft : endLeft}px`
    );
  }, [inPopover]);

  // On opening: show the popover, place it, then focus the first or last
  // item. On closing: hide it.
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) {
      return;
    }
    const isShowing = inPopover && menu.matches(':popover-open');
    if (!isOpen) {
      if (isShowing) {
        menu.hidePopover();
      }
      return;
    }
    if (inPopover && !isShowing) {
      menu.showPopover();
    }
    placeMenu();

    const items = menuItems();
    const target =
      focusTargetRef.current === 'last' ? items[items.length - 1] : items[0];
    target?.focus();
  }, [isOpen, inPopover, menuItems, placeMenu]);

  // The popover is fixed to the viewport, so it follows the button when the
  // page scrolls or resizes.
  useEffect(() => {
    if (!isOpen || !inPopover) {
      return;
    }
    window.addEventListener('scroll', placeMenu, true);
    window.addEventListener('resize', placeMenu);
    return () => {
      window.removeEventListener('scroll', placeMenu, true);
      window.removeEventListener('resize', placeMenu);
    };
  }, [isOpen, inPopover, placeMenu]);

  // A press anywhere outside the button and menu closes it. Focus stays
  // wherever the press put it.
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      const sheet = sheetRef?.current;
      // A target of the sheet's <dialog> itself is its backdrop: outside.
      const isInSheet = sheet && target !== sheet && sheet.contains(target);
      if (
        menuRef.current?.contains(target) ||
        buttonRef.current?.contains(target) ||
        isInSheet
      ) {
        return;
      }
      setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen, sheetRef]);

  const handleButtonClick = () => {
    if (isOpen) {
      closeMenu(false);
    } else {
      openMenu('first');
    }
  };

  // Enter and Space open the menu through the button's click.
  const handleButtonKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openMenu('first');
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu('last');
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent) => {
    const items = menuItems();
    if (items.length === 0) {
      return;
    }
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    const focusItem = (index: number) =>
      items[(index + items.length) % items.length].focus();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusItem(currentIndex + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusItem(currentIndex < 0 ? -1 : currentIndex - 1);
        break;
      case 'Home':
        event.preventDefault();
        focusItem(0);
        break;
      case 'End':
        event.preventDefault();
        focusItem(items.length - 1);
        break;
      case 'Escape':
        // Only the menu closes: a dialog it's in stays open.
        event.preventDefault();
        event.stopPropagation();
        closeMenu(true);
        break;
      case 'Tab':
        // Focus goes back to the button, and Tab carries on from there.
        closeMenu(true);
        break;
      default:
        if (
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          focusItemStartingWith(items, currentIndex, event.key);
        }
    }
  };

  // Choosing any item closes the menu. The item's own click runs first.
  const handleMenuClick = (event: React.MouseEvent) => {
    if ((event.target as Element).closest(menuItemSelector)) {
      closeMenu(true);
    }
  };

  return {
    isOpen,
    closeMenu,
    buttonRef,
    menuRef,
    handleButtonClick,
    handleButtonKeyDown,
    handleMenuKeyDown,
    handleMenuClick,
  };
}

/** Typeahead: the next item, after the focused one, whose text starts with the letter typed. */
function focusItemStartingWith(
  items: HTMLElement[],
  currentIndex: number,
  character: string
) {
  const lowerCharacter = character.toLowerCase();
  for (let offset = 1; offset <= items.length; offset++) {
    const item = items[(currentIndex + offset) % items.length];
    if (item.textContent?.trim().toLowerCase().startsWith(lowerCharacter)) {
      item.focus();
      return;
    }
  }
}
