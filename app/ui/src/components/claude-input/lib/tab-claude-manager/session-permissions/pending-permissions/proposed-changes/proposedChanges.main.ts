// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron: the
// changes that a session's Claude asks to make to files, for the chat to show before you answer (see
// ProposedChange). claude's request has only what Claude called the tool with, such as the whole of
// a file it writes, and says what changed only once it has: so the app reads the file itself (see
// SessionFiles), works out what the call would make of it (see FileVersions), and compares the two
// (see TextComparison).
import type { ProposedChange } from '../../../../../../../lib/bridge.ts';
import type { ToolPermissionAsk } from '../../../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import type { HostClient } from '../../../../../../../lib/host-clients/host-client/hostClient.main.ts';
import { AskText } from '../../askText.main.ts';
import { WriteDiff } from '../../../writeDiff.main.ts';
import { ChangeNotes } from './changeNotes.main.ts';
import { FileVersions } from './file-versions/fileVersions.main.ts';
import { SessionFiles } from './sessionFiles.main.ts';
import { TextComparison } from './textComparison.main.ts';
import { TruncatedPatch } from './truncatedPatch.main.ts';
import type { UncomparedReason } from './uncompared-reason/uncomparedReason.main.ts';
import { UncomparedReasons } from './uncompared-reason/uncomparedReasons.main.ts';
import type { ToolInput } from '../../../../../../../lib/interfaces/ToolInput.ts';

export class ProposedChanges {
  private readonly files: SessionFiles;
  private readonly host?: HostClient;

  // The changes of a session that works in folder, on host, or without one on the local machine.
  constructor(folder: string, host?: HostClient) {
    this.files = new SessionFiles(folder, host);
    this.host = host;
  }

  // The change that claude's request (ask) is for. It's shown as Claude's call has it where it can't
  // be compared with the file, whatever went wrong, as Claude waits until you've been asked.
  async of(ask: ToolPermissionAsk): Promise<ProposedChange> {
    const input = ask.input ?? {};
    const file = input.file_path ?? input.notebook_path;
    const path = AskText.plain(ask.description) ?? AskText.plain(file) ?? 'this file';
    try {
      return await this.compared(input, file, path);
    } catch (error) {
      console.error("Couldn't compare a change of Claude's with its file:", error);
      return this.uncompared(input, path, UncomparedReasons.UNREAD);
    }
  }

  // The change that a call of Claude's (input) makes to file, which the chat calls path, compared
  // with what the file holds now, where it can be.
  private async compared(input: ToolInput, file: unknown, path: string): Promise<ProposedChange> {
    if (typeof file !== 'string') return this.uncompared(input, path, UncomparedReasons.UNREAD);
    const { text, unavailable } = await this.files.read(file);
    const isNew = unavailable === 'not-found';
    if (text === undefined && !isNew) return this.uncompared(input, path, UncomparedReasons.of(unavailable));
    const versions = FileVersions.of(input, text ?? '');
    if (!versions) return this.uncompared(input, path, unavailable === undefined ? UncomparedReasons.UNMATCHED : UncomparedReasons.of(unavailable));

    const comparison = new TextComparison(versions);
    const change: ProposedChange = {
      path,
      action: isNew ? 'create' : 'edit',
      ...TruncatedPatch.of(comparison.patchLines()),
      additions: comparison.additions(),
      deletions: comparison.deletions(),
      compared: true,
    };
    return change.lineCount === 0 ? { ...change, note: ChangeNotes.unchanged(input, text) } : change;
  }

  // The change as Claude's call has it (input), which couldn't be compared with the file because of
  // why: the whole of what it writes, as unchanged lines, as nothing says which of them are, or
  // what an edit replaces and with what.
  private uncompared(input: ToolInput, path: string, why: UncomparedReason): ProposedChange {
    const lines = WriteDiff.callPatchLines(input);
    const isWhole = typeof input.content === 'string' || typeof input.new_source === 'string';
    return {
      path,
      action: typeof input.content === 'string' ? 'write' : 'edit',
      ...TruncatedPatch.of(isWhole ? lines.map((line) => ` ${line.slice(1)}`) : lines),
      additions: 0,
      deletions: 0,
      compared: false,
      note: ChangeNotes.uncompared(input, path.split(/[\\/]/).at(-1) ?? path, why, this.host?.host),
    };
  }
}
