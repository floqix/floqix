// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { CommitPage } from '../../../../../../../../lib/bridge.ts';
import { CommitPageProblems } from './commit-page-problems/commitPageProblems.ts';

// Why a commit's page can't be opened, in the few words that go with what would open it,
// disabled: in the menu of the commit's line, and in the row of actions in its own view.
export class CommitPageNote {
  // Why the commit whose page was found as page can't be opened, or undefined when it
  // can: that the app is still checking, before its first answer (page undefined); that it
  // can't check yet, in a chat on a host (host, its name); or why there's no page.
  static of(page?: CommitPage, host?: string) {
    if (host) return `Can't check commits on ${host} yet`;
    if (!page) return 'Checking…';
    return page.unavailable ? CommitPageProblems.of(page.unavailable).note : undefined;
  }
}
