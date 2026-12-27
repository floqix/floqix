// The classes of a setup step's line for each place it may have got to (see SetupStepState
// and SetupStepStyles): not started, under way, done, found already there, waiting on the
// user, and stopped on a problem.
export interface TitleStyleBySetupStepState {
  pending: string;
  running: string;
  done: string;
  found: string;
  needs: string;
  failed: string;
}
