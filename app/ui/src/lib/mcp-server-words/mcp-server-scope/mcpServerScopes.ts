import type { McpServerScope } from '@/lib/mcp-server-words/mcp-server-scope/mcpServerScope';
import { UserMcpServerScope } from '@/lib/mcp-server-words/mcp-server-scope/userMcpServerScope';
import { ClaudeAiMcpServerScope } from '@/lib/mcp-server-words/mcp-server-scope/claudeAiMcpServerScope';
import { PluginMcpServerScope } from '@/lib/mcp-server-words/mcp-server-scope/pluginMcpServerScope';
import { ManagedMcpServerScope } from '@/lib/mcp-server-words/mcp-server-scope/managedMcpServerScope';
import { OtherMcpServerScope } from '@/lib/mcp-server-words/mcp-server-scope/otherMcpServerScope';
import { SystemMcpServerScope } from '@/lib/mcp-server-words/mcp-server-scope/systemMcpServerScope';

// Every McpServerScope, in order, and the one an McpServer's scope names.
export class McpServerScopes {
  // What text that names none of them is taken as: somewhere else, as the page said of it.
  private static readonly FALLBACK = new OtherMcpServerScope();

  // Every value, in order.
  static readonly ALL: McpServerScope[] = [new UserMcpServerScope(), new ClaudeAiMcpServerScope(), new PluginMcpServerScope(), new ManagedMcpServerScope(), McpServerScopes.FALLBACK, new SystemMcpServerScope()];

  // The value whose text is text, or FALLBACK for text that names none.
  static of(text: string): McpServerScope {
    return McpServerScopes.ALL.find((each) => each.text === text) ?? McpServerScopes.FALLBACK;
  }
}
