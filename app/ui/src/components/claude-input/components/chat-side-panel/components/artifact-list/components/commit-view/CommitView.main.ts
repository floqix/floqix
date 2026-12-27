// Runs in the main process (see the top of main.ts): the whole message of a commit Claude
// made, for the commit's own view in the chat's side panel (CommitView.tsx beside this
// file), which asks through window.artifacts (see preload.ts).
import { Bridge } from '../../../../../../../../lib/bridge/bridge.main.ts';
import { Commits } from '../../lib/commits/commits.main.ts';

Bridge.handle('artifacts:commit-message', (_event, request) => Commits.messageOf(request));
