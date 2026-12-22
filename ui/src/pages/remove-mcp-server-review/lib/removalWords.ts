import type { McpServer } from '@/lib/bridge';

// What the demos say of removing an MCP server, which depends on where the server comes
// from. One in Claude Code's settings comes out of them, as claude mcp remove takes it
// out. A connector on a claude.ai account isn't in them, and Floqix can't change the
// account, so removing it blocks it in Claude Code's settings instead, and it stays on the
// account; so does one that a plugin or an organization gives.
export class RemovalWords {
  // Why the MCP server that comes with Floqix can't be removed, or turned off, as pointing
  // at its greyed-out Remove, or its switch, says.
  static readonly WHY_NOT_REMOVED = "It comes with Floqix, so it can't be removed.";
  static readonly WHY_NOT_OFF = "It comes with Floqix, so it can't be turned off.";

  // What the removed servers are, said over them once they're unfolded.
  static readonly REMOVED_WHAT = "Claude Code doesn't load them anymore. They're still connectors on your claude.ai account.";

  // What the system MCP servers are, said over them once they're unfolded, as on the page.
  static readonly SYSTEM_WHAT = 'They come with Floqix, and Claude has them in every session.';

  // Whether removing server blocks it in Claude Code, rather than taking it out of Claude
  // Code's settings, as Floqix can't take it out of where it comes from.
  static blocks(server: McpServer) {
    return server.scope === 'claude.ai' || server.scope === 'plugin' || server.scope === 'organization';
  }

  // What the popup asks before server is removed.
  static question(server: McpServer) {
    return RemovalWords.blocks(server) ? `Remove ${server.name} from Claude Code?` : `Remove ${server.name}?`;
  }

  // What follows from removing server, said under the question.
  static outcome(server: McpServer) {
    if (RemovalWords.blocks(server)) {
      return 'Claude Code stops loading it in every session, in Floqix and in a terminal. It stays a connector on your claude.ai account, which you can remove on claude.ai.';
    }
    if (server.scope === 'project') return 'It comes out of the .mcp.json in your home folder. To have it again, add it with claude mcp add.';
    return "It comes out of your Claude Code settings, so Claude won't have it in any session, in Floqix or in a terminal. To have it again, add it with claude mcp add.";
  }

  // What a removed connector's details say of its state.
  static readonly REMOVED_STATE =
    "Removed. Claude Code doesn't load it in any session, in Floqix or in a terminal. It's still a connector on your claude.ai account, and Put back has Claude Code load it again.";

  // What a turned-off server's details say of its state.
  static readonly OFF_STATE =
    "Turned off. Claude Code doesn't load it in any session, in Floqix or in a terminal, until you turn it on again. Nothing about it is lost.";

  // What a connector's details say of removing it, where its switch only turns it off.
  static readonly CONNECTOR_REMOVAL =
    "It's a connector on your claude.ai account, which Floqix can't change. Its switch turns it off in Claude Code, and claude.ai's Connectors page removes it from your account.";

  // The line that folds away the removed servers, such as "1 removed MCP server".
  static removedServers(count: number) {
    return count === 1 ? '1 removed MCP server' : `${count} removed MCP servers`;
  }

  // What the bar that offers Undo says, once server is removed.
  static removed(server: McpServer) {
    return `Removed ${server.name}`;
  }
}
