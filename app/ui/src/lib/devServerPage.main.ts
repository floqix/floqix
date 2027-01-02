// Runs in the main process (see the top of main.ts): the page served by Vite's dev server.
import { AppFlags } from './app-flags/appFlags.main.ts';

export class DevServerPage {
  // --dev-server=<url> loads the page from Vite's dev server at url instead of from dist/,
  // as `npm run dev` does (see scripts/dev.ts), so changes to the page's code reach the
  // app as they're saved. Only a server on the local machine is taken, as the page can ask
  // the main process for anything preload.ts offers.
  //
  // The page's URL there, on the design review named review when there's one (see
  // --review in main.ts), or undefined to load the page from dist/.
  static url(review: string) {
    const value = AppFlags.DEV_SERVER.value();
    if (!value) return undefined;
    const page = URL.parse(value);
    if (page?.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(page.hostname)) {
      console.error(`Not loading the page from ${value}: only a dev server on the local machine is used.`);
      return undefined;
    }
    if (review) page.searchParams.set('review', review);
    return page.href;
  }
}
