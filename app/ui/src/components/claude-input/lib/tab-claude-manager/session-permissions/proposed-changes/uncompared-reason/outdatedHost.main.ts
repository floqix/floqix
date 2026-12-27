// Runs in the main process (see the top of main.ts): a change wasn't compared with its file as
// the host server on the file's host is too old to read it (see UncomparedReason). The chat
// says where to update it, or, without a host to name, that the file couldn't be read.
import type { Host } from '../../../../../../../lib/bridge.ts';
import { HostUpdateWords } from '../../../../../../../lib/hostUpdateWords.ts';
import { UnreadFile } from './unreadFile.main.ts';

export class OutdatedHost extends UnreadFile {
  override note(input: Record<string, unknown>, name: string, shown: string, host?: Host) {
    if (!host) return super.note(input, name, shown, host);
    return `${HostUpdateWords.tooOld(host, "compare Claude's changes with its files")} Until then, ${shown}`;
  }
}
