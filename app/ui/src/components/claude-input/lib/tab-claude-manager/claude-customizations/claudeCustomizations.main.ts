// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the skills, MCP servers and plugins that Claude would have in a session that works
// on a task, for the task's page (see TaskEditor), as a claude says that's started only to say
// (see OneOffClaude), in the folder of the task's project.
import type { ClaudeCli } from '../../../../../lib/claude-cli/claudeCli.main.ts';
import type { ClaudeClient } from '../../../../../lib/claude-client/claudeClient.main.ts';
import { OneOffClaude } from '../../../../../lib/oneOffClaude.main.ts';
import type { SessionCustomizations } from '../../../../../lib/customizations/floqix-folders/session-customizations/sessionCustomizations.main.ts';
import { CustomizationReplies } from './customizationReplies.main.ts';

export class ClaudeCustomizations {
  // What Claude would have (see TaskCustomizations), as the claude that cli runs says, or
  // undefined when it couldn't say, as when it isn't installed or its host can't be reached in
  // time. customizations is what that claude has of what you've added to Claude, by its project's
  // switches, so as to tell the project's own skills from the copies of yours there.
  static async read(cli: ClaudeCli, customizations?: SessionCustomizations) {
    const { answer } = await OneOffClaude.ask(cli, (claude) => ClaudeCustomizations.ask(claude, customizations));
    return answer;
  }

  private static async ask(claude: ClaudeClient, customizations?: SessionCustomizations) {
    // Asked together, as claude answers them all at once, once it has started. It names its
    // MCP servers without waiting for them to connect.
    const [start, settings, mcpServers] = await Promise.all([claude.initializationResult(), claude.settings(), claude.mcpServerStatus()]);
    // Which plugins loaded, as one that the project enables may not be installed. claude
    // says only once it has loaded them again, a third of a second more, so it's asked only
    // for a project that enables one.
    const loaded = CustomizationReplies.enabledPlugins(settings).length > 0 ? await claude.reloadPlugins() : undefined;
    return start && CustomizationReplies.customizations(start, (name) => customizations?.isCopied(name) ?? false, { settings, mcpServers, loaded });
  }
}
