// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: something is wrong that trying again won't change (problem).
import type { HostProblem } from '../../../../../../lib/bridge.ts';
import { ConnectFailure } from './connectFailure.main.ts';

export class FailedOutcome extends ConnectFailure {
  readonly problem: HostProblem;

  constructor(problem: HostProblem) {
    super();
    this.problem = problem;
  }
}
