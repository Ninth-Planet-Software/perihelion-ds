import * as React from 'react';

// Flattens fragments so <><Modal.Title /><Modal.Content /></> finds the same
// children as passing them directly. React.Children.toArray alone treats a
// fragment as one opaque child.
function flattenChildren(children: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (
      React.isValidElement<{ children?: React.ReactNode }>(child) &&
      child.type === React.Fragment
    ) {
      return flattenChildren(child.props.children);
    }
    return [child];
  });
}

export function getChildFromChildren(
  children: React.ReactNode,
  displayName: string
): React.ReactNode {
  return (
    flattenChildren(children).find((child) => {
      if (React.isValidElement(child)) {
        const type = child.type as { displayName?: string };
        return type.displayName === displayName;
      }
      return false;
    }) ?? null
  );
}
