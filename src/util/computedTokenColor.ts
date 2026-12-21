/**
 * Resolves a colour custom property to the colour the browser computes for it,
 * in the current theme and brand. For story tests.
 */
export function computedTokenColor(propertyName: string): string {
  const probe = document.createElement('div');
  probe.style.color = `var(${propertyName})`;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}
