// Runs in the main process (see the top of main.ts): what you've added to Claude, which the Skills
// page lists and Floqix copies to each of your projects: the one of each part that the rest of the
// app goes through, for its whole run. The MCP servers and plugins are Claude Code's (see
// ClaudeMcpServers and ClaudePlugins), and each project's .floqix folder has the copies (see
// FloqixFolders), which the claude of a session there starts with.
import { ClaudeMcpServersProvider } from './claude-mcp-servers/claudeMcpServersProvider.main.ts';
import { ClaudePluginsProvider } from './claude-plugins/claudePluginsProvider.main.ts';
import { FloqixFolders } from './floqix-folders/floqixFolders.main.ts';

export class Customizations {
  static readonly mcp = ClaudeMcpServersProvider.get();
  static readonly plugins = ClaudePluginsProvider.get();

  // From the moment the page reads its projects.
  static readonly folders = new FloqixFolders(Customizations.plugins, Customizations.mcp);
}
