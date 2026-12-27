import type { McpServerScope } from '@/components/skills-page/lib/mcp-server-scope/mcpServerScope';
import { UserMcpServerScope } from '@/components/skills-page/lib/mcp-server-scope/userMcpServerScope';
import { LocalMcpServerScope } from '@/components/skills-page/lib/mcp-server-scope/localMcpServerScope';
import { ProjectMcpServerScope } from '@/components/skills-page/lib/mcp-server-scope/projectMcpServerScope';
import { ClaudeAiMcpServerScope } from '@/components/skills-page/lib/mcp-server-scope/claudeAiMcpServerScope';
import { PluginMcpServerScope } from '@/components/skills-page/lib/mcp-server-scope/pluginMcpServerScope';
import { ManagedMcpServerScope } from '@/components/skills-page/lib/mcp-server-scope/managedMcpServerScope';
import { OtherMcpServerScope } from '@/components/skills-page/lib/mcp-server-scope/otherMcpServerScope';
import { SystemMcpServerScope } from '@/components/skills-page/lib/mcp-server-scope/systemMcpServerScope';

// Every McpServerScope, in order, and the one an McpServer's scope names.
export class McpServerScopes {
  // What text that names none of them is taken as: somewhere else, as the page said of it.
  private static readonly FALLBACK = new OtherMcpServerScope();

  // Every value, in order.
  static readonly ALL: McpServerScope[] = [new UserMcpServerScope(), new LocalMcpServerScope(), new ProjectMcpServerScope(), new ClaudeAiMcpServerScope(), new PluginMcpServerScope(), new ManagedMcpServerScope(), McpServerScopes.FALLBACK, new SystemMcpServerScope()];

  // The value whose text is text, or FALLBACK for text that names none.
  static of(text: string): McpServerScope {
    return McpServerScopes.ALL.find((each) => each.text === text) ?? McpServerScopes.FALLBACK;
  }
}
