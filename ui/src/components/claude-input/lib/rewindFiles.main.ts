// Runs in the main process (see the top of main.ts): putting the files Claude changed
// back as they were at a message of the conversation, for a rollback (see
// 'claude:rollback' in ClaudeInput.main.ts), from the file checkpoints claude keeps (see
// ClaudeCommand.environment in claudeCommand.main.ts). It needs nothing of Electron's, so
// the test beside it can load it.
import crypto from 'node:crypto';
import path from 'node:path';
import type { RollbackPreview } from '../../../lib/bridge.ts';
import { ClaudeCommand } from '../claudeCommand.main.ts';
import type { StreamMessage } from './interfaces/StreamMessage.main.ts';

// What came of asking claude to put the files back: the files it changes, or would, by
// their full paths (files), or why it can't (error).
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
  // the model, as asked on its stdin (a rewind_files control request), and exits once
  // stdin closes. claude keeps a checkpoint before Claude first changes each file after
  // each message you send (see ClaudeCommand.environment in claudeCommand.main.ts), and
  // puts back every file it has a checkpoint of: one Claude created since goes, and one it
  // changed gets its contents back. A file changed only by a command Claude ran isn't one
  // of them. A file in the session's folder is put back in cwd, as claude keeps its path
  // from the folder, so a fork's rollback puts back its own worktree's copies.
  static rewind({ sessionId, messageId, cwd, dryRun }: { sessionId: string; messageId: string; cwd: string | undefined; dryRun: boolean }): Promise<Rewind> {
    if (!RewindFiles.UUID.test(sessionId) || !RewindFiles.UUID.test(messageId)) {
      return Promise.resolve({ error: "The app couldn't tell which message to go back to." });
    }
    const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--resume', sessionId];
    const child = ClaudeCommand.spawn(args, { cwd });
    const id = `rewind-${crypto.randomUUID()}`;
    return new Promise((resolve) => {
      let settled = false;
      let partial = '';
      let stderr = '';
      // Why claude ended without answering, when it said, such as a session that isn't
      // there.
      let failure: string | undefined;
      const timer = setTimeout(() => {
        settle({ error: "Claude didn't answer in time." });
        child.kill();
      }, RewindFiles.ANSWER_MS);

      function settle(rewind: Rewind) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        // Closing stdin lets claude exit.
        child.stdin.end();
        resolve(rewind);
      }

      function read(line: string) {
        let message: StreamMessage;
        try {
          message = JSON.parse(line);
        } catch {
          return;
        }
        if (message.type === 'result' && message.is_error) {
          failure = message.errors?.filter((each) => typeof each === 'string').join('\n') || message.result || failure;
        }
        const response = message.type === 'control_response' ? message.response : undefined;
        if (response?.request_id !== id) return;
        if (response.subtype !== 'success') {
          settle({ error: response.error || "Claude couldn't put the files back." });
          return;
        }
        settle(RewindFiles.rewindOf(response.response));
      }

      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk: string) => {
        const lines = (partial + chunk).split('\n');
        partial = lines.pop() ?? '';
        lines.forEach(read);
      });
      child.stderr.setEncoding('utf8');
      child.stderr.on('data', (chunk: string) => {
        stderr = (stderr + chunk).slice(-4096);
      });
      child.on('error', (error: NodeJS.ErrnoException) => {
        settle({ error: error.code === 'ENOENT' ? 'Could not find the claude command. Is Claude Code installed?' : error.message });
      });
      child.on('close', (code) => {
        read(partial);
        settle({ error: failure || stderr.trim() || `claude exited with code ${code} without putting the files back.` });
      });
      // If claude never started, writing to it fails as well; the error event says why.
      child.stdin.on('error', () => {});
      const request = { subtype: 'rewind_files', user_message_id: messageId, dry_run: dryRun };
      child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: id, request })}\n`);
    });
  }

  // What a rewind came to, from claude's answer to the request (reply): whether it can put
  // the files back (canRewind), and why not (error); and for a dry run, the files it would
  // change, by their full paths (filesChanged).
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
  // dry run came to (rewind), in the session's folder: the files it would put back, each
  // by its path from the folder, or by its whole path when it's anywhere else; or why none
  // can be put back, in words that follow "Files can't be restored: ".
  static previewOf(rewind: Rewind, folder: string): RollbackPreview {
    if (rewind.error === undefined) return { files: rewind.files.map((file) => RewindFiles.shownPath(file, folder)) };
    if (rewind.error === RewindFiles.NO_CHECKPOINT) return { unavailable: 'the agent kept no copy of them from before this exchange' };
    if (rewind.error === RewindFiles.CHECKPOINTS_OFF) return { unavailable: "file checkpointing is turned off in Claude Code's settings" };
    return { unavailable: rewind.error };
  }

  // A file's path from folder, when it's in it, or else its whole path.
  private static shownPath(file: string, folder: string) {
    const relative = path.relative(folder, file);
    const outside = !relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative);
    return outside ? file : relative;
  }
}
