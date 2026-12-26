// Runs in the main process (see the top of main.ts): the whole message of a commit Claude
// made, for the commit's own view in the chat's side panel (CommitView.tsx beside this
// file), which asks through window.artifacts (see preload.ts), as git keeps it (see
// CommitMessages).
import { Bridge } from '../../../../../../../../lib/bridge/bridge.main.ts';
import { CommitRequests } from '../../lib/commitRequests.main.ts';
import { CommitMessages } from './lib/commitMessages.main.ts';

// The commit's whole message (see CommitRequest). The request comes from the page, so it's
// checked first (see CommitRequests): one that isn't such a request finds nothing.
Bridge.handle('artifacts:commit-message', (_event, request) => {
  const checked = CommitRequests.checked(request);
  if (!checked) return { unavailable: 'not-found' };
  return CommitMessages.read(checked.sha, checked.folders);
});
