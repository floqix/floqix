import type { ProcessEventBody } from './ProcessEventBody.ts';

// An event of a process, as the server sends it to the connections that follow the process
// (see EventMessage) and keeps it on disk: what the process did, with the process's name and the
// event's sequence number, from 1 for each process.
export interface ProcessEvent extends ProcessEventBody {
  process: string;
  seq: number;
}
