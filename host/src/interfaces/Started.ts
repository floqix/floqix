// How a process was started, as its .json file keeps it.
export interface Started {
  args: string[];
  cwd: string;
  startedAt: string;
}
