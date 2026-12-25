import type { ClaudeCli } from '../../claude-cli/claudeCli.ts';

// Where the host server keeps its processes, and how it runs them (see processes.ts).
export interface ProcessesOptions {
  // The folder the processes' files are kept in, made if it isn't there.
  dataDir: string;
  // The claude each process runs: the one that's installed, unless a test gives another,
  // such as the mock.
  claude?: ClaudeCli;
  // The program a process whose links the app opens is given as its browser, which hands
  // them to the server (see openedLink.ts): the container's, unless another is given, as a
  // Linux host has its own.
  browser?: string;
  // Told what happens, for the server's log.
  log?: (message: string) => void;
}
