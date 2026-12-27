import type { ChildProcess } from 'node:child_process';

// What came of running a command of Claude Code's (see ClaudeCommand.run): what it printed on
// stdout, all of it, and the end of all it said, on stdout and stderr (said), by the time it
// ended, with its exit code (code), as Node gives a child process's; or why it didn't end: it
// couldn't start (error, whose code is ENOENT when claude isn't installed), or it didn't end in
// time (late). It has just one of code, error and late.
export interface ClaudeCommandOutcome {
  stdout: string;
  said: string;
  code?: ChildProcess['exitCode'];
  error?: NodeJS.ErrnoException;
  late?: true;
}
