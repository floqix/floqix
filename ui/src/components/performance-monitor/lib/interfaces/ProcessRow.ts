// A row of the Performance page's table of processes (see ProcessesSection), one of the
// app's processes or a claude it started, with what runs under it: what tells it apart
// from the other rows (key), what it is (name), the line under that (detail), such as its
// process ID, how busy it was since the last reading, as a share of the whole computer,
// in percent (cpu), and the memory it holds, in bytes (memory).
export interface ProcessRow {
  key: string;
  name: string;
  detail: string;
  cpu: number;
  memory: number;
}
