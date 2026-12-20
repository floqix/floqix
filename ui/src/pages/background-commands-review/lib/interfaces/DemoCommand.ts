import type { CommandState } from '../backgroundDemo.ts';

// A command in the background, as a demo shows it now (see BackgroundDemo): what Claude
// called it and the command line; the subagent that started it, or none when the
// conversation did; its state, and its exit code once it has exited; how long it has run,
// or ran, in ms; and what it has printed so far, line by line.
export interface DemoCommand {
  id: string;
  description: string;
  command: string;
  startedBy: string | undefined;
  state: CommandState;
  exitCode: number | undefined;
  ranMs: number;
  lines: string[];
}
