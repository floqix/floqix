// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { CommitPage } from '../../../../../../../lib/bridge.ts';

// Why a commit's page can't be opened, in the few words that go with what would open it,
// greyed out: in the menu of the commit's line, and in the row of actions in its own view.
export class CommitPageNote {
  // By why the main process found no page (see CommitPage).
  private static readonly UNAVAILABLE = {
    'not-pushed': 'Not pushed yet',
    'no-remote': 'No remote to open it on',
    'not-found': "Couldn't find this commit",
  };

  // Why the commit whose page was found as page can't be opened, or undefined when it
  // can: that the app is still checking, before its first answer (page undefined); that it
  // can't check yet, in a chat on a host (host, its name); or why there's no page.
  static of(page: CommitPage | undefined, host: string | undefined) {
    if (host) return `Can't check commits on ${host} yet`;
    if (!page) return 'Checking…';
    return page.unavailable ? CommitPageNote.UNAVAILABLE[page.unavailable] : undefined;
  }
}
