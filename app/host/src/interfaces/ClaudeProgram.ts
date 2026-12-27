import type { EnvironmentVariables } from './EnvironmentVariables.ts';

// The claude that the host server on the local machine runs for a process: its program, a path or a name to find
// on the PATH, and the whole environment it runs in.
export interface ClaudeProgram {
  program: string;
  env: EnvironmentVariables;
}
