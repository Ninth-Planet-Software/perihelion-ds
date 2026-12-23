import { createContext, useContext } from 'react';
import type { LinkComponentType } from '@util/linkComponent';

interface NavContextValue {
  linkComponent: LinkComponentType;
  /** Icon-only links, with their text in tooltips. */
  isCollapsed: boolean;
}

/** Lets Nav hand its link component to every Nav.Link inside it. */
export const NavContext = createContext<NavContextValue>({
  linkComponent: 'a',
  isCollapsed: false,
});

export function useNavContext() {
  return useContext(NavContext);
}
