// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: removing an MCP server from Claude Code for the Skills page, as the user
// picked from a design review, and putting one back. As the user agreed, removing it
// holds for every Claude Code session on the local machine, in Floqix and in a terminal.
//
// A server in Claude Code's settings is removed from them, as claude mcp remove does
// (see ClaudeMcpRemove). Any other, such as a connector on your claude.ai account, which
// Floqix can't take out of where it comes from, is blocked by its name in your own Claude
// Code settings instead (see DeniedMcpServers), and stays where it comes from, so putting
// it back is only to stop blocking it. A server that comes with Floqix is never removed,
// nor is one by the name of one, which blocking would block too.
import type { McpServer, McpServerChange } from '../../../../../../lib/bridge.ts';
import { SystemMcpServers } from '../../../systemMcpServers.main.ts';
import { ClaudeMcpRemove } from './claudeMcpRemove.main.ts';
import { ClaudeSettingsFile } from './claudeSettingsFile.main.ts';
import { DeniedMcpServers } from './deniedMcpServers.main.ts';

export class McpServerRemoval {
  // Claude Code's settings a server can be taken out of (see McpServer's configScope).
  private static readonly CONFIG_SCOPES = new Set<string>(['user', 'local', 'project']);

  // Why a server that comes with Floqix isn't removed.
  private static readonly COMES_WITH_FLOQIX = "It comes with Floqix, so it can't be removed.";

  // Removes server from Claude Code: out of the settings it's in, or, for one that isn't
  // in them, blocked in your own settings (settingsFile), and resolves with what came of
  // it.
  static async remove(server: McpServer, settingsFile = ClaudeSettingsFile.path()): Promise<McpServerChange> {
    if (McpServerRemoval.comesWithFloqix(server)) return { problem: McpServerRemoval.COMES_WITH_FLOQIX };
    const configScope = McpServerRemoval.configScopeOf(server);
    if (configScope) return ClaudeMcpRemove.run(server.name, configScope);
    return McpServerRemoval.changed(() => DeniedMcpServers.add(settingsFile, server.name));
  }

  // Has Claude Code load the removed server named name again, as your own settings
  // (settingsFile) stop blocking it, and says what came of it.
  static putBack(name: string, settingsFile = ClaudeSettingsFile.path()): McpServerChange {
    return McpServerRemoval.changed(() => DeniedMcpServers.remove(settingsFile, name));
  }

  // The names of the servers your own settings (settingsFile) block, each removed here or
  // in them by hand, to list them as removed.
  static removed(settingsFile = ClaudeSettingsFile.path()) {
    return DeniedMcpServers.names(settingsFile);
  }

  // Whether server comes with Floqix, or, not being in Claude Code's settings, would be
  // blocked by the name of one that does.
  private static comesWithFloqix(server: McpServer) {
    if (server.scope === 'system') return true;
    return !McpServerRemoval.configScopeOf(server) && SystemMcpServers.list().some((each) => each.name === server.name);
  }

  // The Claude Code settings server is in, or undefined for one that isn't in them. The
  // page sends server back as it was given it; its configScope is still checked, as it
  // goes to claude.
  private static configScopeOf(server: McpServer) {
    return server.configScope && McpServerRemoval.CONFIG_SCOPES.has(server.configScope) ? server.configScope : undefined;
  }

  // What came of making a change to your settings (change): nothing, or why it couldn't
  // be made, as its error says.
  private static changed(change: () => void): McpServerChange {
    try {
      change();
      return {};
    } catch (error) {
      return { problem: error instanceof Error ? error.message : String(error) };
    }
  }
}
