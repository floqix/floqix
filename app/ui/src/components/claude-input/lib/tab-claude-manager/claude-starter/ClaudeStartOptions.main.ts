import type { AppMcpServer } from '../../../../../lib/app-mcp-server/appMcpServer.main.ts';
import type { ClaudeOptions } from '../../interfaces/ClaudeOptions.main.ts';

// What the claude that a tab's chat works with starts with (see ClaudeStarter): the options its
// first message is answered with, and what the app gives it.
export interface ClaudeStartOptions extends ClaudeOptions {
  tabId: number;
  // The app's own MCP server.
  appServer: AppMcpServer;
  // The folder with the skills installed in the tab's session.
  skillsFolder: string;
}
