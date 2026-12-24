import type { SetupStepState } from '../../../../lib/setupStepStyles.ts';
import type { SetupStepId } from '../hostSetupSteps.ts';
import type { SetupOutputLine } from './SetupOutputLine.ts';

// A step of setting up a Linux host, as it is now: where it has got to, what it found,
// and what it ran there. The words it's shown with come from HostSetupSteps.
export interface SetupStep {
  id: SetupStepId;
  state: SetupStepState;
  // While it runs, whether it's still finding out what's there, such as whether Claude
  // Code is installed, before it does anything about it.
  checking: boolean;
  // The version it installed or found, such as Node.js's, or null until it knows.
  version: string | null;
  // What it found on the host, in a few words, such as the system: "Ubuntu 24.04 ·
  // x86-64 · systemd".
  found: string | null;
  // Why it failed, in a sentence, once it has.
  problem: string | null;
  // How much of a download has come, from 0 to 1, while one does.
  progress: number | null;
  // When it started, in seconds after Connect, or null before it has.
  started: number | null;
  // How long it took, or has taken so far, in seconds.
  elapsed: number;
  output: SetupOutputLine[];
  // Which try this is: 2 once Try again has run it again.
  attempt: number;
}
