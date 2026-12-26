import type { ReactNode } from 'react';
import { ColumnHiding, type HidingWidth } from '../lib/columnHiding';

// What a column says of a project (children), where its column header starts, in the middle of the
// row, whether it's plain text or has an icon. A span in the cell clips it, rather than the cell,
// as in the Tasks page's rows, which keeps the line under the row even. In a table narrower than
// hiddenBelow, it's hidden, with its column.
interface TableCellProps {
  hiddenBelow?: HidingWidth;
  children: ReactNode;
}

export function TableCell({ hiddenBelow, children }: TableCellProps) {
  return (
    <td className={`pr-2 pl-1.5 ${hiddenBelow ? ColumnHiding.CLASSES[hiddenBelow] : ''}`}>
      <span className="flex flex-col overflow-hidden">{children}</span>
    </td>
  );
}
