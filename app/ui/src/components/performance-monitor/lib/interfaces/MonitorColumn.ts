import type { ReactNode } from 'react';
import type { ColumnWidth } from '../column-width/columnWidth.ts';

// A column of a table on the Performance page: its header, what each row shows in it,
// and its width (see ColumnWidth), or none for the column that takes the rest.
export interface MonitorColumn<Row> {
  header: string;
  cell: (row: Row) => ReactNode;
  width?: ColumnWidth;
}
