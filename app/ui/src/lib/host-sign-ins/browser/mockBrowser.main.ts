// Runs in the main process (see the top of main.ts): a mock of the browser on the local
// machine, for an app started with --mock-hosts, whose hosts are mocks too (see MockHosts),
// so signing Claude in on one opens no page and signs in to no account. It signs in on
// claude's page as you would, after a moment, and then goes to the page's OAuth callback,
// where the page redirects the browser. A page that shows a code has none here: you give
// the app the code yourself, which can be any with a # in it (see MockClaudeAuth).
import http from 'node:http';
import { MockHostsFeeder } from '../../mock-hosts/mockHostsFeeder.main.ts';
import { OutsideEvents } from '../../mock-hosts/outside-event/outsideEvents.main.ts';
import { Browser } from './browser.main.ts';

export class MockBrowser extends Browser {
  // How long you take to sign in on the page, in ms.
  private static readonly SIGN_IN_MS = 2500;

  open(url: string) {
    void this.signIn(url);
  }

  // Signs in on the page at url, and goes to its callback, when it has one here.
  private async signIn(url: string) {
    const { searchParams } = new URL(url);
    const callback = new URL(searchParams.get('redirect_uri') ?? '');
    if (callback.hostname !== 'localhost') return;
    await MockHostsFeeder.waitFor(OutsideEvents.SIGNED_IN, MockBrowser.SIGN_IN_MS);
    callback.search = new URLSearchParams({ code: 'mock', state: searchParams.get('state') ?? '' }).toString();
    // The app may have stopped waiting for the callback by now, as when you've given it a
    // code instead.
    http.get(callback, (response) => response.resume()).on('error', () => {});
  }
}
