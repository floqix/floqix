// What a step of a Linux host's setup that didn't fail came to, as every step's handler
// returns it: how it ended, done or found already there, and what it found for the steps
// after it. Each step's own output extends it with what that step finds.
import type { ScriptOutput } from '../../script-output/scriptOutput.main.ts';
import type { SetupFindings } from './SetupFindings.main.ts';

// How a step ended.
export type StepEnd = 'done' | 'found';

export class SetupStepOutput {
  readonly end: StepEnd;
  readonly findings: Partial<SetupFindings>;

  constructor(end: StepEnd, findings: Partial<SetupFindings> = {}) {
    this.end = end;
    this.findings = findings;
  }

  // How a step ended whose script (output, what it printed) says when it found what it would
  // have installed.
  static endOf(output: ScriptOutput): StepEnd {
    return output.told('found') === undefined ? 'done' : 'found';
  }
}
