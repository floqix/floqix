// How a process was started, as its .json file keeps it.
export interface StartInfo {
  args: string[];
  cwd: string;
  startedAt: string;
}
