// A session's CPU and memory usage on the local machine, beside the whole system's, for
// the Performance tab of the session's side panel (see ChatPerformance.main.ts):
// - session: the session's claude with everything still running under it, such as the
//   commands its tools run (see ClaudeProcessReading): how many processes that is; how
//   busy they were since the last reading, as a share of all the system's cores together,
//   in percent (cpu); and the memory they hold, in bytes. Each is 0 while the session has
//   no claude running.
// - system: how busy all its cores were since the last reading, in percent, or null when
//   too little time had passed to say (cpu); and its memory, all of it and what programs
//   can still take (availableMemory), in bytes.
export interface SessionHardwareReading {
  session: { processes: number; cpu: number; memory: number };
  system: { cpu: number | null; memory: number; availableMemory: number };
}
