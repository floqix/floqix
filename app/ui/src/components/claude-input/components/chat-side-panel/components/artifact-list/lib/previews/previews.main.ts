// Runs in the main process (see the top of main.ts): the previews Claude made, each a page it
// wrote for you to look at (see PreviewArtifact in src/lib/bridge.ts), for the chat's side
// panel (see ArtifactList.main.ts). The rest of the app asks only this class for a preview's
// page, or to open it: which machine the page is read on, and how a browser shows one that's
// on a host, is in the classes beside it.
import type { PreviewPage, PreviewRequest } from '../../../../../../../../lib/bridge.ts';
import { DesktopProvider } from '../../../../../../../../lib/desktop/desktopProvider.main.ts';
import { HostClients } from '../../../../../../../../lib/host-clients/hostClients.main.ts';
import { PreviewPages } from './previewPages.main.ts';
import { PreviewServer } from './previewServer.main.ts';

export class Previews {
  // Shows the browser the previews on hosts, once one is opened there.
  private static readonly server = new PreviewServer(Previews.pageOf);

  // The page of the preview request is for, as its file holds it now, or why it can't be
  // shown (see PreviewPage). The file comes from the page of the app, so whatever reads it,
  // PreviewPages here or the host server there, checks it before reading anything.
  static async pageOf({ file, hostId }: PreviewRequest): Promise<PreviewPage> {
    if (hostId === undefined) return PreviewPages.read(file);
    return (await HostClients.of(hostId)?.previewPage(file)) ?? { unavailable: 'offline' };
  }

  // Opens the preview's page in the app the system opens pages with, or, for one on a host,
  // in the browser, which PreviewServer hands the page itself. On the local machine, only an
  // absolute path to a page is opened, as the file comes from the page of the app.
  static async open(request: PreviewRequest) {
    const { file, hostId } = request;
    // The file is what a log says of it, not the URL, whose random part keeps others out.
    if (hostId !== undefined) DesktopProvider.get().openLink(await Previews.server.urlOf(request), file);
    else if (PreviewPages.isPage(file)) await DesktopProvider.get().openFile(file);
  }
}
