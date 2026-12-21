/**
 * Hidden text that tells screen reader users a link opens a new tab. Goes
 * inside the link, so it becomes part of the link's name.
 */
function NewTabNotice() {
  return <span className="visually-hidden"> (opens in a new tab)</span>;
}

export { NewTabNotice };
