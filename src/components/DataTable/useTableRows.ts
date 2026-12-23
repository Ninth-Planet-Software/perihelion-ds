import { useMemo, useState } from 'react';

export type SortDirection = 'ascending' | 'descending';

export interface SortState {
  key: string;
  direction: SortDirection;
}

interface UseTableRowsOptions<Row> {
  rows: Row[];
  /** Gives the value to sort by for a column key, or undefined if it can't sort. */
  sortValueFor: (key: string) => ((row: Row) => string | number) | undefined;
  defaultSort?: SortState;
  pageSize: number;
}

/** Sorting and paging for a table: the rows to show, and the controls' state. */
export function useTableRows<Row>({
  rows,
  sortValueFor,
  defaultSort,
  pageSize,
}: UseTableRowsOptions<Row>) {
  const [sort, setSort] = useState<SortState | undefined>(defaultSort);
  const [page, setPage] = useState(0);

  // New rows (after a filter or reload) start again from the first page.
  // Set during render, not in an effect, to skip an extra render.
  const [previousRows, setPreviousRows] = useState(rows);
  if (rows !== previousRows) {
    setPreviousRows(rows);
    setPage(0);
  }

  const sortedRows = useMemo(() => {
    const sortValue = sort ? sortValueFor(sort.key) : undefined;
    if (!sort || !sortValue) {
      return rows;
    }
    const multiplier = sort.direction === 'ascending' ? 1 : -1;
    return [...rows].sort((first, second) => {
      const firstValue = sortValue(first);
      const secondValue = sortValue(second);
      if (typeof firstValue === 'string' && typeof secondValue === 'string') {
        return firstValue.localeCompare(secondValue) * multiplier;
      }
      if (firstValue < secondValue) return -multiplier;
      if (firstValue > secondValue) return multiplier;
      return 0;
    });
  }, [rows, sort, sortValueFor]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const firstIndex = page * pageSize;
  const pageRows = sortedRows.slice(firstIndex, firstIndex + pageSize);

  /** Sorts by a column: ascending first, then toggling. Back to the first page. */
  const sortBy = (key: string) => {
    setSort((current) => ({
      key,
      direction:
        current?.key === key && current.direction === 'ascending'
          ? 'descending'
          : 'ascending',
    }));
    setPage(0);
  };

  return {
    sort,
    sortBy,
    page,
    setPage,
    pageCount,
    pageRows,
    firstIndex,
  };
}
