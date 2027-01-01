import { RemoteDemoMachine } from '../demo-machine/remoteDemoMachine';
import { DemoSituation } from './demoSituation';

// A new container on a remote host, where you run the app's command.
export class NewRemoteSituation extends DemoSituation {
  readonly label = 'New, on a remote host';
  readonly about =
    "build-server has /srv/projects, /srv/datasets, and /srv/shared, which belongs to another user. Under the demo is that host's terminal, where you run the command.";
  readonly machine = new RemoteDemoMachine();
}
