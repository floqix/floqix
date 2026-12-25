// Answers a ping, with nothing.
import { McpMessageHandler } from '../mcpMessageHandler.main.ts';
import type { McpMessageInput } from '../mcpMessageInput.main.ts';
import { McpResultOutput } from '../mcpResultOutput.main.ts';

export class PingMcpMessageHandler extends McpMessageHandler {
  isMatch(given: McpMessageInput) {
    return given.method === 'ping';
  }

  handle(given: McpMessageInput) {
    return new McpResultOutput(given.id, {});
  }
}
