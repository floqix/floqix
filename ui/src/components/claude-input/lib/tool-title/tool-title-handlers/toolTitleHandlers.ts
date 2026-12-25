// The titles of tool calls (see ToolTitle), each tool's given by a handler of its own.
import { AgentToolTitleHandler } from './agent/agentToolTitleHandler.ts';
import { CommandToolTitleHandler } from './command/commandToolTitleHandler.ts';
import { GlobToolTitleHandler } from './glob/globToolTitleHandler.ts';
import { GrepToolTitleHandler } from './grep/grepToolTitleHandler.ts';
import { ReadToolTitleHandler } from './read/readToolTitleHandler.ts';
import { SkillToolTitleHandler } from './skill/skillToolTitleHandler.ts';
import { TodoWriteToolTitleHandler } from './todo-write/todoWriteToolTitleHandler.ts';
import { ToolCallTitle } from './toolCallTitle.ts';
import type { ToolTitleHandler } from './toolTitleHandler.ts';
import type { ToolTitleInput } from './toolTitleInput.ts';
import { WebFetchToolTitleHandler } from './web-fetch/webFetchToolTitleHandler.ts';
import { WriteToolTitleHandler } from './write/writeToolTitleHandler.ts';

export class ToolTitleHandlers {
  private static readonly HANDLERS: ToolTitleHandler[] = [
    new AgentToolTitleHandler(),
    new CommandToolTitleHandler(),
    new WriteToolTitleHandler(),
    new ReadToolTitleHandler(),
    new GlobToolTitleHandler(),
    new GrepToolTitleHandler(),
    new WebFetchToolTitleHandler(),
    new TodoWriteToolTitleHandler(),
    new SkillToolTitleHandler(),
  ];

  // The title of the call, from the handler of its tool, or for a tool none knows, its name,
  // with an MCP server's.
  static handle(given: ToolTitleInput): ToolCallTitle {
    for (const handler of ToolTitleHandlers.HANDLERS) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    const { tool } = given.step;
    const mcp = /^mcp__(.+?)__(.+)$/.exec(tool ?? '');
    return new ToolCallTitle(mcp ? `${ToolTitleHandlers.serverName(mcp[1])} [${mcp[2]}]` : (tool ?? 'Tool'));
  }

  // An MCP server's name as words: "claude_ai_Google_Drive" as "Claude AI Google Drive".
  private static serverName(name: string) {
    return name
      .split(/[_-]+/)
      .filter(Boolean)
      .map((word) => (word.toLowerCase() === 'ai' ? 'AI' : word.charAt(0).toUpperCase() + word.slice(1)))
      .join(' ');
  }
}
