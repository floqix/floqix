// Where a process has got to, as start and attach answer: the sequence numbers of its
// last event (seq) and of the last input written to it (input), each 0 before the first,
// and whether it's running.
export interface ProcessState {
  seq: number;
  input: number;
  running: boolean;
}
