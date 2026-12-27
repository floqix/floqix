// A width a column of a table on the Performance page can have (see MonitorColumn), one of
// those MonitorTable draws: its px, and the class that sets it, written out in full, as
// Tailwind only finds those.
export abstract class ColumnWidth {
  abstract readonly px: number;
  abstract readonly className: string;
}
