import { createContext } from 'react';
import type { LinkComponentType } from '@util/linkComponent';

export interface CardLink {
  href: string;
  /** Another site: a plain <a> that opens in a new tab. */
  external: boolean;
  linkComponent: LinkComponentType;
}

/** A link card's URL, for Card.Title, which holds the link. */
export const CardLinkContext = createContext<CardLink | null>(null);
