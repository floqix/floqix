// Says which server it is, what it can do, and what it tells Claude from the start.
import { McpMessageHandler } from '../mcpMessageHandler.main.ts';
import type { McpMessageInput } from '../mcpMessageInput.main.ts';
import { McpResultOutput } from '../mcpResultOutput.main.ts';
import { InitializeMcpMessageInput } from './initializeMcpMessageInput.main.ts';

export class InitializeMcpMessageHandler extends McpMessageHandler {
  private readonly serverInfo: { name: string; version: string };
  private readonly instructions: string;

  constructor(serverInfo: { name: string; version: string }, instructions: string) {
    super();
    this.serverInfo = serverInfo;
    this.instructions = instructions;
  }

  isMatch(given: McpMessageInput) {
    return given.method === 'initialize';
  }

  handle(given: McpMessageInput) {
    const { id, protocolVersion } = new InitializeMcpMessageInput(given);
    return new McpResultOutput(id, { protocolVersion, capabilities: { tools: {} }, serverInfo: this.serverInfo, instructions: this.instructions });
  }
}
