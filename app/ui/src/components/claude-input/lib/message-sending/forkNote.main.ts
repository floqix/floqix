// Runs in the main process (see the top of main.ts): what a fork's Claude is told, with the
// fork's first message (see MessageSending), about the folder it works in. It needs nothing
// of Electron's, so the tests beside it can load it.
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import { ContentBlocks } from '../contentBlocks.main.ts';

export class ForkNote {
  // Text that runs one of Claude Code's slash commands, such as /compact, as
  // ClaudeInput.tsx tells them apart.
  private static readonly SLASH_COMMAND = /^\/[\w:-]+(?:\s|$)/;

  // What tells Claude, in a session forked into a git worktree of its own, which works in
  // cwd, that the files its conversation named before, in the folders it worked in then
  // (formerFolders), are the copies of the sessions it was forked from: without it, it
  // would go on editing files by the paths it used there, in another session's folder. It
  // goes with the fork's first message (see withNote), as Claude Code adds its own
  // notes to a message, in a system-reminder. Undefined for any other session, whose
  // formerFolders are empty.
  static of(formerFolders: string[], cwd?: string) {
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
  // you wrote) with the note a fork's first message carries (note, see of)
  // after it, as a block of its own. The note goes in the conversation rather than in the
  // system prompt, as claude keeps the system prompt a conversation started with, which a
  // fork takes from the session it forks (see --system-prompt-snapshot in claude's help),
  // and in the conversation, every later turn has it. A slash command goes as it is, as
  // the note could keep claude from taking it for one, and so the fork goes without the
  // note then.
  static withNote(content: MessageContent, prompt: string, note?: string): MessageContent {
    if (!note || ForkNote.SLASH_COMMAND.test(prompt.trim())) return content;
    const blocks = typeof content === 'string' ? [{ type: 'text', text: content }] : ContentBlocks.of(content);
    return [...blocks, { type: 'text', text: note }];
  }
}
