// Runs in the main process (see the top of main.ts): where a commit Claude made is on the
// web, for its menu in the chat's side panel (CommitRow.tsx beside this file), which asks
// through window.artifacts (see preload.ts).
import { Bridge } from '../../../../../../../../lib/bridge/bridge.main.ts';
import { Commits } from '../../lib/commits/commits.main.ts';

Bridge.handle('artifacts:commit-page', (_event, request) => Commits.pageOf(request));
