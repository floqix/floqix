// Calls a tool, and answers with what it tells Claude, and any images after it.
import type { AppMcpTool } from '../../interfaces/AppMcpTool.main.ts';
import { McpErrorOutput } from '../mcpErrorOutput.main.ts';
import { McpMessageHandler } from '../mcpMessageHandler.main.ts';
import type { McpMessageInput } from '../mcpMessageInput.main.ts';
import { McpResultOutput } from '../mcpResultOutput.main.ts';
import { ToolsCallMcpMessageInput } from './toolsCallMcpMessageInput.main.ts';

export class ToolsCallMcpMessageHandler extends McpMessageHandler {
  private readonly tools: AppMcpTool[];

  constructor(tools: AppMcpTool[]) {
    super();
    this.tools = tools;
  }

  isMatch(given: McpMessageInput) {
    return given.method === 'tools/call';
  }

  handle(given: McpMessageInput) {
    const { id, name, toolInput } = new ToolsCallMcpMessageInput(given);
    const tool = this.tools.find((each) => each.name === name);
    if (!tool) return new McpErrorOutput(id, -32602, `The server has no tool named ${String(name)}.`);
    const { text, images = [], isError } = tool.call(toolInput);
    const content = [{ type: 'text', text }, ...images.map((image) => ({ type: 'image', ...image }))];
    return new McpResultOutput(id, { content, ...(isError && { isError }) });
  }
}
