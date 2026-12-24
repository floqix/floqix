// Runs in the main process (see the top of main.ts): putting the files Claude changed
// back as they were at a message of the conversation, for a rollback (see
// 'claude:rollback' in ClaudeInput.main.ts), from the file checkpoints claude keeps (see
// ClaudeCommand.environment in claudeCommand.main.ts). It needs nothing of Electron's, so
// the test beside it can load it.
import crypto from 'node:crypto';
import path from 'node:path';
import type { RollbackPreview } from '../../../lib/bridge.ts';
import { OneOffClaude, type OneOffAnswer } from './oneOffClaude.main.ts';

// What came of asking claude to put the files back: the files it changes, or would, by
// their absolute paths (files), or why it can't (error).
export type Rewind = { files: string[]; error?: undefined } | { error: string; files?: undefined };

export class RewindFiles {
  // How long claude has to answer before it's given up on: it answers in a second or two,
  // without calling the model.
  private static readonly ANSWER_MS = 60_000;

  // The ID claude gives the conversation, and the IDs of the messages in it, as the page
  // sends them: UUIDs, which go on claude's command line and in its requests as they are.
  private static readonly UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  // What claude says when it has no checkpoint at the message, such as one sent before
  // the app had claude keep them, and when it keeps none at all (see
  // ClaudeCommand.environment).
  private static readonly NO_CHECKPOINT = 'No file checkpoint found for this message.';
  private static readonly CHECKPOINTS_OFF = 'File rewinding is not enabled.';

  // Puts the files Claude changed in the session sessionId, in the folder cwd, back as
  // they were when claude took in the message with the ID messageId, as Claude Code's
  // rewind does in a terminal; or, with dryRun, only says which files that would change.
  // Resolves with what came of it (see Rewind).
  //
  // A claude of its own resumes the session in that folder and does it, without calling
  // the model, as asked on its stdin (a rewind_files control request; see OneOffClaude),
  // and exits once stdin closes. claude keeps a checkpoint before Claude first changes each
  // file after each message you send (see ClaudeCommand.environment in
  // claudeCommand.main.ts), and restores every file it has a checkpoint of: one Claude
  // created since goes, and one it changed gets its contents back. A file changed only by
  // a command Claude ran isn't one of them. A file in the session's folder is restored in
  // cwd, as claude keeps its path from the folder, so a fork's rollback restores its own
  // worktree's copies.
  static async rewind({ sessionId, messageId, cwd, dryRun }: { sessionId: string; messageId: string; cwd: string | undefined; dryRun: boolean }): Promise<Rewind> {
    if (!RewindFiles.UUID.test(sessionId) || !RewindFiles.UUID.test(messageId)) {
      return { error: "The app couldn't tell which message to go back to." };
    }
    const asked = await OneOffClaude.ask({
      args: ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--resume', sessionId],
      cwd,
      id: `rewind-${crypto.randomUUID()}`,
      request: { subtype: 'rewind_files', user_message_id: messageId, dry_run: dryRun },
      ms: RewindFiles.ANSWER_MS,
    });
    return RewindFiles.outcomeOf(asked);
  }

  // What came of the rewind, from what came of asking claude for it (asked; see
  // OneOffAnswer): what claude's answer says (see rewindOf), or why it couldn't put the
  // files back, such as a session that isn't there, in claude's words when it gave some.
  private static outcomeOf(asked: OneOffAnswer): Rewind {
    switch (asked.kind) {
      case 'answered':
        if (asked.response.subtype !== 'success') return { error: asked.response.error || "Claude couldn't put the files back." };
        return RewindFiles.rewindOf(asked.response.response);
      case 'late':
        return { error: "Claude didn't answer in time." };
      case 'failed':
        return { error: asked.error.code === 'ENOENT' ? 'Could not find the claude command. Is Claude Code installed?' : asked.error.message };
      case 'ended':
        return { error: asked.failure || asked.stderr.trim() || `claude exited with code ${asked.code} without putting the files back.` };
    }
  }

  // What a rewind came to, from claude's answer to the request (reply): whether it can put
  // the files back (canRewind), and why not (error); and for a dry run, the files it would
  // change, by their absolute paths (filesChanged).
  static rewindOf(reply: unknown): Rewind {
    if (typeof reply !== 'object' || reply === null) return { error: "Claude couldn't put the files back." };
    if (!('canRewind' in reply) || reply.canRewind !== true) {
      const error = 'error' in reply && typeof reply.error === 'string' ? reply.error : '';
      return { error: error || "Claude couldn't put the files back." };
    }
    const changed = 'filesChanged' in reply && Array.isArray(reply.filesChanged) ? reply.filesChanged : [];
    return { files: changed.filter((file): file is string => typeof file === 'string') };
  }

  // What the rollback's confirmation says of the files (see RollbackPreview), from what a
  // dry run came to (rewind), in the session's folder: the files it would restore, each
  // by its path from the folder, or by its absolute path when it's anywhere else; or why
  // none can be restored, in words that follow "Files can't be restored: ".
  static previewOf(rewind: Rewind, folder: string): RollbackPreview {
    if (rewind.error === undefined) return { files: rewind.files.map((file) => RewindFiles.shownPath(file, folder)) };
    if (rewind.error === RewindFiles.NO_CHECKPOINT) return { unavailable: 'the agent kept no checkpoint of them from before this exchange' };
    if (rewind.error === RewindFiles.CHECKPOINTS_OFF) return { unavailable: "file checkpointing is turned off in Claude Code's settings" };
    return { unavailable: rewind.error };
  }

  // A file's path from folder, when it's in it, or else its absolute path.
  private static shownPath(file: string, folder: string) {
    const relative = path.relative(folder, file);
    const outside = !relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative);
    return outside ? file : relative;
  }
}
