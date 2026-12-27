// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what git says of a commit Claude made, for the chat's side panel: where it is on
// the web, for its menu (see CommitRow.main.ts), and its whole message, for its own view (see
// CommitView.main.ts). The rest of the app asks only this class: how it finds the commit's
// repository, what it asks git, and how it reads the answers, is in the classes beside it.
import type { CommitMessageResult, CommitPage } from '../../../../../../../../lib/bridge.ts';
import { CommitPages } from './commit-pages/commitPages.main.ts';
import { CommitMessages } from './commitMessages.main.ts';
import { CommitRequests } from './commitRequests.main.ts';

export class Commits {
  // Where the commit request asks about is on the web, or why it's nowhere there (see
  // CommitPage). The request comes from the page, so it's checked first (see
  // CommitRequests): one that isn't such a request finds nothing.
  static async pageOf(request: unknown): Promise<CommitPage> {
    const checked = CommitRequests.checked(request);
    return checked ? CommitPages.find(checked.sha, checked.folders) : { unavailable: 'not-found' };
  }

  // The whole message of the commit request asks about, or why it can't be read (see
  // CommitMessageResult), with the request checked as pageOf checks it.
  static async messageOf(request: unknown): Promise<CommitMessageResult> {
    const checked = CommitRequests.checked(request);
    return checked ? CommitMessages.read(checked.sha, checked.folders) : { unavailable: 'not-found' };
  }
}
