// Runs in the main process (see the top of main.ts): which of claude's sessions a run of
// the chat beside it goes on in, whether the folder it works in is there, and what a
// fork's Claude is told about that folder, for ClaudeInput.main.ts and the claude the chat
// works with (TabClaude, in lib/tab-claude/tabClaude.main.ts). Where its answers can be
// forked is ForkPoints's, beside TabClaude (forkPoints.main.ts). It needs nothing of
// Electron's, so the tests beside it can load it.
import fs from 'node:fs';
import path from 'node:path';
import type { ForkPoint } from '../../lib/bridge.ts';
import type { MessageContent } from './lib/attachments/attachments.main.ts';

export class ClaudeSession {
  // Text that runs one of Claude Code's slash commands, such as /compact, as
  // ClaudeInput.tsx tells them apart.
  private static readonly SLASH_COMMAND = /^\/[\w:-]+(?:\s|$)/;

  // Whether a session's folder (cwd) is one claude can start in: an absolute path to a
  // folder that's there now. Resolves with an error message when it isn't.
  static async folderProblem(cwd: string) {
    if (typeof cwd !== 'string' || !path.isAbsolute(cwd)) return "The app couldn't tell which folder the session is in.";
    try {
      if ((await fs.promises.stat(cwd)).isDirectory()) return undefined;
    } catch {
      // Gone, or out of reach: said below.
    }
    return `The project's folder isn't there any more: ${cwd}`;
  }

  // The arguments that tell claude which conversation a prompt goes on in: the session
  // sessionId, the chat's own; or, for a chat forked from another that has no session of
  // its own yet, a new one copied from forkFrom's session as it was at the entry
  // forkFrom.at, which leaves that session as it was (see ForkPoint); or else none, for a
  // new conversation. claude's answers then name the fork's own session, which later
  // prompts continue.
  static args(sessionId: string | null, forkFrom: ForkPoint | null) {
    if (sessionId) return ['--resume', sessionId];
    if (forkFrom) return ['--resume', forkFrom.sessionId, '--fork-session', '--resume-session-at', forkFrom.at];
    return [];
  }

  // What tells Claude, in a session forked into a git worktree of its own, which works in
  // cwd, that the files its conversation named before, in the folders it worked in then
  // (formerFolders), are the copies of the sessions it was forked from: without it, it
  // would go on editing files by the paths it used there, in another session's folder. It
  // goes with the fork's first message (see withForkNote), as Claude Code adds its own
  // notes to a message, in a system-reminder. Undefined for any other session, whose
  // formerFolders are empty.
  static forkedFolderNote(cwd: string | undefined, formerFolders: string[]) {
    if (!cwd || formerFolders.length === 0) return undefined;
    const former = formerFolders.join(' or ');
    return (
      '<system-reminder>\n' +
      `This conversation was forked from another session into a git worktree of its own, and it works in ${cwd} now. ` +
      `The files that earlier messages name in ${former} are the copies of the session it was forked from, which goes on working in them: ` +
      `use the same files at the same paths under ${cwd} instead, and leave that session's copies alone.\n` +
      '</system-reminder>'
    );
  }

  // A message to claude (content, as Attachments.messageContent makes it from the prompt
  // you wrote) with the note a fork's first message carries (note, see forkedFolderNote)
  // after it, as a block of its own. The note goes in the conversation rather than in the
  // system prompt, as claude keeps the system prompt a conversation started with, which a
  // fork takes from the session it forks (see --system-prompt-snapshot in claude's help),
  // and in the conversation, every later turn has it. A slash command goes as it is, as
  // the note could keep claude from taking it for one, and so the fork goes without the
  // note then.
  static withForkNote(content: MessageContent, prompt: string, note: string | undefined): MessageContent {
    if (!note || ClaudeSession.SLASH_COMMAND.test(prompt.trim())) return content;
    const blocks = typeof content === 'string' ? [{ type: 'text' as const, text: content }] : content;
    return [...blocks, { type: 'text', text: note }];
  }
}
