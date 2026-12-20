// A command in the demos' script (see BackgroundDemo): what Claude called it (description)
// and the command line it ran (command); the subagent that started it, by name, or none
// when the conversation did (startedBy); when it started and, unless it runs until it's
// stopped, ended, in ms from the start of the script; how it exited; and what it printed,
// each line when it printed it.
export interface ScriptedCommand {
  id: string;
  description: string;
  command: string;
  startedBy?: string;
  startAt: number;
  endAt?: number;
  exitCode?: number;
  output: { at: number; text: string }[];
}
