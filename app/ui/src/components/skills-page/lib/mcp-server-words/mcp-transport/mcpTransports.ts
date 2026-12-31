import type { McpTransport } from '@/components/skills-page/lib/mcp-server-words/mcp-transport/mcpTransport';
import { StdioMcpTransport } from '@/components/skills-page/lib/mcp-server-words/mcp-transport/stdioMcpTransport';
import { WebMcpTransport } from '@/components/skills-page/lib/mcp-server-words/mcp-transport/webMcpTransport';
import { ClaudeAiMcpTransport } from '@/components/skills-page/lib/mcp-server-words/mcp-transport/claudeAiMcpTransport';
import { AppMcpTransport } from '@/components/skills-page/lib/mcp-server-words/mcp-transport/appMcpTransport';

// Every McpTransport, in order, and the one an McpServer's transport names.
export class McpTransports {
  // What text that names none of them is taken as: the app's own, as the page said of it.
  private static readonly FALLBACK = new AppMcpTransport();

  // Every value, in order.
  static readonly ALL: McpTransport[] = [new StdioMcpTransport(), new WebMcpTransport(), new ClaudeAiMcpTransport(), McpTransports.FALLBACK];

  // The value whose text is text, or FALLBACK for text that names none.
  static of(text: string): McpTransport {
    return McpTransports.ALL.find((each) => each.text === text) ?? McpTransports.FALLBACK;
  }
}
