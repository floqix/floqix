// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers in Claude Code's user scope, which you've added for every folder, as
// claude mcp add --scope user does. They're read from the file where Claude Code keeps them, so
// each is there with all of its config, a token in it too, whether or not Claude Code can connect
// to it. One is removed by claude itself, with claude mcp remove.
import os from 'node:os';
import path from 'node:path';
import type { McpServerCopy } from '../../../../../../../host/src/protocol/interfaces/McpServerCopy.ts';
import type { McpServerChange } from '../../../../../lib/bridge.ts';
import { ClaudeCommand } from '../../../../../lib/claude-command/claudeCommand.main.ts';
import { JsonFile } from '../../../../../lib/jsonFile.main.ts';

export class UserMcpServers {
  // How long claude may take to remove one, which it does only when something's wrong: it reads
  // its settings, writes them, and ends.
  private static readonly REMOVE_MS = 30_000;

  // Claude Code's file, given the environment (env) and your home folder (home): .claude.json in
  // your home folder, unless CLAUDE_CONFIG_DIR names another.
  static file(env: NodeJS.ProcessEnv = process.env, home = os.homedir()) {
    return path.join(env.CLAUDE_CONFIG_DIR?.trim() || home, '.claude.json');
  }

  // The servers that file has, or none when it isn't there or can't be read.
  static read(file = UserMcpServers.file()): McpServerCopy[] {
    const read = JsonFile.read(file);
    const servers = typeof read === 'object' && read !== null && 'mcpServers' in read ? read.mcpServers : undefined;
    if (typeof servers !== 'object' || servers === null) return [];
    return Object.entries(servers)
      .filter(([, config]) => typeof config === 'object' && config !== null)
      .map(([name, config]) => ({ name, config }));
  }

  // Removes the server named name, with a claude that runs in the folder cwd: by default your
  // home folder, as for all the page asks of claude. Resolves with what came of it, in claude's
  // words when it couldn't.
  static async remove(name: string, cwd?: string): Promise<McpServerChange> {
    const outcome = await ClaudeCommand.run(UserMcpServers.removeArgs(name), UserMcpServers.REMOVE_MS, cwd);
    if (outcome.late) return { problem: "Claude Code didn't remove it in time." };
    if (outcome.error) return { problem: UserMcpServers.whyNotStarted(outcome.error) };
    if (outcome.code === 0) return {};
    return { problem: outcome.said.trim() || `Claude Code couldn't remove it, and exited with code ${String(outcome.code)}.` };
  }

  // claude's arguments for removing the server named name, the name last, after --, so that a
  // name starting with a dash is taken as a name.
  static removeArgs(name: string) {
    return ['mcp', 'remove', '--scope', 'user', '--', name];
  }

  // Why claude couldn't start (error), in a sentence.
  private static whyNotStarted(error: NodeJS.ErrnoException) {
    if (error.code === 'ENOENT') return "Claude Code isn't installed, so Floqix can't remove it.";
    return `Claude Code couldn't start: ${error.message}`;
  }
}
