import * as React from 'react';

export function getChildFromChildren(
  children: React.ReactNode,
  displayName: string
): React.ReactNode {
  return (
    React.Children.toArray(children).find((child) => {
      if (React.isValidElement(child)) {
        const type = child.type as { displayName?: string };
        return type.displayName === displayName;
      }
      return false;
    }) ?? null
  );
}
