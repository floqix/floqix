import type { SetupStepState } from '../setup-step-state/setupStepState.ts';

// One thing the app does by itself, or waits for, in setting a container or an SSH host up,
// as a step of a list that ticks itself off (see SetupStepSummary): what tells it from the
// others (id), where it has got to, its line, in a few words after it what came of it
// (detail), and the command it runs there, where it runs one. While it downloads, how much
// has come, from 0 to 1 (progress); while it waits on you or failed, what to do about it
// (fix), and while it waits for you to say that it may go on, what the button for that says
// (action); and while it waits on something that may be in the way, what to check (checks). One
// that fails by what you may still be typing leaves the focus in that field (keepsFocus).
export interface SetupStep {
  id: string;
  state: SetupStepState;
  title: string;
  detail?: string;
  command?: string;
  progress?: number;
  fix?: string;
  action?: string;
  checks?: string[];
  keepsFocus?: boolean;
}
