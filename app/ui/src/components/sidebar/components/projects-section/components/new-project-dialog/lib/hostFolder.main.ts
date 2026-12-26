// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the folder a project on a Linux host works in, as New project takes it: its
// absolute path on the host, typed in, as the app can't browse the host's folders yet.
// Claude can't start in a folder that isn't there, so the host server is asked whether it
// is (checkFolder), over the connection the app keeps to the host (see HostConnection).
import type { FolderCheck } from '../../../../../../../lib/bridge.ts';
import type { HostConnection } from '../../../../../../../lib/host-clients/host-client/host-connection/hostConnection.main.ts';
import { HostServerConnection } from '../../../../../../../lib/hostServerConnection.main.ts';

export class HostFolder {
  // text as a folder's absolute path on the host named host, which connection reaches:
  // { path }, or { error }, what to say under the field, as the folder check on the local
  // machine answers (see FolderCheck). A host server from before it could say what's at a
  // path takes the path as typed, as the app did then.
  static async check(connection: HostConnection | undefined, text: string, host: string): Promise<FolderCheck> {
    const typed = text.trim();
    if (!typed) return { error: `Give the folder's absolute path on ${host}.` };
    if (!typed.startsWith('/')) return { error: 'Give the absolute path to the folder, starting with /.' };
    const offline = { error: `The app can't reach ${host} to see whether the folder is there. Try again once it's online.` };
    if (!connection) return offline;
    try {
      const { found } = await connection.request('checkFolder', { folder: typed });
      if (found === 'folder') return { path: typed };
      if (found === 'file') return { error: "That's a file, not a folder." };
      return { error: `There's no folder at that path on ${host}.` };
    } catch (error) {
      return HostServerConnection.lacksMethod(error) ? { path: typed } : offline;
    }
  }
}
