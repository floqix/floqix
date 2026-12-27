// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: claude mcp remove, which takes an MCP server out of Claude Code's settings, for
// the Skills page to remove one of yours (see McpServerRemoval).
import type { McpConfigScope, McpServerChange } from '../../../../../../lib/bridge.ts';
import { ClaudeCommand } from '../../../../../../lib/claude-command/claudeCommand.main.ts';

export class ClaudeMcpRemove {
  // How long claude may take, which it does only when something's wrong: it reads its
  // settings, writes them, and ends.
  private static readonly TIME_LIMIT_MS = 30_000;

  // Removes the server named name from the Claude Code settings that scope says (see
  // McpConfigScope), as claude mcp remove does in the folder cwd: by default your home
  // folder, where the Skills page asks claude which servers it has (see
  // SkillsPage.main.ts), so a server in a folder's own settings is removed from that
  // folder's. Resolves with what came of it, in claude's words when it couldn't.
  static async run(name: string, scope: McpConfigScope, cwd?: string): Promise<McpServerChange> {
    const outcome = await ClaudeCommand.run(ClaudeMcpRemove.args(name, scope), ClaudeMcpRemove.TIME_LIMIT_MS, cwd);
    if (outcome.kind === 'late') return { problem: "Claude Code didn't remove it in time." };
    if (outcome.kind === 'failed') return { problem: ClaudeMcpRemove.whyNotStarted(outcome.error) };
    if (outcome.code === 0) return {};
    return { problem: outcome.said.trim() || `Claude Code couldn't remove it, and exited with code ${String(outcome.code)}.` };
  }

  // claude's arguments for removing the server named name from scope's settings, the name
  // last, after --, so that a name starting with a dash is taken as a name.
  static args(name: string, scope: McpConfigScope) {
    return ['mcp', 'remove', '--scope', scope, '--', name];
  }

  // Why claude couldn't start (error), in a sentence.
  private static whyNotStarted(error: NodeJS.ErrnoException) {
    if (error.code === 'ENOENT') return "Claude Code isn't installed, so Floqix can't remove it.";
    return `Claude Code couldn't start: ${error.message}`;
  }
}
