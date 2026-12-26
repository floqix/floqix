// The answer to the message with the ID id, with what it asked for (result).
import type { JsonRpcMessage } from '../../claude-client/interfaces/JsonRpcMessage.main.ts';
import { McpMessageOutput } from './mcpMessageOutput.main.ts';

export class McpResultOutput extends McpMessageOutput {
  constructor(id: JsonRpcMessage['id'], result: object) {
    super({ jsonrpc: '2.0', id: id ?? null, result });
  }
}
