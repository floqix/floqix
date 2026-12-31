import { McpTransport } from '@/components/skills-page/lib/mcp-server-words/mcp-transport/mcpTransport';

// An MCP server that the app itself is, which answers claude's messages for it, as the
// Agent SDK runs an app's own tools.
export class AppMcpTransport extends McpTransport {
  readonly text = 'app';
  readonly howItRuns = "It's an in-process MCP server: it runs inside Floqix rather than as a program of its own.";
  readonly showsWhatRuns = false;
}
