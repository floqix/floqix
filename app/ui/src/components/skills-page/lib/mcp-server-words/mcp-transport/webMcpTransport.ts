import { McpTransport } from '@/components/skills-page/lib/mcp-server-words/mcp-transport/mcpTransport';

// An MCP server that Claude Code reaches at a URL on the web.
export class WebMcpTransport extends McpTransport {
  readonly text = 'web';
  readonly howItRuns = 'Claude Code reaches it on the web, at:';
  readonly showsWhatRuns = true;
}
