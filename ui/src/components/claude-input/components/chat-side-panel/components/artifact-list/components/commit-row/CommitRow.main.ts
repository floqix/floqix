// Runs in the main process (see the top of main.ts): where a commit Claude made is on the
// web, for its menu in the chat's side panel (CommitRow.tsx beside this file), which asks
// through window.artifacts (see preload.ts), as git says (see CommitPages).
import { Bridge } from '../../../../../../../../lib/bridge/bridge.main.ts';
import { CommitRequests } from '../../lib/commitRequests.main.ts';
import { CommitPages } from './lib/commit-pages/commitPages.main.ts';

// Where the commit is on the web (see CommitRequest). The request comes from the page, so
// it's checked first (see CommitRequests): one that isn't such a request finds nothing.
Bridge.handle('artifacts:commit-page', (_event, request) => {
  const checked = CommitRequests.checked(request);
  if (!checked) return { unavailable: 'not-found' };
  return CommitPages.find(checked.sha, checked.folders);
});
