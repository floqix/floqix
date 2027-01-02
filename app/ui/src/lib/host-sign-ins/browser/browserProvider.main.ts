// Runs in the main process (see the top of main.ts): says which browser claude's sign-in page
// opens in: the default one on the local machine, or in an app started with --mock-hosts,
// whose hosts are mocks, a mock of it, which signs in to no account.
import { AppFlags } from '../../app-flags/appFlags.main.ts';
import type { Browser } from './browser.main.ts';
import { MockBrowser } from './mockBrowser.main.ts';
import { RealBrowser } from './realBrowser.main.ts';

export class BrowserProvider {
  // The browser on the local machine.
  static get(): Browser {
    return AppFlags.MOCK_HOSTS.isGiven() ? new MockBrowser() : new RealBrowser();
  }
}
