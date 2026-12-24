// Runs in the main process (see the top of main.ts): a stand-in for the browser on this
// computer, for an app started with --mock-hosts, whose hosts are stand-ins too (see
// PretendHosts), so signing Claude in on one opens no page and signs in to no account. It
// signs in on claude's page as you would, after a moment, and then goes where the page
// sends the browser back to. A page that shows a code sends it nowhere: you give the app
// the code yourself, which can be any with a # in it (see PretendClaude).
import http from 'node:http';
import { PretendEvents } from '../pretendEvents.main.ts';

export class PretendBrowser {
  // How long you take to sign in on the page, in ms.
  private static readonly SIGN_IN_MS = 2500;

  static async open(url: string) {
    const { searchParams } = new URL(url);
    const back = new URL(searchParams.get('redirect_uri') ?? '');
    if (back.hostname !== 'localhost') return;
    await PretendEvents.happens('signed-in', PretendBrowser.SIGN_IN_MS);
    back.search = new URLSearchParams({ code: 'stand-in', state: searchParams.get('state') ?? '' }).toString();
    // The app may have stopped waiting for the browser by now, as when you've given it a
    // code instead.
    http.get(back, (response) => response.resume()).on('error', () => {});
  }
}
