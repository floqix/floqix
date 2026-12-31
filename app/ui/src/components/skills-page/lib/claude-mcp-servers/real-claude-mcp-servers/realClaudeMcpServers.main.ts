// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers of the claude that's installed. It's asked for them in your
// home folder, as Claude Code's own settings and your claude.ai account say them there,
// rather than in any project's, whose .mcp.json would add its own. Those set for your home
// folder, rather than for every folder, are left out of its answer (see ListedMcpServers).
//
// Removing one is as the user picked from a design review. As the user agreed, it holds for
// every Claude Code session on the local machine, in Floqix and in a terminal. A server in your
// Claude Code settings is removed from them (see UserMcpServers). Any other, such as a connector
// on your claude.ai account, which Floqix can't take out of where it comes from, is blocked by
// its name in your own Claude Code settings instead (see DeniedMcpServers), and stays where it
// comes from, so putting it back is only to stop blocking it. A server that comes with Floqix is
// never removed, nor is one by the name of one, which blocking would block too.
import os from 'node:os';
import type { McpServer, McpServerChange } from '../../../../../lib/bridge.ts';
import { ChildProcessClaudeCli } from '../../../../../lib/claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient } from '../../../../../lib/claude-client/claudeClient.main.ts';
import { SystemMcpServers } from '../../../../../lib/systemMcpServers.main.ts';
import { ClaudeMcpServers } from '../claudeMcpServers.main.ts';
import { DeniedMcpServers } from './denied-mcp-servers/deniedMcpServers.main.ts';
import { ReportedMcpServers } from './reportedMcpServers.main.ts';
import { UserMcpServers } from './userMcpServers.main.ts';

export class RealClaudeMcpServers extends ClaudeMcpServers {
  // How long the app waits for claude to say which MCP servers it has, as it connects to
  // each: a server on the web can take a while to answer, and one that never does shows as
  // still connecting.
  private static readonly CHECK_MS = 30_000;

  // Why a server that comes with Floqix isn't removed.
  private static readonly COMES_WITH_FLOQIX = "It comes with Floqix, so it can't be removed.";

  // The servers that your settings block.
  private readonly denied: DeniedMcpServers;

  constructor(denied = new DeniedMcpServers()) {
    super();
    this.denied = denied;
  }

  // Removes server from Claude Code: out of your settings, or, for one that isn't in them,
  // blocked in them, and resolves with what came of it.
  async remove(server: McpServer): Promise<McpServerChange> {
    if (RealClaudeMcpServers.comesWithFloqix(server)) return { problem: RealClaudeMcpServers.COMES_WITH_FLOQIX };
    if (RealClaudeMcpServers.isInSettings(server)) return UserMcpServers.remove(server.name);
    return RealClaudeMcpServers.changed(() => this.denied.add(server.name));
  }

  // Has Claude Code load the removed server named name again, as your own settings stop blocking
  // it, and says what came of it.
  putBack(name: string) {
    return RealClaudeMcpServers.changed(() => this.denied.remove(name));
  }

  protected ask() {
    return ReportedMcpServers.read(new ChildProcessClaudeCli(ClaudeClient.ARGS, os.homedir()), RealClaudeMcpServers.CHECK_MS);
  }

  // The names of the servers your own settings block, each removed here or in them by hand.
  protected blockedNames() {
    return this.denied.names();
  }

  protected inYourSettings() {
    return UserMcpServers.read();
  }

  // Whether server comes with Floqix, or, not being in your settings, would be blocked by
  // the name of one that does.
  private static comesWithFloqix(server: McpServer) {
    if (server.scope === 'system') return true;
    return !RealClaudeMcpServers.isInSettings(server) && SystemMcpServers.list().some((each) => each.name === server.name);
  }

  // Whether server is in your own Claude Code settings, for every folder.
  private static isInSettings(server: McpServer) {
    return server.scope === 'user';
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
