import type { AppMcpServer } from '../../../../../lib/app-mcp-server/appMcpServer.main.ts';
import type { ClaudeOptions } from '../../interfaces/ClaudeOptions.main.ts';
import type { SessionAdditions } from '../interfaces/SessionAdditions.main.ts';

// What the claude that a tab's chat works with starts with (see ClaudeStarter): the options its
// first message is answered with, and what the app gives it.
export interface ClaudeStartOptions extends ClaudeOptions, SessionAdditions {
  tabId: number;
  // The app's own MCP server.
  appServer: AppMcpServer;
}
