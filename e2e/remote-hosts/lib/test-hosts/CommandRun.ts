// How the app's command went on a host, for the person who ran it there (see TestHost.run):
// its exit code, if it has one, and the last line it left in their terminal, which says that it worked, or
// what went wrong.
export interface CommandRun {
  exitCode?: number;
  said: string;
}
