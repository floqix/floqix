import type { SetupStep } from './SetupStep.ts';

// A Linux host being set up, as Add a host follows it once Connect is pressed: each step
// as it is now, and what the user can do about it. The real setup, over SSH, is still to
// be built; PretendHostSetup plays one until then.
export interface HostSetupRun {
  // The steps as they are now, in the order they run: the same array until one changes,
  // as useSyncExternalStore needs.
  readonly steps: () => readonly SetupStep[];
  // Calls listener whenever a step changes, until the function it returns is called.
  readonly subscribe: (listener: () => void) => () => void;
  // Runs the step that failed again, and goes on from it.
  readonly retry: () => void;
  // Stops setting the host up.
  readonly stop: () => void;
}
