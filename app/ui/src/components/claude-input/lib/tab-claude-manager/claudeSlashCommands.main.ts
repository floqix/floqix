import { OneOffClaude } from '../../../../lib/oneOffClaude.main.ts';
import { ClaudeStarter } from './claude-starter/claudeStarter.main.ts';
import type { ClaudeWorkplace } from './interfaces/ClaudeWorkplace.main.ts';
import type { SessionAdditions } from './interfaces/SessionAdditions.main.ts';
import { SlashCommandReplies } from './slashCommandReplies.main.ts';

// Runs in the main process (see the top of main.ts): the slash commands that a chat's claude
// would have, for the text box's menu, before the chat's own claude has started, as a claude
// says that's started only to say (see OneOffClaude), which names every command it has as it
// initializes.
export class ClaudeSlashCommands {
  // The slash commands a claude would have, started for purpose (such as commands3, for
  // the chat of the tab with the ID 3), working at workplace, with what the app adds to its
  // session (additions); undefined when claude couldn't say, as when it isn't installed or the
  // host can't be reached in time.
  static async list(purpose: string, additions: SessionAdditions, workplace: ClaudeWorkplace) {
    const { answer: start } = await OneOffClaude.ask(ClaudeStarter.startForLookup(purpose, additions, workplace), (claude) => claude.initializationResult());
    return start && SlashCommandReplies.menuCommandsOf(start.commands);
  }
}
