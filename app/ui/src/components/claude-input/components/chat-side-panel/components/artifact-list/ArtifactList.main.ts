// Runs in the main process (see the top of main.ts): the previews Claude made, for the chat's
// side panel (ArtifactList.tsx beside this file), whose previews' cards and views ask through
// window.artifacts (see preload.ts) for a preview's page, or to open it outside the app.
import { Bridge } from '../../../../../../lib/bridge/bridge.main.ts';
import { Previews } from './lib/previews/previews.main.ts';

Bridge.handle('artifacts:preview-page', (_event, request) => Previews.pageOf(request));
Bridge.handle('artifacts:open-preview', (_event, request) => Previews.open(request));
