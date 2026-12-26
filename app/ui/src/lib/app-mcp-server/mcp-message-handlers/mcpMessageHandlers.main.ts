// The MCP messages that the app's own server answers, each with a handler in a folder of its
// own. A notification, which waits for no answer, still gets an empty one, as claude waits for
// one to its request; and anything else the server doesn't do is an error.
import type { AppMcpTool } from '../interfaces/AppMcpTool.main.ts';
import { InitializeMcpMessageHandler } from './initialize/initializeMcpMessageHandler.main.ts';
import { McpErrorOutput } from './mcpErrorOutput.main.ts';
import type { McpMessageHandler } from './mcpMessageHandler.main.ts';
import type { McpMessageInput } from './mcpMessageInput.main.ts';
import { McpMessageOutput } from './mcpMessageOutput.main.ts';
import { PingMcpMessageHandler } from './ping/pingMcpMessageHandler.main.ts';
import { ToolsCallMcpMessageHandler } from './tools-call/toolsCallMcpMessageHandler.main.ts';
import { ToolsListMcpMessageHandler } from './tools-list/toolsListMcpMessageHandler.main.ts';

export class McpMessageHandlers {
  private readonly handlers: McpMessageHandler[];

  // For the server that says it's serverInfo, and gives Claude instructions and tools.
  constructor(serverInfo: { name: string; version: string }, instructions: string, tools: AppMcpTool[]) {
    this.handlers = [
      new InitializeMcpMessageHandler(serverInfo, instructions),
      new ToolsListMcpMessageHandler(tools),
      new ToolsCallMcpMessageHandler(tools),
      new PingMcpMessageHandler(),
    ];
  }

  handle(given: McpMessageInput): McpMessageOutput {
    for (const handler of this.handlers) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    if (given.id === undefined || given.id === null) return new McpMessageOutput({ jsonrpc: '2.0', result: {} });
    return new McpErrorOutput(given.id, -32601, `The server doesn't do ${String(given.method)}.`);
  }
}
