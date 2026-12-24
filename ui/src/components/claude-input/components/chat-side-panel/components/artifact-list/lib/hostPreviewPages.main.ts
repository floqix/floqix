// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the page of a preview Claude made on a host, as its file there holds it now,
// which the host server reads for the app over the connection the app keeps to the host
// (see HostConnection). Nothing of it is written to the local machine, or kept here once
// it has been handed on. PreviewPages reads one on the local machine.
import type { PreviewPage } from '../../../../../../../lib/bridge.ts';
import type { HostConnection } from '../../../../../../../lib/host-connection/hostConnection.main.ts';

export class HostPreviewPages {
  // What a host server from before it could read pages says of the request for one, as it
  // says of any method it doesn't have, which has been worded in two ways.
  private static readonly OUTDATED = /has no (?:method|request) called/;

  // The page in file on the host that connection reaches, or why it can't be shown. The
  // host server says itself what's wrong with a file, so a request that fails means the
  // server is outdated, or that the app can't reach it, as when the connection drops
  // before the page has come, or the app no longer has the host (connection undefined).
  static async read(connection: HostConnection | undefined, file: string): Promise<PreviewPage> {
    if (!connection) return { unavailable: 'offline' };
    try {
      return await connection.request('previewPage', { file });
    } catch (error) {
      return { unavailable: error instanceof Error && HostPreviewPages.OUTDATED.test(error.message) ? 'outdated' : 'offline' };
    }
  }
}
