import type { Empty, Signal } from '../protocol.ts';
import type { ProcessInfo } from './ProcessInfo.ts';
import type { ProcessState } from './ProcessState.ts';

// Each request, by its method: what it takes (params) and what it answers (result).
export interface Requests {
  // Says which protocol the app speaks (see Protocol.PROTOCOL). It comes before any
  // other request.
  hello: { params: { protocol: number }; result: { protocol: number } };
  // Starts claude with args in the folder cwd, as a new process with the given name. The
  // connection gets its events from the first on, as if it had attached.
  start: { params: { process: string; args: string[]; cwd: string }; result: ProcessState };
  // Sends the connection the process's events after the one numbered after: those it
  // has had at once, just after the answer, and then each as it comes.
  attach: { params: { process: string; after: number }; result: ProcessState };
  // Stops sending the connection the process's events.
  detach: { params: { process: string }; result: Empty };
  // Writes data to the process's input, as its input numbered input, which is the one
  // after the last written. An input already written is passed over, as the app sends
  // again what it isn't sure arrived.
  write: { params: { process: string; input: number; data: string }; result: Empty };
  // Ends the process's input, as its input numbered input (see write).
  end: { params: { process: string; input: number }; result: Empty };
  // Sends the process a signal, SIGTERM unless another is given.
  kill: { params: { process: string; signal?: Signal }; result: Empty };
  // Every process the server has a record of, running or ended, the oldest first.
  list: { params: Empty; result: { processes: ProcessInfo[] } };
  // Deletes the record of a process that has ended.
  forget: { params: { process: string }; result: Empty };
}
