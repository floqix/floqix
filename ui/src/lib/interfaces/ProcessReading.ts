// One of the app's processes, as Electron counts them (see app.getAppMetrics): its
// process ID, its type as Electron names it ('Browser' for the main process, 'Tab' for
// a page, 'GPU', 'Utility' and so on) and its name, such as 'Network Service', or ''.
// cpu is how busy it was since the last reading, in percent of one of the computer's
// cores, so up to 100 times the cores; memory is how much of the computer's memory it
// holds (its working set), in bytes.
export interface ProcessReading {
  pid: number;
  type: string;
  name: string;
  cpu: number;
  memory: number;
}
