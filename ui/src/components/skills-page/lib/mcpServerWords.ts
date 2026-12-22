import type { McpServer } from '@/lib/bridge';

// What the Skills page says of an MCP server, in words: on its row, what it runs or is
// for, and its tools or what stops it; in its details, what its state means, where
// Claude has it and how it runs; and on the line that folds away the system MCP servers,
// how many there are.
export class McpServerWords {
  // How many tools a server gives Claude, such as "8 tools".
  static toolCount(count: number) {
    return count === 1 ? '1 tool' : `${count} tools`;
  }

  // The line under a server's name on its row: what it's for, when the app knows, as for
  // a system MCP server; or else what it runs, its command or its address; or else where
  // it comes from.
  static line(server: McpServer) {
    return server.description || server.runs || server.place;
  }

  // What a server's row says at its right: how many tools it gives Claude once connected,
  // or what stops it.
  static status(server: McpServer) {
    if (server.status === 'needs-sign-in') return 'Needs sign-in';
    if (server.status === 'failed') return "Can't connect";
    if (server.status === 'connecting') return 'Connecting…';
    if (server.status === 'off') return 'Off';
    return McpServerWords.toolCount(server.tools.length);
  }

  // What a server's state means, as its details say it.
  static state(server: McpServer) {
    if (server.status === 'needs-sign-in' && server.scope === 'claude.ai') {
      return "It's waiting for you to sign in to it on claude.ai, where it's a connector on your account. Claude can use its tools once you have.";
    }
    if (server.status === 'needs-sign-in') return "It's waiting for you to sign in. Run /mcp in Claude Code, in a terminal, to sign in, and Claude can use its tools.";
    if (server.status === 'failed') return `Claude Code couldn't connect to it${server.problem ? `: ${server.problem}` : '.'}`;
    if (server.status === 'connecting') return 'Claude Code was still connecting to it when Floqix stopped waiting.';
    if (server.status === 'off') return "It's turned off in Claude Code's settings, so Claude doesn't have it.";
    return `Connected, with ${McpServerWords.toolCount(server.tools.length)}.`;
  }

  // Where Claude has a server, by where it comes from.
  static whereClaudeUsesIt(server: McpServer) {
    if (server.scope === 'system') return 'Claude has it in every session, as it comes with Floqix.';
    if (server.scope === 'personal') return "Claude has it in every session, as it's in your Claude Code settings.";
    if (server.scope === 'claude.ai') return 'Claude has it in every session, as a connector on your claude.ai account.';
    if (server.scope === 'plugin') return 'Claude has it in every session, from a plugin installed in Claude Code.';
    if (server.scope === 'organization') return "Claude has it in every session, as your organization's settings give it.";
    if (server.scope === 'project') return "Claude has it in sessions in your home folder, from its .mcp.json.";
    return 'Claude Code has it in every session.';
  }

  // How a server runs, by how Claude Code reaches it, said over what it runs (see
  // showsWhatRuns).
  static howItRuns(server: McpServer) {
    if (server.transport === 'stdio') return 'Claude Code starts it on this computer, with:';
    if (server.transport === 'web') return 'Claude Code reaches it on the web, at:';
    if (server.transport === 'claude.ai') return 'claude.ai runs it, and Claude Code reaches it through your account, at:';
    return 'Floqix answers it itself: claude hands it each call, with no program or port of its own.';
  }

  // Whether a server's details show what it runs, its command or address, under how it
  // runs: all but the app's own, which runs nothing.
  static showsWhatRuns(server: McpServer) {
    return server.transport !== 'app' && server.runs !== '';
  }

  // The line that folds away the system MCP servers, such as "1 system MCP server".
  static systemServers(count: number) {
    return count === 1 ? '1 system MCP server' : `${count} system MCP servers`;
  }
}
