// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what state the app's container is in on the local machine, as Docker says (see
// LocalContainer): running (RunningState); there, but stopped (StoppedState); or not created yet
// (MissingState). ContainerStates has each.
export abstract class ContainerState {
  // What it's called: running, stopped or missing.
  abstract readonly text: string;
}
