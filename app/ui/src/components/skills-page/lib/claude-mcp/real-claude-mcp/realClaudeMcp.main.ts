// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers of the claude that's installed. It's asked for them in your
// home folder, as Claude Code's own settings and your claude.ai account say them there,
// rather than in any project's, whose .mcp.json would add its own. Those set for your home
// folder, rather than for every folder, are left out of its answer (see McpServers).
import os from 'node:os';
import type { McpServer } from '../../../../../lib/bridge.ts';
import { ChildProcessClaudeCli } from '../../../../../lib/claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient } from '../../../../../lib/claude-client/claudeClient.main.ts';
import { ClaudeMcp } from '../claudeMcp.main.ts';
import { McpStatusCheck } from '../mcpStatusCheck.main.ts';
import { McpServerRemoval } from './mcp-server-removal/mcpServerRemoval.main.ts';
import { UserMcpServers } from './userMcpServers.main.ts';

export class RealClaudeMcp extends ClaudeMcp {
  // How long the app waits for claude to say which MCP servers it has, as it connects to
  // each: a server on the web can take a while to answer, and one that never does shows as
  // still connecting.
  private static readonly CHECK_MS = 30_000;

  remove(server: McpServer) {
    return McpServerRemoval.remove(server);
  }

  putBack(name: string) {
    return McpServerRemoval.putBack(name);
  }

  protected ask() {
    return McpStatusCheck.run(new ChildProcessClaudeCli(ClaudeClient.ARGS, os.homedir()), RealClaudeMcp.CHECK_MS);
  }

  protected blockedNames() {
    return McpServerRemoval.removed();
  }

  protected inYourSettings() {
    return UserMcpServers.read();
  }
}
