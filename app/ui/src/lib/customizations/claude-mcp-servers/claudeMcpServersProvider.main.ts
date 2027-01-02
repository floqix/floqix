// Runs in the main process (see the top of main.ts): says which MCP servers the app shows of
// Claude Code's: those of the claude that's installed, or in an app started with --mock-claude,
// whose claude is a mock, a mock of them, so they can be tried and checked at no cost, and
// removed and put back, without touching Claude Code's settings.
import { AppFlags } from '../../app-flags/appFlags.main.ts';
import type { ClaudeMcpServers } from './claudeMcpServers.main.ts';
import { MockClaudeMcpServers } from './mockClaudeMcpServers.main.ts';
import { RealClaudeMcpServers } from './real-claude-mcp-servers/realClaudeMcpServers.main.ts';

export class ClaudeMcpServersProvider {
  // Claude Code's MCP servers.
  static get(): ClaudeMcpServers {
    return AppFlags.MOCK_CLAUDE.isGiven() ? new MockClaudeMcpServers() : new RealClaudeMcpServers();
  }
}
