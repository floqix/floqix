// One of the processes under the demos' made-up session in the latest reading: what tells
// it apart (key), its name, what it was started for (detail), such as "npm test", how busy
// it was, as a share of the whole computer, in percent (cpu), and its memory, in bytes.
export interface ProcessFigure {
  key: string;
  name: string;
  detail: string;
  cpu: number;
  memory: number;
}
