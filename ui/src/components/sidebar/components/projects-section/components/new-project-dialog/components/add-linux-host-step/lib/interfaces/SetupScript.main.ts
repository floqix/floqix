import type { ScriptName } from '../hostFiles.main.ts';

// One of the scripts that set a Linux host up (see HostFiles), as the app runs it there: its
// name, the shell command that is the whole of it, and what it reads on its standard input,
// if anything.
export interface SetupScript {
  name: ScriptName;
  command: string;
  input: string;
}
