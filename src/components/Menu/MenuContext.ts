import { createContext, useContext } from 'react';
import type { LinkComponentType } from '@util/linkComponent';

interface MenuContextValue {
  linkComponent: LinkComponentType;
}

/** Lets Menu hand its link component to every Menu.Link inside it. */
export const MenuContext = createContext<MenuContextValue>({
  linkComponent: 'a',
});

export function useMenuContext() {
  return useContext(MenuContext);
}

interface MenuRadioGroupContextValue {
  value: string;
  onChange: (value: string) => void;
}

/** Lets Menu.RadioGroup tell each Menu.Radio whether it's the chosen one. */
export const MenuRadioGroupContext =
  createContext<MenuRadioGroupContextValue | null>(null);

export function useMenuRadioGroup() {
  const group = useContext(MenuRadioGroupContext);
  if (!group) {
    throw new Error('Menu.Radio must be inside a Menu.RadioGroup.');
  }
  return group;
}
