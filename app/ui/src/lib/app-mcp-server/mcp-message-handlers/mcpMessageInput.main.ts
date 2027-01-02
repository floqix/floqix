// An MCP message that claude sends the app's own MCP server, as every handler of one gets it.
// Each message's own input extends it with that message's params.
import type { JsonRpcMessage } from '../../claude-client/interfaces/JsonRpcMessage.main.ts';

export class McpMessageInput {
  readonly id?: JsonRpcMessage['id'];
  readonly method?: JsonRpcMessage['method'];
  readonly params?: JsonRpcMessage['params'];

  constructor({ id, method, params }: JsonRpcMessage) {
    this.id = id;
    this.method = method;
    this.params = params;
  }
}
