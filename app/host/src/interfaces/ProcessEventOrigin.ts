// Which process an event is of, by the name the app gave it (process), and where the event
// comes among that process's events, from 1 (seq), which every event of a process has (see
// ProcessEvent in protocol.ts).
export interface ProcessEventOrigin {
  process: string;
  seq: number;
}
