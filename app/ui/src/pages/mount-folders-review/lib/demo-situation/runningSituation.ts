import { LocalDemoMachine } from '../demo-machine/localDemoMachine';
import { DemoSituation } from './demoSituation';

// A container that's running on your local machine already, without any folder mounted, where Claude
// is working in two sessions.
export class RunningSituation extends DemoSituation {
  readonly label = 'Already running';
  readonly about = 'The container has been on your local machine for a while, and Claude is working in 2 sessions there.';
  readonly machine = new LocalDemoMachine();
  override readonly isRunning = true;
  override readonly workingSessions = 2;
}
