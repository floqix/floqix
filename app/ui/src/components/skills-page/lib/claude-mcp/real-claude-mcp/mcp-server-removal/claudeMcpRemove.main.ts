// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: claude mcp remove, which takes an MCP server out of your own Claude Code
// settings, for the Skills page to remove one of yours (see McpServerRemoval).
import type { McpServerChange } from '../../../../../../lib/bridge.ts';
import { ClaudeCommand } from '../../../../../../lib/claude-command/claudeCommand.main.ts';

export class ClaudeMcpRemove {
  // How long claude may take, which it does only when something's wrong: it reads its
  // settings, writes them, and ends.
  private static readonly TIME_LIMIT_MS = 30_000;

  // Removes the server named name from your settings, with a claude that runs in the folder
  // cwd: by default your home folder, as for all the page asks of claude. Resolves with what
  // came of it, in claude's words when it couldn't.
  static async run(name: string, cwd?: string): Promise<McpServerChange> {
    const outcome = await ClaudeCommand.run(ClaudeMcpRemove.args(name), ClaudeMcpRemove.TIME_LIMIT_MS, cwd);
    if (outcome.late) return { problem: "Claude Code didn't remove it in time." };
    if (outcome.error) return { problem: ClaudeMcpRemove.whyNotStarted(outcome.error) };
    if (outcome.code === 0) return {};
    return { problem: outcome.said.trim() || `Claude Code couldn't remove it, and exited with code ${String(outcome.code)}.` };
  }

  // claude's arguments for removing the server named name from your settings for every
  // folder (its user scope), the name last, after --, so that a name starting with a dash is
  // taken as a name.
  static args(name: string) {
    return ['mcp', 'remove', '--scope', 'user', '--', name];
  }

  // Why claude couldn't start (error), in a sentence.
  private static whyNotStarted(error: NodeJS.ErrnoException) {
    if (error.code === 'ENOENT') return "Claude Code isn't installed, so Floqix can't remove it.";
    return `Claude Code couldn't start: ${error.message}`;
  }
}
