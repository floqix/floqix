// Runs in the main process (see the top of main.ts): what you've added to Claude, which the Skills
// page lists and Floqix copies to each of your projects: the one of each part that the rest of the
// app goes through, for its whole run. The MCP servers and plugins are Claude Code's (see
// ClaudeMcpServers and ClaudePlugins), and each project's .floqix folder has the copies (see
// FloqixFolders), which the claude of a session there starts with.
//
// --mock-claude has the app work with a mock claude, which calls no model (see TabClaude in
// claude-input's lib/tab-claude-manager/tab-claude/tabClaude.main.ts), and which has MCP servers and
// plugins of its own (see MockClaudeMcpServers and MockClaudePlugins), so they can be tried and
// checked at no cost, and removed, put back, enabled, disabled and uninstalled, without touching
// Claude Code's settings.
import { app } from 'electron';
import type { ClaudeMcpServers } from './claude-mcp-servers/claudeMcpServers.main.ts';
import { MockClaudeMcpServers } from './claude-mcp-servers/mockClaudeMcpServers.main.ts';
import { RealClaudeMcpServers } from './claude-mcp-servers/real-claude-mcp-servers/realClaudeMcpServers.main.ts';
import type { ClaudePlugins } from './claude-plugins/claudePlugins.main.ts';
import { MockClaudePlugins } from './claude-plugins/mockClaudePlugins.main.ts';
import { RealClaudePlugins } from './claude-plugins/realClaudePlugins.main.ts';
import { FloqixFolders } from './floqix-folders/floqixFolders.main.ts';

export class Customizations {
  private static readonly MOCK_CLAUDE = app.commandLine.hasSwitch('mock-claude');

  static readonly mcp: ClaudeMcpServers = Customizations.MOCK_CLAUDE ? new MockClaudeMcpServers() : new RealClaudeMcpServers();
  static readonly plugins: ClaudePlugins = Customizations.MOCK_CLAUDE ? new MockClaudePlugins() : new RealClaudePlugins();

  // From the moment the page reads its projects.
  static readonly folders = new FloqixFolders(Customizations.plugins, Customizations.mcp);
}
