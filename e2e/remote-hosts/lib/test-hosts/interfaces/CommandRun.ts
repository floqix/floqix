// How the app's command went on a host, for the person who ran it there (see TestHost.run):
// its exit code, and the last line it left in their terminal, which says that it worked, or
// what went wrong.
export interface CommandRun {
  exitCode: number | null;
  said: string;
}
