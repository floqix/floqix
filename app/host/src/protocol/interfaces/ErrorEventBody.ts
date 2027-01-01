import type { ProcessEventBody } from './ProcessEventBody.ts';

// That a process couldn't start, or couldn't be sent a signal (type error), with Node's code
// for it, such as ENOENT when Claude Code isn't installed, which install in Requests does.
export interface ErrorEventBody extends ProcessEventBody {
  message: string;
  code?: string;
}
