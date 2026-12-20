// How a pull request's checks stand in the demos (see DemoPullRequest): still running,
// all passed, or one failed (state), with how many have passed (passed) of how many in all
// (total), and the name of the one that failed (failed).
export interface DemoChecks {
  state: 'running' | 'passed' | 'failed';
  passed: number;
  total: number;
  failed?: string;
}
