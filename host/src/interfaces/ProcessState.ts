// Where a process has got to, as start and attach answer: how many events it has had
// (seq), the number of the last input written to it (input), and whether it's running.
export interface ProcessState {
  seq: number;
  input: number;
  running: boolean;
}
