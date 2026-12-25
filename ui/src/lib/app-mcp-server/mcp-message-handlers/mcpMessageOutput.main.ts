// What the server answers an MCP message with, as every handler of one returns it: its answer
// in JSON-RPC (reply).
export class McpMessageOutput {
  readonly reply: object;

  constructor(reply: object) {
    this.reply = reply;
  }
}
