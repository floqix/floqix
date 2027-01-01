import { LocalDemoMachine } from '../demo-machine/localDemoMachine';
import { DemoSituation } from './demoSituation';

// A new container on your local machine, which the app downloads the image of, and then creates.
export class NewLocalSituation extends DemoSituation {
  readonly label = 'New, on your local machine';
  readonly about = "Claude isn't working in the container yet, so recreating it stops nothing.";
  readonly machine = new LocalDemoMachine();
}
