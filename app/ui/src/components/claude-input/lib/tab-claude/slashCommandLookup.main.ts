import type { SlashCommand } from '../../../../lib/bridge.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { OneOffClaude } from '../../../../lib/oneOffClaude.main.ts';
import { ClaudeStart } from './claude-start/claudeStart.main.ts';
import { SlashCommandReplies } from './slashCommandReplies.main.ts';

// Runs in the main process (see the top of main.ts): finds out which slash commands a
// chat's claude would have, for the text box's menu, before the chat's own claude has
// started, from a claude started only to say (see OneOffClaude), which names every command
// it has as it initializes.
export class SlashCommandLookup {
  // The slash commands a claude would have, started for purpose (such as commands3, for
  // the chat of the tab with the ID 3), working in the folder cwd, on host when the session is
  // on one, with the skills installed in its session linked into skillsFolder; undefined when
  // claude couldn't say, as when it isn't installed or the host can't be reached in time.
  static async list(purpose: string, cwd: string | undefined, host: HostClient | undefined, skillsFolder: string): Promise<SlashCommand[] | undefined> {
    const { answer: start } = await OneOffClaude.ask(ClaudeStart.startForLookup(purpose, cwd, host, skillsFolder), (claude) => claude.initializationResult());
    return start && SlashCommandReplies.menuCommandsOf(start.commands);
  }
}
