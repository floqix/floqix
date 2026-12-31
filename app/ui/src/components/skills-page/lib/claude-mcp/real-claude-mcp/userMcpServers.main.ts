// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers in Claude Code's user scope, which you've added for every folder, as
// claude mcp add --scope user does. They're read from the file where Claude Code keeps them, so
// each is there with all of its config, a token in it too, whether or not Claude Code can connect
// to it.
import os from 'node:os';
import path from 'node:path';
import type { McpServerCopy } from '../../../../../../../host/src/protocol/interfaces/McpServerCopy.ts';
import { JsonFile } from '../../../../../lib/jsonFile.main.ts';

export class UserMcpServers {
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
}
