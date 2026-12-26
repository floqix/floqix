// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: having a host's host server update itself to the latest version, over the
// connection the app keeps to the host (see HostConnection). The server downloads it, installs
// it in place of its own files, and restarts, which drops the connection until the app has
// made another (see "Updating itself" in app/host/CLAUDE.md, at the repository's root).
import type { HostUpdateResult } from '../../../../../lib/bridge.ts';
import type { HostConnection } from '../../../../../lib/host-connection/hostConnection.main.ts';

export class HostServerUpdate {
  // Has the host server that connection reaches install its latest version, and gives that
  // version once it's installed, just before the server restarts, or what kept it from being.
  static async install(connection: HostConnection): Promise<HostUpdateResult> {
    const wasConnected = connection.status() === 'connected';
    try {
      const { version } = await connection.request('update', {});
      return { version };
    } catch (error) {
      if (wasConnected && connection.status() !== 'connected') return { error: `The connection to ${connection.host.name} dropped before it had updated.` };
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }
}
