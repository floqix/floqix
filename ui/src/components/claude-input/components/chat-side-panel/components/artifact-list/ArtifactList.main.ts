// Runs in the main process (see the top of main.ts): the page of a preview Claude made, for
// the previews in the chat's side panel (ArtifactList.tsx beside this file), whose cards
// and views ask through window.artifacts (see preload.ts), as its file holds it now (see
// PreviewPages).
import { Bridge } from '../../../../../../lib/bridge/bridge.main.ts';
import { PreviewPages } from './lib/previewPages.main.ts';

// The preview's page, by its file (see PreviewPage). The file comes from the page, so
// PreviewPages checks it before reading anything.
Bridge.handle('artifacts:preview-page', (_event, file) => PreviewPages.read(file));
