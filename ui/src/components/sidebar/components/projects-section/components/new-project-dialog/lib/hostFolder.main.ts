import type { FolderCheck } from '../../../../../../../lib/bridge.ts';

// The folder a project on a Linux host works in, as New project takes it: its absolute path
// on the host, typed in, as the app can't look at the host's folders yet, nor browse them.
// Whether it's there is for the host to say, as the project's first session starts claude
// in it.
export class HostFolder {
  // text as a folder's absolute path on the host named host: { path }, or { error }, what
  // to say under the field, as the folder check on the local machine answers (see
  // FolderCheck).
  static check(text: string, host: string): FolderCheck {
    const typed = text.trim();
    if (!typed) return { error: `Give the folder's absolute path on ${host}.` };
    if (!typed.startsWith('/')) return { error: 'Give the absolute path to the folder, starting with /.' };
    return { path: typed };
  }
}
