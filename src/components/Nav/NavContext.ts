import { createContext, useContext } from 'react';
import type { LinkComponentType } from '@util/linkComponent';

interface NavContextValue {
  linkComponent: LinkComponentType;
}

/** Lets Nav hand its link component to every Nav.Link inside it. */
export const NavContext = createContext<NavContextValue>({
  linkComponent: 'a',
});

export function useNavContext() {
  return useContext(NavContext);
}
