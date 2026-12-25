// Runs in the main process (see the top of main.ts): restoring the files Claude changed
// to how they were at a message of the conversation, for a rollback (see
// 'claude:rollback' in ClaudeInput.main.ts), from the file checkpoints claude keeps (see
// ClaudeCommand.environment in claudeCommand.main.ts). It needs nothing of Electron's, so
// the test beside it can load it.
import crypto from 'node:crypto';
import { OneOffClaude, type OneOffAnswer } from './oneOffClaude.main.ts';

// What came of asking claude to restore the files: the files it changes, or would, by
// their absolute paths (files), or why it can't (error).
export type Rewind = { files: string[]; error?: undefined } | { error: string; files?: undefined };

export class RewindFiles {
  // How long claude has to answer before it times out: it answers in a second or two,
  // without calling the model.
  private static readonly ANSWER_MS = 60_000;

  // The ID claude gives the conversation, and the IDs of the messages in it, as the page
  // sends them: UUIDs, which go on claude's command line and in its requests as they are.
  private static readonly UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  // Restores the files Claude changed in the session sessionId, in the folder cwd, to how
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
  // OneOffAnswer): what claude's answer says (see rewindOf), or why it couldn't restore
  // the files, such as a session that isn't there, in claude's words when it gave some.
  private static outcomeOf(asked: OneOffAnswer): Rewind {
    switch (asked.kind) {
      case 'answered':
        if (asked.response.subtype !== 'success') return { error: asked.response.error || "Claude couldn't restore the files." };
        return RewindFiles.rewindOf(asked.response.response);
      case 'late':
        return { error: "Claude didn't answer in time." };
      case 'failed':
        return { error: asked.error.code === 'ENOENT' ? 'Could not find the claude command. Is Claude Code installed?' : asked.error.message };
      case 'ended':
        return { error: asked.failure || asked.stderr.trim() || `claude exited with code ${asked.code} without restoring the files.` };
    }
  }

  // What a rewind came to, from claude's answer to the request (reply): whether it can
  // restore the files (canRewind), and why not (error); and for a dry run, the files it
  // would change, by their absolute paths (filesChanged).
  static rewindOf(reply: unknown): Rewind {
    if (typeof reply !== 'object' || reply === null) return { error: "Claude couldn't restore the files." };
    if (!('canRewind' in reply) || reply.canRewind !== true) {
      const error = 'error' in reply && typeof reply.error === 'string' ? reply.error : '';
      return { error: error || "Claude couldn't restore the files." };
    }
    const changed = 'filesChanged' in reply && Array.isArray(reply.filesChanged) ? reply.filesChanged : [];
    return { files: changed.filter((file): file is string => typeof file === 'string') };
  }
}
