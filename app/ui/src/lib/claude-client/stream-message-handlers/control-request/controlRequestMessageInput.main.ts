// The request's ID, its kind, and what it asks, when it's to use a tool (permission) or to hand
// a message to an MCP server that the app runs (mcpMessage).
import type { McpMessageRequest } from '../../interfaces/McpMessageRequest.main.ts';
import type { ToolPermissionAsk } from '../../interfaces/ToolPermissionAsk.main.ts';
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class ControlRequestMessageInput extends StreamMessageInput {
  readonly id: string | undefined;
  readonly subtype: string | undefined;
  readonly permission: ToolPermissionAsk | undefined;
  readonly mcpMessage: McpMessageRequest | undefined;

  constructor(given: StreamMessageInput) {
    super(given.message);
    const { request_id: id, request } = given.message;
    this.id = typeof id === 'string' ? id : undefined;
    this.subtype = typeof request?.subtype === 'string' ? request.subtype : undefined;
    // claude's request, by its subtype: what reads its fields checks each before use.
    this.permission = this.subtype === 'can_use_tool' ? (request as ToolPermissionAsk) : undefined;
    this.mcpMessage = this.subtype === 'mcp_message' ? (request as McpMessageRequest) : undefined;
  }
}
