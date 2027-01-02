// Runs in the main process (see the top of main.ts): the default browser on the local
// machine.
import { DesktopProvider } from '../../desktop/desktopProvider.main.ts';
import { Browser } from './browser.main.ts';

export class RealBrowser extends Browser {
  // A log says only which page it is, as the rest of its URL belongs to that one sign-in.
  open(url: string) {
    const { origin, pathname } = new URL(url);
    DesktopProvider.get().openLink(url, `${origin}${pathname}`);
  }
}
