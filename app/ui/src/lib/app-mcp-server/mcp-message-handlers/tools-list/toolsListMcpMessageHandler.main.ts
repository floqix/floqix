// Lists the tools the server has, each by its definition.
import type { AppMcpTool } from '../../interfaces/AppMcpTool.main.ts';
import { McpMessageHandler } from '../mcpMessageHandler.main.ts';
import type { McpMessageInput } from '../mcpMessageInput.main.ts';
import { McpResultOutput } from '../mcpResultOutput.main.ts';

export class ToolsListMcpMessageHandler extends McpMessageHandler {
  private readonly tools: AppMcpTool[];

  constructor(tools: AppMcpTool[]) {
    super();
    this.tools = tools;
  }

  isMatch(given: McpMessageInput) {
    return given.method === 'tools/list';
  }

  handle(given: McpMessageInput) {
    return new McpResultOutput(given.id, { tools: this.tools.map((tool) => tool.definition) });
  }
}
