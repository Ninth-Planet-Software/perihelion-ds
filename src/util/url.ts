// Stands in for the page's origin on the server, where there's no page.
const serverOrigin = 'http://server.invalid';

/**
 * Whether a URL goes to another site: http or https, with an origin other
 * than the page's. Paths (/blog/my-post), relative URLs and same-origin URLs
 * are internal, and so are other schemes, such as mailto:. Pass null for
 * pageOrigin where it isn't known, as on the server: every absolute http
 * URL is external then.
 */
export function isExternalUrl(url: string, pageOrigin: string | null): boolean {
  const base = pageOrigin ?? serverOrigin;
  let parsed: URL;
  try {
    parsed = new URL(url, base);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return false;
  }
  return parsed.origin !== new URL(base).origin;
}
