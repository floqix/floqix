// The answer to the message with the ID id that says what went wrong (message), by its
// JSON-RPC code.
import type { JsonRpcMessage } from '../../claude-client/interfaces/JsonRpcMessage.main.ts';
import { McpMessageOutput } from './mcpMessageOutput.main.ts';

export class McpErrorOutput extends McpMessageOutput {
  constructor(id: JsonRpcMessage['id'], code: number, message: string) {
    super({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
  }
}
