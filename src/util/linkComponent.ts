/**
 * Props a component passes to the link it renders. Router links, such as
 * Next.js Link or React Router's Link with a `to` wrapper, accept these.
 */
export interface LinkComponentProps {
  href: string;
  className?: string;
  'aria-current'?: 'page' | 'true';
  /** Set by Menu.Link: role="menuitem", and -1 so arrow keys move focus. */
  role?: string;
  tabIndex?: number;
  children: React.ReactNode;
}

/** A plain <a> by default; pass a router's link for client-side navigation. */
export type LinkComponentType = React.ElementType<LinkComponentProps>;
