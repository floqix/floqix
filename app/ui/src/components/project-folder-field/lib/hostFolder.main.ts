// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the folder a project on a container or SSH host works in, as New project and
// Project settings take it: its absolute path on the host, typed in, as the app can't browse
// the host's folders yet.
// Claude can't start in a folder that isn't there, so the host is asked whether it is (see
// HostClient).
import type { FolderCheck } from '../../../lib/bridge.ts';
import type { HostClient } from '../../../lib/host-clients/host-client/hostClient.main.ts';

export class HostFolder {
  // text as a folder's absolute path on host, which is named name, or undefined when the app
  // has no such host: { path }, or { error }, what to say under the field, as the folder check
  // on the local machine answers (see FolderCheck). Where the host can't say what's at a path,
  // the path is taken as typed.
  static async check(host: Pick<HostClient, 'checkFolder'> | undefined, text: string, name: string): Promise<FolderCheck> {
    const typed = text.trim();
    if (!typed) return { error: `Give the folder's absolute path on ${name}.` };
    if (!typed.startsWith('/')) return { error: 'Give the absolute path to the folder, starting with /.' };
    const offline = { error: `The app can't reach ${name} to see whether the folder is there. Try again once it's online.` };
    if (!host) return offline;
    try {
      const found = await host.checkFolder(typed);
      if (found === 'folder' || found === 'unknown') return { path: typed };
      if (found === 'file') return { error: "That's a file, not a folder." };
      return { error: `There's no folder at that path on ${name}.` };
    } catch {
      return offline;
    }
  }
}
