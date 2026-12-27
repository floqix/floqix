// That a process couldn't start, or couldn't be sent a signal: why (message), with Node's code
// for it, such as ENOENT when Claude Code isn't installed, which install in Requests does
// (code). One kind of what a process did (see ProcessEventBody in protocol.ts).
export interface ErrorEventBody {
  type: 'error';
  message: string;
  code?: string;
}
