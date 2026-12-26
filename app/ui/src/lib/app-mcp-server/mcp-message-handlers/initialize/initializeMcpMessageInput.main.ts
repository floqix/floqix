// The version of MCP to speak with claude.
import { McpMessageInput } from '../mcpMessageInput.main.ts';

export class InitializeMcpMessageInput extends McpMessageInput {
  // The version of MCP the server speaks when claude doesn't say which it speaks. When it
  // does, the server answers in that one, as a server with only tools works the same in
  // each.
  private static readonly PROTOCOL_VERSION = '2025-06-18';

  readonly protocolVersion: string;

  constructor(given: McpMessageInput) {
    super(given);
    const asked = given.params?.protocolVersion;
    this.protocolVersion = typeof asked === 'string' && asked ? asked : InitializeMcpMessageInput.PROTOCOL_VERSION;
  }
}
