// Runs in the main process (see the top of main.ts): what a rollback's confirmation says of
// the files Claude changed, from what a dry run of restoring them came to (see RewindFiles).
// It needs nothing of Electron's, so the test beside it can load it.
import path from 'node:path';
import type { RollbackPreview } from '../../../../lib/bridge.ts';
import type { Rewind } from '../../../../lib/claude-client/claudeClient.main.ts';

export class RewindPreview {
  // What claude says when it has no checkpoint at the message, such as one sent before
  // the app had claude keep them, and when it keeps none at all (see
  // ClaudeCommand.environment).
  private static readonly NO_CHECKPOINT = 'No file checkpoint found for this message.';
  private static readonly CHECKPOINTS_OFF = 'File rewinding is not enabled.';

  // What the rollback's confirmation says of the files (see RollbackPreview), from what a
  // dry run came to (rewind), in the session's folder: the files it would restore, each
  // by its path from the folder, or by its absolute path when it's anywhere else; or why
  // none can be restored, in words that follow "Files can't be restored: ".
  static of(rewind: Rewind, folder: string): RollbackPreview {
    if (rewind.error === undefined) return { files: rewind.files.map((file) => RewindPreview.shownPath(file, folder)) };
    if (rewind.error === RewindPreview.NO_CHECKPOINT) return { unavailable: 'Claude Code kept no checkpoint of them from before this turn' };
    if (rewind.error === RewindPreview.CHECKPOINTS_OFF) return { unavailable: "file checkpointing is turned off in Claude Code's settings" };
    return { unavailable: rewind.error };
  }

  // A file's path from folder, when it's in it, or else its absolute path.
  private static shownPath(file: string, folder: string) {
    const relative = path.relative(folder, file);
    const outside = !relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative);
    return outside ? file : relative;
  }
}
