import type { ChildProcess } from 'node:child_process';

// Why a one-off claude didn't answer all it was asked (see OneOffClaude.ask): it had no more
// time (late); it couldn't start (error, whose code is ENOENT when claude isn't installed); or
// it ended first, with its exit code (code), as Node gives a child process's, the end of what
// it said on stderr, and why it said a turn failed (failure), if it did, such as for a session
// to resume that isn't there. It has just one of late, error and code, and stderr and failure
// only with code.
export interface OneOffProblem {
  late?: true;
  error?: NodeJS.ErrnoException;
  code?: ChildProcess['exitCode'];
  stderr?: string;
  failure?: string;
}
