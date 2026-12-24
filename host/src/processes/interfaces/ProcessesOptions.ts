// Where the host server keeps its processes, and how it runs them (see processes.ts).
export interface ProcessesOptions {
  // The folder the processes' files are kept in, made if it isn't there.
  dataDir: string;
  // The program each process runs, claude unless a test gives another, and arguments
  // that go before the app's.
  command?: string;
  commandArgs?: string[];
  // The program that installs Claude Code, and its arguments, Anthropic's installer unless a
  // test gives another (see claudeInstaller.ts).
  installer?: string[];
  // The program a process whose links the app opens is given as its browser, which hands
  // them to the server (see openedLink.ts): the container's, unless another is given, as a
  // Linux host has its own.
  browser?: string;
  // Told what happens, for the server's log.
  log?: (message: string) => void;
}
