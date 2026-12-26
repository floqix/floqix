// The base class of what answers one of the MCP messages the server knows (see
// McpMessageHandlers).
import type { McpMessageInput } from './mcpMessageInput.main.ts';
import type { McpMessageOutput } from './mcpMessageOutput.main.ts';

export abstract class McpMessageHandler {
  // Whether given is this message.
  abstract isMatch(given: McpMessageInput): boolean;

  // Answers the message, once isMatch has said that given is it.
  abstract handle(given: McpMessageInput): McpMessageOutput;
}
