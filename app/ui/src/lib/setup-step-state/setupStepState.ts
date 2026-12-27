// Where something the app does by itself in setting a host up has got to (see StepLine), one
// of a fixed set, each a class that extends this one: not started (PendingStepState); under
// way (RunningStepState); done (DoneStepState), or found already there, which needed nothing
// done (FoundStepState); waiting on you (NeedsInputStepState); or stopped on a problem
// (FailedStepState). SetupStepStates has each. Node runs it too, for the tests, and finds our
// files by their paths, with .ts.
export abstract class SetupStepState {
  // Its name, such as pending.
  abstract readonly text: string;
  // How a step's line looks while it's here, beside its icon (StepStatusIcon): grey before it
  // starts, medium-weight while it runs, and medium-weight in the amber or red of what it asks
  // of you. Kept whole for Tailwind to find.
  abstract readonly titleClass: string;
}
