import { McpServerScope } from '@/components/skills-page/lib/mcp-server-words/mcp-server-scope/mcpServerScope';

// An MCP server in your own Claude Code settings, for every folder, which removing it takes
// it out of.
export class UserMcpServerScope extends McpServerScope {
  readonly text = 'user';
  readonly whereClaudeHasIt = "Claude has it in your sessions, as it's in your Claude Code settings, except in projects where you've turned it off.";

  removalQuestion(name: string) {
    return `Remove ${name}?`;
  }

  removalOutcome() {
    return "This removes it from your Claude Code settings, so Claude won't have it in any session, in Floqix and in a terminal. The copies in your projects stay. To have it again, add it with claude mcp add.";
  }
}
