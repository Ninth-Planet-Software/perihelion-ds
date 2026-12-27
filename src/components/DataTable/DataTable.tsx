import { useCallback, useId } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import clsx from 'clsx';
import styles from './DataTable.module.css';
import { Button } from '@components/Button/Button';
import { Icon } from '@components/Icon/Icon';
import { useTableRows, type SortState } from './useTableRows';

export type DataTableBreakpoint = 'sm' | 'md' | 'lg';

export interface DataTableColumn<Row> {
  /** Unique within the table. Names the column for sorting. */
  key: string;
  header: React.ReactNode;
  /** The cell's content for a row. */
  render: (row: Row) => React.ReactNode;
  /** Makes the column sortable, by the value this returns. */
  sortValue?: (row: Row) => string | number;
  /**
   * Hides the column when the table's container is narrower than this:
   * sm 30rem, md 40rem, lg 55rem. Leave out the key columns.
   */
  hideBelow?: DataTableBreakpoint;
  /** end for numbers, so the digits line up. */
  align?: 'start' | 'end';
  /** This column's cells name their rows, e.g. a name column. */
  isRowHeader?: boolean;
}

interface DataTableProps<Row> {
  /** Names the table. Shown above it unless captionHidden. */
  caption: React.ReactNode;
  captionHidden?: boolean;
  rows: Row[];
  columns: DataTableColumn<Row>[];
  /** A stable, unique key for each row, such as its id. */
  getRowKey: (row: Row) => string | number;
  defaultSort?: SortState;
  /** Rows per page. Default 10. Pages appear only when there are more rows. */
  pageSize?: number;
  /** Shown when there are no rows. */
  emptyMessage?: React.ReactNode;
}

const hideBelowClassNames: Record<DataTableBreakpoint, string> = {
  sm: styles.dataTableHideBelowSm,
  md: styles.dataTableHideBelowMd,
  lg: styles.dataTableHideBelowLg,
};

/**
 * A table of rows with sortable columns, paging, and columns that hide as
 * the space narrows. Scrolls sideways if it still doesn't fit.
 */
function DataTable<Row>({
  caption,
  captionHidden = false,
  rows,
  columns,
  getRowKey,
  defaultSort,
  pageSize = 10,
  emptyMessage = 'Nothing to show yet.',
}: DataTableProps<Row>) {
  const captionId = useId();
  const sortValueFor = useCallback(
    (key: string) => columns.find((column) => column.key === key)?.sortValue,
    [columns]
  );
  const { sort, sortBy, page, setPage, pageCount, pageRows, firstIndex } =
    useTableRows({ rows, sortValueFor, defaultSort, pageSize });

  const cellClass = (column: DataTableColumn<Row>) =>
    clsx(column.hideBelow && hideBelowClassNames[column.hideBelow], {
      [styles.dataTableAlignEnd]: column.align === 'end',
    });

  const sortIconFor = (key: string) => {
    if (sort?.key !== key) return ArrowUpDown;
    return sort.direction === 'ascending' ? ArrowUp : ArrowDown;
  };

  return (
    <div className={styles.dataTable}>
      {/* Focusable, so keyboard users can scroll it when it's too wide. */}
      <div
        className={styles.dataTableScroller}
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
      >
        <table className={styles.dataTableTable}>
          <caption
            id={captionId}
            className={clsx(styles.dataTableCaption, {
              'visually-hidden': captionHidden,
            })}
          >
            {caption}
          </caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cellClass(column)}
                  aria-sort={
                    column.sortValue
                      ? sort?.key === column.key
                        ? sort.direction
                        : 'none'
                      : undefined
                  }
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      className={styles.dataTableSortButton}
                      onClick={() => sortBy(column.key)}
                    >
                      {column.header}
                      <Icon icon={sortIconFor(column.key)} size="sm" />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className={styles.dataTableEmpty}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr key={getRowKey(row)}>
                  {columns.map((column) =>
                    column.isRowHeader ? (
                      <th
                        key={column.key}
                        scope="row"
                        className={cellClass(column)}
                      >
                        {column.render(row)}
                      </th>
                    ) : (
                      <td key={column.key} className={cellClass(column)}>
                        {column.render(row)}
                      </td>
                    )
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <nav className={styles.dataTablePages} aria-label="Table pages">
          <Button onClick={() => setPage(page - 1)} disabled={page === 0}>
            Previous
          </Button>
          <p aria-live="polite">
            {firstIndex + 1}–{firstIndex + pageRows.length} of {rows.length}
          </p>
          <Button
            onClick={() => setPage(page + 1)}
            disabled={page >= pageCount - 1}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}

export { DataTable };
