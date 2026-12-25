// Runs in the main process (see the top of main.ts): the default browser on the local
// machine.
import { ExternalLinks } from '../../externalLinks.main.ts';
import { Browser } from './browser.main.ts';

export class RealBrowser extends Browser {
  // A hidden app logs only which page it is, as the rest of its address belongs to that one
  // sign-in.
  open(url: string) {
    const { origin, pathname } = new URL(url);
    ExternalLinks.open(url, `${origin}${pathname}`);
  }
}
