// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: Claude Code's MCP servers, for the Skills page: which it has, removing one, and
// putting one back; and those you've added to it, which the app gives Claude in a container and on an
// SSH host too (see SessionCopies). RealClaudeMcpServers has those of the claude that's installed,
// and MockClaudeMcpServers has servers of its own, for --mock-claude and the tests.
// ClaudeMcpServersProvider says which of them the app has.
import type { McpServerCopy } from '../../../../../host/src/protocol/interfaces/McpServerCopy.ts';
import type { McpCheck, McpServer, McpServerChange } from '../../bridge.ts';
import { ListedMcpServers } from './listedMcpServers.main.ts';
import type { McpStatusAnswer } from './McpStatusAnswer.main.ts';

export abstract class ClaudeMcpServers {
  // The check of the MCP servers under way, which a page that asks meanwhile shares, rather
  // than having Claude Code asked again.
  private underWay?: Promise<McpCheck>;

  // Whether the MCP server called name is a connector on a claude.ai account, which Claude has
  // wherever it's signed in to that account.
  static isConnector(name: string) {
    return ListedMcpServers.isConnector(name);
  }

  // Which MCP servers Claude has in every session, and how each is, as the page lists them
  // (see ListedMcpServers).
  check() {
    this.underWay ??= this.checked().finally(() => {
      this.underWay = undefined;
    });
    return this.underWay;
  }

  // The MCP servers removed that Claude Code now blocks, which it no longer says it has,
  // A to Z.
  removed() {
    return ListedMcpServers.removed(this.blockedNames());
  }

  // The MCP servers you've added to Claude Code for every folder, each with its config as your
  // settings have it, a token in it too. One that Claude Code blocks is removed, so it's left
  // out.
  added() {
    const blocked = new Set(this.blockedNames());
    return this.inYourSettings().filter(({ name }) => !blocked.has(name));
  }

  // Removes server from Claude Code, for every session, and resolves with what came of it. One in
  // your own Claude Code settings is taken out of them. Any other, such as a connector on your
  // claude.ai account, stays where it comes from, and Claude Code blocks it, for putBack to undo.
  // One that comes with Floqix can't be removed.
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
    return ListedMcpServers.checked(await this.ask());
  }
}
