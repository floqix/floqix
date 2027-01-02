// Runs in the main process (see the top of main.ts): what you've added to Claude, which the Skills
// page lists and Claude has in each of your projects: the one of each part that the rest of the
// app goes through, for its whole run. The MCP servers and plugins are Claude Code's (see
// ClaudeMcpServers and ClaudePlugins), and your projects say what the claude of a session in each
// starts with (see CustomizedProjects).
import { ClaudeMcpServersProvider } from './claude-mcp-servers/claudeMcpServersProvider.main.ts';
import { ClaudePluginsProvider } from './claude-plugins/claudePluginsProvider.main.ts';
import { CustomizedProjects } from './customized-projects/customizedProjects.main.ts';

export class Customizations {
  static readonly mcp = ClaudeMcpServersProvider.get();
  static readonly plugins = ClaudePluginsProvider.get();

  // From the moment the page reads its projects.
  static readonly projects = new CustomizedProjects(Customizations.plugins, Customizations.mcp);
}
