import type { ReactNode } from 'react';

// A column of a table on the Performance page: its heading, what each row shows in it,
// and its width in px, one of those MonitorTable draws (see COLUMN_WIDTHS there), or
// none for the column that takes the rest.
export interface MonitorColumn<Row> {
  header: string;
  cell: (row: Row) => ReactNode;
  width?: 64 | 72 | 80 | 96 | 160 | 176;
}
