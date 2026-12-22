// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers that the stand-in for claude has (see --mock-claude in
// SkillsPage.main.ts), so the Skills page's MCP servers can be tried and checked at no
// cost, as each chat works with a stand-in for claude (see MockClaudeCli in claude-input's
// lib/mockClaudeCli.main.ts). Its answer is as claude gives one (see McpStatusCheck in
// mcpStatusCheck.main.ts), with a server in each state: connected, a program and web
// addresses alike, one waiting for you to sign in, one that failed, and a connector on
// your claude.ai account.
import type { McpStatusAnswer } from './mcpStatusCheck.main.ts';

export class MockMcpServers {
  static readonly ANSWER: McpStatusAnswer = {
    kind: 'answered',
    settled: true,
    servers: [
      {
        name: 'github',
        status: 'connected',
        scope: 'user',
        config: { type: 'http', url: 'https://api.githubcopilot.com/mcp/' },
        tools: ['create_issue', 'get_issue', 'list_issues', 'create_pull_request', 'get_pull_request', 'list_pull_requests', 'search_code', 'get_file_contents'].map((name) => ({ name })),
      },
      {
        name: 'playwright',
        status: 'connected',
        scope: 'user',
        config: { type: 'stdio', command: 'npx', args: ['@playwright/mcp@latest'] },
        tools: ['browser_navigate', 'browser_snapshot', 'browser_click', 'browser_type', 'browser_take_screenshot', 'browser_close'].map((name) => ({ name })),
      },
      {
        name: 'sentry',
        status: 'needs-auth',
        scope: 'user',
        config: { type: 'http', url: 'https://mcp.sentry.dev/mcp' },
      },
      {
        name: 'notes-db',
        status: 'failed',
        error: 'Connection closed',
        scope: 'user',
        config: { type: 'stdio', command: 'node', args: ['tools/notes-db.js'] },
      },
      {
        name: 'claude.ai Linear',
        status: 'connected',
        scope: 'claudeai',
        config: { type: 'claudeai-proxy', url: 'https://mcp.linear.app/mcp' },
        tools: ['list_issues', 'get_issue', 'create_issue', 'update_issue'].map((name) => ({ name })),
      },
    ],
  };
}
