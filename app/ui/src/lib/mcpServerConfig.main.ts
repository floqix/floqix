// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how claude reaches an MCP server, from the config it reports for it (see
// ClaudeMcpServer), as the Skills page and a task's page show it.
import type { ClaudeMcpServer } from './claude-client/interfaces/ClaudeMcpServer.main.ts';

export class McpServerConfig {
  // What the server with config runs: the command claude starts, with its arguments, an
  // argument with a space in it in double quotes, as a terminal takes it; or its URL; or
  // '' when its config says neither.
  static runs(config?: ClaudeMcpServer['config']) {
    if (typeof config?.command === 'string') {
      const args = Array.isArray(config.args) ? config.args.filter((arg) => typeof arg === 'string') : [];
      return [config.command, ...args].map((part) => (/\s/.test(part) ? `"${part}"` : part)).join(' ');
    }
    return typeof config?.url === 'string' ? config.url : '';
  }
}
