// One step that setting a host up runs or waits for, as the demos of the setup steps review
// show it: what it does, in words (label), the command it runs on the host, where there is
// one, what it found once it's done (result), what it says while it runs (running), what
// goes wrong when it fails (problem), how long it takes in the demo, in seconds, and the
// last lines it printed, which the command log shows under a failed command (output).
export interface SetupCommand {
  label: string;
  command?: string;
  result?: string;
  running?: string;
  problem: string;
  seconds: number;
  output?: string;
}
