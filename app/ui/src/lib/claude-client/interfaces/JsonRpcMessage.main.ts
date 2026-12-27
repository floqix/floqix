// An MCP message, in JSON-RPC 2.0, that claude sends an MCP server the app runs (see
// AppMcpServer in appMcpServer.main.ts): a request, which has an ID (id), a string or a
// number, and waits for the answer with that ID, which gives it back as it came, or a
// notification, which has none and waits for nothing. Each names what it asks (method) and
// passes what goes with it (params): the protocol version claude speaks, for initialize, and
// the tool's name and arguments, for tools/call.
export interface JsonRpcMessage {
  jsonrpc?: string;
  id?: unknown;
  method?: string;
  params?: { protocolVersion?: unknown; name?: unknown; arguments?: unknown };
}
