import type { HostProblem } from '../bridge.ts';

// What kept setting up the app's container on the local machine from going on (see LocalSetup
// in localSetup.main.ts): the step it was at (at), what kept it (problem), and how big the
// image it downloaded is (size), left out when it downloaded none (see LocalSetupFailedState,
// the state it ends in).
export interface LocalSetupFailure {
  at: 'download' | 'start';
  problem: HostProblem;
  size?: number;
}
