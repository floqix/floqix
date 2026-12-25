// The claude that the local backend runs for a process: its program, a path or a name to find
// on the PATH, and the whole environment it runs in.
export interface ClaudeProgram {
  program: string;
  env: Record<string, string>;
}
