import { useSyncExternalStore } from 'react';

// The origin doesn't change while the page is open.
const subscribeToNothing = () => () => {};

/**
 * The page's origin, such as https://example.com. Null on the server and
 * while hydrating, so the first browser render matches the server's HTML.
 */
export function usePageOrigin() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => window.location.origin,
    () => null
  );
}
