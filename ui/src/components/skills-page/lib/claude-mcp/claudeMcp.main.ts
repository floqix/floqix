// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the Skills page has Claude Code do with its MCP servers: say which it has,
// remove one, and put one back. RealClaudeMcp has the claude that's installed do it, and
// MockClaudeMcp does it on servers of its own, for --mock-claude and the tests.
import type { McpCheck, McpServer, McpServerChange } from '../../../../lib/bridge.ts';
import { McpServers } from './mcpServers.main.ts';
import type { McpStatusAnswer } from './mcpStatusCheck.main.ts';

export abstract class ClaudeMcp {
  // The check of the MCP servers under way, which a page that asks meanwhile shares, rather
  // than having Claude Code asked again.
  private underWay: Promise<McpCheck> | undefined;

  // Which MCP servers Claude has in every session, and how each is, as the page lists them
  // (see McpServers).
  check() {
    this.underWay ??= this.checked().finally(() => {
      this.underWay = undefined;
    });
    return this.underWay;
  }

  // The MCP servers removed that Claude Code now blocks, which it no longer says it has,
  // A to Z.
  removed() {
    return McpServers.removed(this.blockedNames());
  }

  // Removes server from Claude Code, for every session, and resolves with what came of it.
  abstract remove(server: McpServer): Promise<McpServerChange>;

  // Has Claude Code load the removed server named name again, and says what came of it.
  abstract putBack(name: string): McpServerChange;

  // What Claude Code answers when asked which MCP servers it has.
  protected abstract ask(): Promise<McpStatusAnswer>;

  // The names of the servers Claude Code blocks.
  protected abstract blockedNames(): string[];

  private async checked() {
    return McpServers.checked(await this.ask());
  }
}
