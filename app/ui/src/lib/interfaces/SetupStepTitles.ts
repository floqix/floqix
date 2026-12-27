// The classes of a setup step's title, for each state it may be in, by the state (see
// SetupStepState in setupStepStyles.ts, and SetupStepStyles).
export interface SetupStepTitles {
  pending: string;
  running: string;
  done: string;
  found: string;
  needs: string;
  failed: string;
}
