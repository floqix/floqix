// Runs in the main process (see the top of main.ts): the previews Claude made, for the
// chat's side panel (ArtifactList.tsx beside this file), whose previews' cards and views
// ask through window.artifacts (see preload.ts): each preview's page, as its file holds it
// now (see PreviewPages), and opening it in the app the system opens pages with.
import { app, shell } from 'electron';
import { Bridge } from '../../../../../../lib/bridge/bridge.main.ts';
import { PreviewPages } from './lib/previewPages.main.ts';

// An app started with --hidden (see main.ts) only logs a page it would open, as the
// browser would come up on the screen.
const HIDDEN = app.commandLine.hasSwitch('hidden');

// The preview's page, by its file (see PreviewPage). The file comes from the page, so
// PreviewPages checks it before reading anything.
Bridge.handle('artifacts:preview-page', (_event, file) => PreviewPages.read(file));

// Opens the preview's page, by its file, in the app the system opens pages with, such as
// the browser. Only an absolute path to a page is opened, as the file comes from the
// page.
Bridge.handle('artifacts:open-preview', async (_event, file) => {
  if (!PreviewPages.isPage(file)) return;
  if (HIDDEN) {
    console.log(`Hidden, so not opening ${file}`);
    return;
  }
  // openPath resolves with what went wrong, or '' once the page is open.
  const problem = await shell.openPath(file);
  if (problem) console.log(`Couldn't open ${file}: ${problem}`);
});
