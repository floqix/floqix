import { McpTransport } from '@/components/skills-page/lib/mcp-server-words/mcp-transport/mcpTransport';

// An MCP server that Claude Code starts on the local machine, as a program.
export class StdioMcpTransport extends McpTransport {
  readonly text = 'stdio';
  readonly howItRuns = 'Claude Code starts it on your local machine, with:';
  readonly showsWhatRuns = true;
}
