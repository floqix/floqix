// The host server's messages (see CLAUDE.md, beside src/), for the server and for the app,
// which talks to it. Each is one line of JSON, both ways, over whatever joins the two:
// `host-server connect`, which the container's SSH server runs for the app's key, or
// `docker exec -i floqix host-server connect` on the app's own computer.
//
// The app sends requests, { id, method, params }, and the server answers each, in the
// order they came, with { id, result } or { id, error: { message } }. What a process
// does comes as events, { method: 'event', params }, each numbered (seq), from 1 for each
// process. The server keeps every event on disk, so after a reconnect the app can ask for
// the ones it missed (see attach). What the app writes to a process is numbered too
// (input), so after a reconnect it can send again whatever it isn't sure arrived, and the
// server writes each just once.

// Changes whenever a message changes in a way the other side would misread. The app says
// which it speaks in hello, and the server takes requests only from an app that speaks
// its own.
export const PROTOCOL = 1;

// What can name a process: letters, digits, dots, dashes and underscores, starting with
// a letter or a digit, as the name is also that of the process's files on the host.
export const PROCESS_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

// The signals kill sends.
export const SIGNALS = ['SIGINT', 'SIGTERM', 'SIGKILL'] as const;
export type Signal = (typeof SIGNALS)[number];

export type Empty = Record<string, never>;

// Where a process has got to, as start and attach answer: how many events it has had
// (seq), the number of the last input written to it (input), and whether it's running.
export interface ProcessState {
  seq: number;
  input: number;
  running: boolean;
}

// How a process ended: its exit code, or the signal that ended it. lost is set when the
// server stopped without seeing it end, as when the container was killed, which ends
// every process in it.
export interface Exit {
  code: number | null;
  signal: string | null;
  lost?: true;
}

// A process as list gives it: its name, the arguments claude was started with and the
// folder it was started in, when it started (an ISO date), where it has got to, and how
// it ended, once it has.
export interface ProcessInfo extends ProcessState {
  process: string;
  args: string[];
  cwd: string;
  startedAt: string;
  exit?: Exit;
}

// Each request, by its method: what it takes (params) and what it answers (result).
export interface Requests {
  // Says which protocol the app speaks (see PROTOCOL). It comes before any other request.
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

export type Method = keyof Requests;

export type Response =
  | { id: number | string; result: Requests[Method]['result'] }
  | { id: number | string | null; error: { message: string } };

// What a process did: wrote to its output (stdout) or to its errors (stderr); couldn't
// start, or couldn't be sent a signal (error, with Node's code for it, such as ENOENT
// when claude isn't installed); or ended (exit), which is always its last event.
export type ProcessEventBody =
  | { type: 'stdout' | 'stderr'; data: string }
  | { type: 'error'; message: string; code?: string }
  | ({ type: 'exit' } & Exit);

export type ProcessEvent = { process: string; seq: number } & ProcessEventBody;

export interface EventMessage {
  method: 'event';
  params: ProcessEvent;
}
