import { useMemo } from 'react';
import clsx, { type ClassValue } from 'clsx';

export const useClassNames = (
  baseClass: string,
  ...dynamicClasses: ClassValue[]
) => {
  return useMemo(() => {
    return clsx(baseClass, ...dynamicClasses);
  }, [baseClass, dynamicClasses]);
};
