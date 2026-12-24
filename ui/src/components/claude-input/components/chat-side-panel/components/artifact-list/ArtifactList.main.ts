// Runs in the main process (see the top of main.ts): the previews Claude made, for the
// chat's side panel (ArtifactList.tsx beside this file), whose previews' cards and views
// ask through window.artifacts (see preload.ts): each preview's page, as its file holds it
// now, on the local machine (see PreviewPages) or on the host the chat works on (see
// HostPreviewPages); and opening it in the app the system opens pages with, or, for one on
// a host, in the browser, which the app hands the page itself (see PreviewServer).
import { app, shell } from 'electron';
import type { PreviewRequest } from '../../../../../../lib/bridge.ts';
import { Bridge } from '../../../../../../lib/bridge/bridge.main.ts';
import { ExternalLinks } from '../../../../../../lib/externalLinks.main.ts';
import { HostConnections } from '../../../../../../lib/host-connections/hostConnections.main.ts';
import { HostPreviewPages } from './lib/hostPreviewPages.main.ts';
import { PreviewPages } from './lib/previewPages.main.ts';
import { PreviewServer } from './lib/previewServer.main.ts';

// An app started with --hidden (see main.ts) only logs a page it would open, as the
// browser would come up on the screen.
const HIDDEN = app.commandLine.hasSwitch('hidden');

// The page request is for, as its file holds it now, or why it can't be shown. The file
// comes from the page, so whatever reads it, PreviewPages here or the host server there,
// checks it before reading anything.
function read({ file, hostId }: PreviewRequest) {
  if (hostId === undefined) return PreviewPages.read(file);
  return HostPreviewPages.read(HostConnections.of(hostId), file);
}

// Shows the browser the previews on hosts, once one is opened there.
const previewServer = new PreviewServer(read);

Bridge.handle('artifacts:preview-page', (_event, request) => read(request));

// Opens the preview's page in the app the system opens pages with, such as the browser.
// On the local machine, only an absolute path to a page is opened, as the file comes from
// the page.
Bridge.handle('artifacts:open-preview', async (_event, request) => {
  const { file, hostId } = request;
  if (hostId !== undefined) {
    // A hidden app logs the file, not the URL, whose random part keeps others out.
    ExternalLinks.open(await previewServer.urlOf(request), file);
    return;
  }
  if (!PreviewPages.isPage(file)) return;
  if (HIDDEN) {
    console.log(`Hidden, so not opening ${file}`);
    return;
  }
  // openPath resolves with what went wrong, or '' once the page is open.
  const problem = await shell.openPath(file);
  if (problem) console.log(`Couldn't open ${file}: ${problem}`);
});
