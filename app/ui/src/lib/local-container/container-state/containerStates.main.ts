// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: each state the app's container can be in on the local machine (see
// ContainerState).
import { MissingState } from './missingState.main.ts';
import { RunningState } from './runningState.main.ts';
import { StoppedState } from './stoppedState.main.ts';

export class ContainerStates {
  static readonly RUNNING = new RunningState();
  static readonly STOPPED = new StoppedState();
  static readonly MISSING = new MissingState();
}
