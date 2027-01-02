// How a program that a test ran ended (see Programs): its exit code, left out when a
// signal terminated it, and what it printed, on stdout and stderr, in the order it came.
export interface ProgramResult {
  exitCode?: number;
  printed: string;
}
