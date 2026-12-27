import type { McpServer } from '@/lib/bridge';
import { McpServerScopes } from '@/components/skills-page/lib/mcp-server-scope/mcpServerScopes';
import { McpServerStatuses } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatuses';
import { McpTransports } from '@/components/skills-page/lib/mcp-transport/mcpTransports';

// What the Skills page says of an MCP server, in words: on its row, what it runs or is
// for, and its tools or what stops it; in its details, what its state means, where
// Claude has it and how it runs; in the dialog that asks before it's removed, what
// removing it does, by where it comes from (see McpServerRemoval in
// lib/claude-mcp/real-claude-mcp/mcp-server-removal/); and on the lines that fold away the
// removed and the system MCP servers, how many there are.
export class McpServerWords {
  // What the removed servers are, said over them once they're unfolded.
  static readonly REMOVED = "Your Claude Code settings block them, so Claude doesn't have them in any session.";

  // What the system MCP servers are, said over them once they're unfolded.
  static readonly SYSTEM = 'They come with Floqix, and Claude has them in every session.';

  // The line under a server's name on its row: what it's for, when the app knows, as for
  // a system MCP server; or else what it runs, its command or its URL; or else where
  // it comes from.
  static line(server: McpServer) {
    return server.description || server.runs || server.place;
  }

  // What a server's row says at its right: how many tools it gives Claude once connected,
  // or what stops it.
  static status(server: McpServer) {
    return McpServerStatuses.of(server.status).label(server);
  }

  // What a server's state means, as its details say it.
  static state(server: McpServer) {
    return McpServerStatuses.of(server.status).meaning(server);
  }

  // What the dialog asks before server is removed: from Claude Code, for one that stays
  // where it comes from, such as a connector on your claude.ai account.
  static removalQuestion(server: McpServer) {
    return server.configScope ? `Remove ${server.name}?` : `Remove ${server.name} from Claude Code?`;
  }

  // What follows from removing server, said under the question, by where it comes from.
  static removalOutcome(server: McpServer) {
    const everywhere = 'in Floqix and in a terminal';
    if (server.configScope === 'project') return `This removes it from the .mcp.json in your home folder, so Claude won't have it in sessions there, ${everywhere}. To have it again, add it with claude mcp add.`;
    if (server.configScope) return `This removes it from your Claude Code settings, so Claude won't have it in any session, ${everywhere}. To have it again, add it with claude mcp add.`;
    return McpServerScopes.of(server.scope).removalOutcome(`Your Claude Code settings will block it, so Claude won't have it in any session, ${everywhere}.`);
  }

  // Where Claude has a server, by where it comes from.
  static whereClaudeUsesIt(server: McpServer) {
    return McpServerScopes.of(server.scope).whereClaudeHasIt;
  }

  // How a server runs, by how Claude Code reaches it, said over what it runs (see
  // showsWhatRuns).
  static howItRuns(server: McpServer) {
    return McpTransports.of(server.transport).howItRuns;
  }

  // Whether a server's details show what it runs, its command or URL, under how it
  // runs: all but the app's own, which runs nothing.
  static showsWhatRuns(server: McpServer) {
    return McpTransports.of(server.transport).showsWhatRuns && server.runs !== '';
  }

  // The line that folds away the system MCP servers, such as "1 system MCP server".
  static systemServers(count: number) {
    return count === 1 ? '1 system MCP server' : `${count} system MCP servers`;
  }

  // The line that folds away the removed MCP servers, such as "2 removed MCP servers".
  static removedServers(count: number) {
    return count === 1 ? '1 removed MCP server' : `${count} removed MCP servers`;
  }
}
