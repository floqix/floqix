// Runs in the main process (see the top of main.ts): says which container on the local machine
// the app uses: its own, which Docker runs, or in an app started with --mock-hosts, whose hosts
// are mocks, a mock of it.
import { AppFlags } from '../app-flags/appFlags.main.ts';
import type { LocalContainer } from './localContainer.main.ts';
import { MockLocalContainer } from './mockLocalContainer.main.ts';
import { RealLocalContainer } from './real-local-container/realLocalContainer.main.ts';

export class LocalContainerProvider {
  // The app's container on the local machine.
  static get(): LocalContainer {
    return AppFlags.MOCK_HOSTS.isGiven() ? new MockLocalContainer() : new RealLocalContainer();
  }
}
