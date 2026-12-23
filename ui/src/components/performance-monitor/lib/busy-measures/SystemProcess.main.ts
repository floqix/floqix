// One process running on the computer, as SystemProcesses reads it: its process ID; the ID
// of the process that started it, while that one still runs (parentPid), or 0 once it has
// ended; what tells it apart from a later process given the same ID (key), such as when it
// started; how long it has used the CPU since it started, on all its threads, in seconds
// (cpuSeconds); and how much of the computer's memory it holds (its working set, or
// resident set), in bytes (memory).
export interface SystemProcess {
  pid: number;
  parentPid: number;
  key: string;
  cpuSeconds: number;
  memory: number;
}
