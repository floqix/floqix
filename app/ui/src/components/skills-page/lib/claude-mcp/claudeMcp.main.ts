// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the Skills page has Claude Code do with its MCP servers: say which it has,
// remove one, and put one back; and those you've added to it, which the app copies to your
// projects (see FloqixFolders). RealClaudeMcp has the claude that's installed do it, and
// MockClaudeMcp does it on servers of its own, for --mock-claude and the tests.
import type { McpServerCopy } from '../../../../../../host/src/interfaces/McpServerCopy.ts';
import type { McpCheck, McpServer, McpServerChange } from '../../../../lib/bridge.ts';
import { McpServers } from './mcpServers.main.ts';
import type { McpStatusAnswer } from './McpStatusAnswer.main.ts';

export abstract class ClaudeMcp {
  // The check of the MCP servers under way, which a page that asks meanwhile shares, rather
  // than having Claude Code asked again.
  private underWay?: Promise<McpCheck>;

  // Whether the MCP server called name is a connector on a claude.ai account, which Claude has
  // wherever it's signed in to that account.
  static isConnector(name: string) {
    return McpServers.isConnector(name);
  }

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

  // The MCP servers you've added to Claude Code for every folder, each with its config as your
  // settings have it, a token in it too. One that Claude Code blocks is removed, so it's left
  // out.
  added() {
    const blocked = new Set(this.blockedNames());
    return this.inYourSettings().filter(({ name }) => !blocked.has(name));
  }

  // Removes server from Claude Code, for every session, and resolves with what came of it.
  abstract remove(server: McpServer): Promise<McpServerChange>;

  // Has Claude Code load the removed server named name again, and says what came of it.
  abstract putBack(name: string): McpServerChange;

  // What Claude Code answers when asked which MCP servers it has.
  protected abstract ask(): Promise<McpStatusAnswer>;

  // The names of the servers Claude Code blocks.
  protected abstract blockedNames(): string[];

  // The MCP servers that your own Claude Code settings have for every folder.
  protected abstract inYourSettings(): McpServerCopy[];

  private async checked() {
    return McpServers.checked(await this.ask());
  }
}
