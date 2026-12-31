import type { McpServer } from '@/lib/bridge';
import { McpServerScopes } from '@/components/skills-page/lib/mcp-server-words/mcp-server-scope/mcpServerScopes';
import { McpServerStatuses } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatuses';
import { McpTransports } from '@/components/skills-page/lib/mcp-server-words/mcp-transport/mcpTransports';

// What the Skills page says of an MCP server, in words: on its row, what it runs or is
// for, and its tools or what stops it; on its page, what its state means, where
// Claude has it and how it runs; in the dialog that asks before it's removed, what
// removing it does, by where it comes from (see RealClaudeMcpServers in
// lib/claude-mcp-servers/real-claude-mcp-servers/); and on the lines that fold away the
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

  // What a server's state means, as its page says it.
  static state(server: McpServer) {
    return McpServerStatuses.of(server.status).meaning(server);
  }

  // What the dialog asks before server is removed, by where it comes from.
  static removalQuestion(server: McpServer) {
    return McpServerScopes.of(server.scope).removalQuestion(server.name);
  }

  // What follows from removing server, said under the question, by where it comes from.
  static removalOutcome(server: McpServer) {
    return McpServerScopes.of(server.scope).removalOutcome();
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

  // Whether a server's page shows what it runs, its command or URL, under how it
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
