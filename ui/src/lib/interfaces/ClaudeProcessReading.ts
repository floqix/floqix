// A claude the app started, such as a chat's, with everything still running under it, as
// Task Manager counts the processes under an app: the commands its tools run, what they
// start, apps included, and its console. pid is claude's own process ID, and processes
// how many processes that is in all, claude's own included; cpu is how busy they were
// since the last reading, as a share of all the computer's cores together, in percent,
// as ProcessReading's is; memory is how much of the computer's memory they hold, in bytes.
export interface ClaudeProcessReading {
  pid: number;
  processes: number;
  cpu: number;
  memory: number;
}
