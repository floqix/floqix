import type { ReactNode } from 'react';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import type { MonitorColumnWidthClasses } from '@/components/performance-monitor/lib/interfaces/MonitorColumnWidthClasses';

// The widths a column can have (see MonitorColumn), in px, each with the class that sets
// it, written out in full for Tailwind.
const COLUMN_WIDTHS: MonitorColumnWidthClasses = {
  64: 'w-16',
  72: 'w-18',
  80: 'w-20',
  96: 'w-24',
  160: 'w-40',
  176: 'w-44',
};

// The room at the sides of a cell, more at the card's edges.
const EDGES = 'px-3 first:pl-4 last:pr-4';

// The least the column that takes the rest gets, in px: room for a process's name, with
// the 28px around it, and no more than lets the Processes section's table fit the
// narrowest window without scrolling.
const REST_LEAST_WIDTH = 130;

// A table in a section's card on the Performance page (see CardSection), with its
// columns (see MonitorColumn), a row for each of rows, keyed by rowKey, and what it says
// when there are none (empty). In a card too narrow for its columns, as in a narrow
// window, it keeps their widths and scrolls sideways, as a wide table in a reply does.
//
// Its look: 12px text, the column headers medium and grey, 12px above them and 8px below,
// over a hairline, then the rows, 10px above and below and parted by hairlines, every
// column left-aligned, figures too, 12px apart, the first and last 16px in from the
// card's edges.
interface MonitorTableProps<Row> {
  label: string;
  columns: MonitorColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  empty?: ReactNode;
}

export function MonitorTable<Row>({ label, columns, rows, rowKey, empty }: MonitorTableProps<Row>) {
  if (rows.length === 0 && empty) return <p className="px-4 py-2.5 text-control text-muted-foreground">{empty}</p>;
  const leastWidth = columns.reduce((sum, column) => sum + (column.width ?? REST_LEAST_WIDTH), 0);
  return (
    <div className="overflow-x-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <table aria-label={label} style={{ minWidth: leastWidth }} className="w-full table-fixed border-collapse text-small tabular-nums">
        <colgroup>
          {columns.map((column) => (
            <col key={column.header} className={column.width ? COLUMN_WIDTHS[column.width] : undefined} />
          ))}
        </colgroup>
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            {columns.map((column) => (
              <th key={column.header} scope="col" className={`pt-3 pb-2 text-left font-medium ${EDGES}`}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr+tr]:border-t [&>tr+tr]:border-border">
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td key={column.header} className={`py-2.5 align-top break-words text-foreground ${EDGES}`}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
