export type NavCurrent = 'page' | 'section';

/**
 * Works out whether a nav link is the current page or the section the
 * current page is in. Home ('/') only matches itself; other links also
 * match the pages under them: /blog matches /blog/my-post, not /blogroll.
 */
export function navCurrent(
  pathname: string,
  href: string
): NavCurrent | undefined {
  const trimmedPath = trimTrailingSlash(pathname);
  const trimmedHref = trimTrailingSlash(href);
  if (trimmedPath === trimmedHref) return 'page';
  if (trimmedHref !== '/' && trimmedPath.startsWith(`${trimmedHref}/`)) {
    return 'section';
  }
  return undefined;
}

function trimTrailingSlash(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}
