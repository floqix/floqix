// A process of a simulated program (see ProgramScript): the program it runs (name), what
// it's there for (detail), how many of the machine's cores it keeps busy at the most
// (cores), the memory it comes to hold, in megabytes (megabytes), and how many of it
// there are (count), when there's more than one.
export interface ProcessScript {
  name: string;
  detail: string;
  cores: number;
  megabytes: number;
  count?: number;
}
