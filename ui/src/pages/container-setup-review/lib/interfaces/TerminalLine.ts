// A line in the stand-in for the other computer's terminal: a command run there, or what
// it printed.
export interface TerminalLine {
  kind: 'command' | 'output';
  text: string;
}
