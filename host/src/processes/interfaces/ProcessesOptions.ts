// Where the host server keeps its processes, and how it runs them (see processes.ts).
export interface ProcessesOptions {
  // The folder the processes' files are kept in, made if it isn't there.
  dataDir: string;
  // The program each process runs, claude unless a test gives another, and arguments
  // that go before the app's.
  command?: string;
  commandArgs?: string[];
  // Told what happens, for the server's log.
  log?: (message: string) => void;
}
